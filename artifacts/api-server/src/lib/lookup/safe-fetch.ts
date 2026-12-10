/**
 * A small HTTP GET client for reading a visitor-supplied website without
 * letting the server be pointed at internal systems (SSRF).
 *
 * - Only http and https on their default ports, and only DNS names (no IP literals).
 * - Every address a name resolves to must be public. The check runs inside the
 *   socket's own DNS lookup, so a name cannot pass the check and then resolve
 *   somewhere else when the connection is made (DNS rebinding).
 * - Redirects are followed by hand, a few at most, and each hop is checked again.
 * - Bodies are capped (after decompression) and every request has a deadline.
 *
 * When HTTPS_PROXY is set (some development sandboxes), requests are tunnelled
 * through it with CONNECT after the same address check.
 */
import dns from "node:dns";
import http from "node:http";
import https from "node:https";
import net from "node:net";
import tls from "node:tls";
import zlib from "node:zlib";
import type { Readable } from "node:stream";

export class BlockedTargetError extends Error {}
export class FetchFailedError extends Error {}

const MAX_REDIRECTS = 4;
const USER_AGENT = "Mozilla/5.0 (compatible; BasaltSiteReader/1.0; reads public pages on request)";

const blockedV4 = new net.BlockList();
for (const [address, prefix] of [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.0.2.0", 24],
  ["192.88.99.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["198.51.100.0", 24],
  ["203.0.113.0", 24],
  ["224.0.0.0", 4],
  ["240.0.0.0", 4],
] as const) {
  blockedV4.addSubnet(address, prefix, "ipv4");
}

const blockedV6 = new net.BlockList();
for (const [address, prefix] of [
  ["::", 96], // unspecified, loopback and IPv4-compatible
  ["64:ff9b::", 96], // NAT64
  ["64:ff9b:1::", 48],
  ["100::", 64], // discard
  ["2001::", 32], // Teredo
  ["2001:2::", 48],
  ["2001:db8::", 32], // documentation
  ["2002::", 16], // 6to4
  ["fc00::", 7], // unique local
  ["fe80::", 10], // link local
  ["fec0::", 10], // site local (deprecated)
  ["ff00::", 8], // multicast
] as const) {
  blockedV6.addSubnet(address, prefix, "ipv6");
}

export function isPublicAddress(address: string): boolean {
  const family = net.isIP(address);
  if (family === 4) return !blockedV4.check(address, "ipv4");
  if (family === 6) {
    const lower = address.toLowerCase();
    const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/.exec(lower);
    if (mapped?.[1]) return isPublicAddress(mapped[1]);
    if (lower.startsWith("::ffff:")) return false;
    return !blockedV6.check(address, "ipv6");
  }
  return false;
}

const BLOCKED_SUFFIXES = [".localhost", ".local", ".internal", ".lan", ".home", ".home.arpa", ".corp", ".intranet"];

/** Throws BlockedTargetError unless the URL is a plain public website address. */
export function assertAllowedUrl(url: URL): void {
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new BlockedTargetError("Only http and https addresses can be read.");
  }
  if (url.username || url.password) throw new BlockedTargetError("Addresses with credentials are not allowed.");
  if (url.port) throw new BlockedTargetError("Only standard web ports can be read.");
  const host = url.hostname.toLowerCase();
  if (net.isIP(host.replace(/^\[|\]$/g, "")) !== 0) {
    throw new BlockedTargetError("Enter a website name, not an IP address.");
  }
  if (!/^[a-z0-9.-]+$/.test(host) || !host.includes(".") || host.endsWith(".")) {
    throw new BlockedTargetError("That does not look like a public website name.");
  }
  if (host === "localhost" || BLOCKED_SUFFIXES.some((s) => host.endsWith(s))) {
    throw new BlockedTargetError("That does not look like a public website name.");
  }
}

const safeLookup: net.LookupFunction = (hostname, options, callback) => {
  dns.lookup(hostname, { all: true, verbatim: true }, (err, addresses) => {
    if (err) {
      callback(err, "");
      return;
    }
    if (!addresses.length || addresses.some((a) => !isPublicAddress(a.address))) {
      const blocked = Object.assign(new BlockedTargetError(`${hostname} does not resolve to a public address.`), {
        code: "EBLOCKED",
      });
      callback(blocked, "");
      return;
    }
    if (options.all) {
      callback(null, addresses);
      return;
    }
    const pick = addresses.find((a) => !options.family || a.family === options.family) ?? addresses[0]!;
    callback(null, pick.address, pick.family);
  });
};

async function assertPublicHost(hostname: string): Promise<void> {
  const addresses = await dns.promises.lookup(hostname, { all: true, verbatim: true });
  if (!addresses.length || addresses.some((a) => !isPublicAddress(a.address))) {
    throw new BlockedTargetError(`${hostname} does not resolve to a public address.`);
  }
}

function proxyFromEnv(): URL | null {
  const raw = process.env["HTTPS_PROXY"] ?? process.env["https_proxy"];
  if (!raw) return null;
  try {
    return new URL(raw);
  } catch {
    return null;
  }
}

