import { Router, type IRouter } from "express";
import { CompanyLookupBody, CompanyLookupResponse } from "@workspace/api-zod";
import {
  InvalidWebsiteError,
  ProfileUnavailableError,
  UnreadableWebsiteError,
  cachedLookup,
  lookupCompany,
  normaliseWebsite,
  timingsOf,
} from "../lib/lookup";
import { takeLookup } from "../lib/lookup/limits";

const router: IRouter = Router();

router.post("/company-lookup", async (req, res) => {
  const body = CompanyLookupBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: "Enter your company website, for example yourcompany.co.uk." });
    return;
  }
  if (!process.env["OPENAI_API_KEY"]) {
    res.status(503).json({ error: "Website lookup is not available right now. The form below still works." });
    return;
  }

  let start: URL;
  try {
    start = normaliseWebsite(body.data.website);
  } catch (e) {
    res.status(400).json({ error: e instanceof Error ? e.message : "That address cannot be read." });
    return;
  }

  const cached = cachedLookup(start.hostname);
  const gate = takeLookup(req.ip ?? "unknown", !cached);
  if (!gate.ok) {
    res.setHeader("Retry-After", String(gate.retryAfterSeconds));
    res.status(429).json({
      error:
        gate.reason === "visitor"
          ? "You have looked up several websites in a short time. Please try again in a few minutes, or fill in the form below."
          : "Website lookup is busy right now. Please fill in the form below and a consultant will do the rest.",
    });
    return;
  }

  if (cached) {
    res.json(cached);
    return;
  }

  try {
    const result = await lookupCompany(start);
    req.log.info(
      { domain: result.domain, status: result.status, ms: result.elapsedMs, steps: timingsOf(result) },
      "company lookup",
    );
    res.json(CompanyLookupResponse.parse(result));
  } catch (e) {
    if (e instanceof InvalidWebsiteError) {
      res.status(400).json({ error: e.message });
    } else if (e instanceof UnreadableWebsiteError) {
      res.status(422).json({ error: e.message });
    } else if (e instanceof ProfileUnavailableError) {
      req.log.error({ err: e }, "company lookup unavailable");
      res.status(503).json({ error: "Website lookup is not available right now. The form below still works." });
    } else {
      req.log.error({ err: e, host: start.hostname }, "company lookup failed");
      res.status(422).json({ error: `We could not read ${start.hostname} just now. The form below still works.` });
    }
  }
});

export default router;
