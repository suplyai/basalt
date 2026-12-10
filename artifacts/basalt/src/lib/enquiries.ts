export type EnquiryKind = 'consultant' | 'penetration-test' | 'incident-callback';

/**
 * Sends a form submission.
 *
 * TODO before launch: set VITE_ENQUIRY_ENDPOINT to the URL that delivers
 * enquiries to the team (CRM, ticketing or mail relay). It receives a JSON
 * POST. Without it, development builds log the payload and production builds
 * report an error so the form shows the direct contact details instead of
 * pretending the message was sent.
 */
export async function sendEnquiry(kind: EnquiryKind, data: Record<string, unknown>): Promise<void> {
  const endpoint = import.meta.env.VITE_ENQUIRY_ENDPOINT as string | undefined;
  const payload = { kind, ...data, submittedAt: new Date().toISOString(), page: window.location.pathname };

  if (endpoint) {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(`Enquiry failed with status ${res.status}`);
    return;
  }

  if (import.meta.env.DEV) {
    console.info('[enquiry: no endpoint configured]', payload);
    await new Promise((r) => setTimeout(r, 700));
    return;
  }

  throw new Error('No enquiry endpoint configured');
}

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