function openTunnel(proxy: URL, host: string, port: number, timeoutMs: number): Promise<net.Socket> {
  return new Promise((resolve, reject) => {
    const req = http.request({
      host: proxy.hostname,
      port: Number(proxy.port) || 80,
      method: "CONNECT",
      path: `${host}:${port}`,
      headers: { host: `${host}:${port}` },
      agent: false,
    });
    const timer = setTimeout(() => req.destroy(new FetchFailedError("Timed out")), timeoutMs);
    req.on("connect", (res, socket) => {
      clearTimeout(timer);
      // Errors on the raw tunnel surface through the request that uses it; without
      // a listener here, a late reset on the tunnel would crash the process.
      socket.on("error", () => socket.destroy());
      if (res.statusCode === 200) resolve(socket);
      else {
        socket.destroy();
        reject(new FetchFailedError(`Proxy refused the connection (${res.statusCode})`));
      }
    });
    req.on("error", (e) => {
      clearTimeout(timer);
      reject(e);
    });
    req.end();
  });
}

function decodeBody(buf: Buffer, contentType: string | undefined): string {
  let charset = /charset=["']?([\w-]+)/i.exec(contentType ?? "")?.[1];
  if (!charset) {
    const head = buf.subarray(0, 2048).toString("latin1");
    charset = /<meta[^>]+charset=["']?([\w-]+)/i.exec(head)?.[1];
  }
  try {
    return new TextDecoder(charset ?? "utf-8").decode(buf);
  } catch {
    return new TextDecoder("utf-8").decode(buf);
  }
}

export type FetchedPage = {
  url: string;
  status: number;
  headers: http.IncomingHttpHeaders;
  body: string;
};

type RawResponse = FetchedPage & { location?: string };

async function requestOnce(url: URL, deadline: number, maxBytes: number, accept: string): Promise<RawResponse> {
  const remaining = deadline - Date.now();
  if (remaining <= 0) throw new FetchFailedError("Timed out");
  const isHttps = url.protocol === "https:";
  const port = isHttps ? 443 : 80;

  const proxy = proxyFromEnv();
  let createConnection: (() => net.Socket) | undefined;
  if (proxy) {
    await assertPublicHost(url.hostname);
    const socket = await openTunnel(proxy, url.hostname, port, remaining);
    createConnection = () => (isHttps ? tls.connect({ socket, servername: url.hostname }) : socket);
  }

  return new Promise<RawResponse>((resolve, reject) => {
    const options: https.RequestOptions = {
      protocol: url.protocol,
      hostname: url.hostname,
      port,
      path: `${url.pathname}${url.search}`,
      method: "GET",
      agent: false,
      headers: {
        "user-agent": USER_AGENT,
        accept,
        "accept-language": "en-GB,en;q=0.8",
        "accept-encoding": "gzip, deflate, br",
      },
      ...(createConnection
        ? { createConnection: createConnection as unknown as https.RequestOptions["createConnection"] }
        : { lookup: safeLookup, servername: url.hostname }),
    };
    const req = (isHttps ? https : http).request(options);
    let settled = false;
    const timer = setTimeout(() => req.destroy(new FetchFailedError("Timed out")), deadline - Date.now());
    const fail = (e: unknown) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      reject(e);
    };
    req.on("error", fail);
    req.on("response", (res) => {
      const status = res.statusCode ?? 0;
      if (status >= 300 && status < 400 && res.headers.location) {
        settled = true;
        clearTimeout(timer);
        resolve({ url: url.href, status, headers: res.headers, body: "", location: res.headers.location });
        res.destroy();
        return;
      }

      const encoding = String(res.headers["content-encoding"] ?? "").toLowerCase();
      let stream: Readable = res;
      if (encoding === "gzip" || encoding === "x-gzip") stream = res.pipe(zlib.createGunzip());
      else if (encoding === "deflate") stream = res.pipe(zlib.createInflate());
      else if (encoding === "br") stream = res.pipe(zlib.createBrotliDecompress());

      const chunks: Buffer[] = [];
      let size = 0;
      const finish = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve({
          url: url.href,
          status,
          headers: res.headers,
          body: decodeBody(Buffer.concat(chunks), res.headers["content-type"]),
        });
        res.destroy();
      };
      stream.on("data", (chunk: Buffer) => {
        if (settled) return;
        const room = maxBytes - size;
        if (chunk.length >= room) {
          chunks.push(chunk.subarray(0, room));
          size = maxBytes;
          finish();
          return;
        }
        chunks.push(chunk);
        size += chunk.length;
      });
      stream.on("end", finish);
      stream.on("error", (e) => (chunks.length ? finish() : fail(e)));
    });
    req.end();
  });
}

/** GET a public web address, following a few checked redirects. */
export async function safeGet(
  input: string | URL,
  { timeoutMs, maxBytes, accept }: { timeoutMs: number; maxBytes: number; accept: string },
): Promise<FetchedPage> {
  const deadline = Date.now() + timeoutMs;
  let url = new URL(input);
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    assertAllowedUrl(url);
    const res = await requestOnce(url, deadline, maxBytes, accept);
    if (res.location) {
      url = new URL(res.location, url);
      continue;
    }
    return { url: res.url, status: res.status, headers: res.headers, body: res.body };
  }
  throw new FetchFailedError("Too many redirects");
}
