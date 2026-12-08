import { IExecuteFunctions } from 'n8n-workflow';

const API_BASE_URL = 'https://api.muapi.ai/api/v1';
const POLL_INTERVAL_MS = 3000;
const MAX_WAIT_MS = 900000;

export async function submitAndWait(
  ctx: IExecuteFunctions,
  apiKey: string,
  endpoint: string,
  payload: Record<string, unknown>,
): Promise<Record<string, unknown>> {
  const request = (url: string, method: 'GET' | 'POST', body?: Record<string, unknown>) =>
    ctx.helpers.httpRequest({
      method,
      url: `${API_BASE_URL}/${url}`,
      headers: { 'x-api-key': apiKey },
      body,
      json: true,
      timeout: 120000,
    });

  const accepted = (await request(endpoint, 'POST', payload)) as Record<string, unknown>;
  const requestId = accepted.request_id ?? accepted.id;
  if (!requestId) {
    throw new Error(`Muapi did not return a request_id: ${JSON.stringify(accepted)}`);
  }

  const deadline = Date.now() + MAX_WAIT_MS;
  while (Date.now() < deadline) {
    const result = (await request(`predictions/${encodeURIComponent(String(requestId))}/result`, 'GET')) as Record<string, unknown>;
    const status = String(result.status ?? '').toLowerCase();
    if (['completed', 'complete', 'success', 'succeeded', 'done'].includes(status)) {
      return { ...result, request_id: String(requestId) };
    }
    if (['failed', 'failure', 'error', 'cancelled', 'canceled'].includes(status)) {
      throw new Error(`Muapi request ${String(requestId)} failed: ${JSON.stringify(result.error ?? result)}`);
    }
    await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
  }

  throw new Error(`Timed out waiting for Muapi request ${String(requestId)}.`);
}
