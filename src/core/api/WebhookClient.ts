// ============================================================
// core/api/WebhookClient.ts
// Encapsula toda la comunicación con los webhooks de n8n.
// Reutilizable por cualquier servicio.
// ============================================================

import type { ChatSource } from '../../models/chat';

const REQUEST_TIMEOUT_MS = 300_000;

export interface WebhookPayload {
  message: string;
  proceso?: string;
  macroproceso?: string;
  subproceso?: string;
  sessionId: string;
  category?: string | null;
  isProcessSelection?: boolean;
  [key: string]: unknown;
}

export interface WebhookResponse {
  respuesta?: string;
  output?: string;
  text?: string;
  response?: string;
  message?: string | { content: string };
  sources?: unknown;
  [key: string]: unknown;
}

export interface EvaReply {
  text: string;
  sources: ChatSource[];
}

class EvaHttpError extends Error {
  readonly userMessage: string;

  constructor(userMessage: string, statusCode: number) {
    super(`HTTP ${statusCode}`);
    this.userMessage = userMessage;
  }
}

// ── Validation ───────────────────────────────────────────────

export function isValidWebhookUrl(url: string | undefined): boolean {
  return Boolean(
    url &&
    url.startsWith('http') &&
    !url.includes('TU_N8N_URL') &&
    !url.includes('_ID')
  );
}

// ── Main request ─────────────────────────────────────────────

export async function postToWebhook(
  url: string,
  payload: WebhookPayload
): Promise<EvaReply> {

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  const requestPayload = {
    message: payload.message,
    module: payload.category === 'gestion' ? 'glosario' : payload.category ?? '',
    proceso: payload.proceso ?? null,
    macroproceso: payload.macroproceso ?? null,
    subproceso: payload.subproceso ?? null,
    sessionId: payload.sessionId,
    isProcessSelection: payload.isProcessSelection ?? false,
  };

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      signal: controller.signal,
      body: JSON.stringify(requestPayload),
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const data = await parseResponse(response);
      const serverMessage = extractServerErrorMessage(data);
      if (serverMessage) throw new EvaHttpError(serverMessage, response.status);
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await parseResponse(response);
    return { text: extractReply(data), sources: extractSources(data) };
  } catch (error) {
    clearTimeout(timeoutId);
    console.error('💥 Error en fetch:', (error as Error).name, (error as Error).message);
    return { text: buildErrorMessage(error), sources: [] };
  }
}

// ── Response parsing ─────────────────────────────────────────

async function parseResponse(response: Response): Promise<WebhookResponse | string> {
  const contentType = response.headers.get('content-type') ?? '';
  if (contentType.includes('application/json')) {
    return response.json();
  }
  const text = await response.text();
  return { message: { content: text } };
}

export function extractReply(data: WebhookResponse | string | unknown): string {
  if (typeof data === 'string' && data.trim()) return data;

  const d = data as WebhookResponse;
  if (d?.respuesta) return d.respuesta;
  if (d?.output) return d.output;
  if (d?.text) return d.text;
  if (d?.response) return d.response;
  if (d?.message && typeof d.message === 'object' && 'content' in d.message) {
    return (d.message as { content: string }).content;
  }
  if (d?.message && typeof d.message === 'string') return d.message;

  if (Array.isArray(data)) {
    const first = data[0] as WebhookResponse;
    if (first?.respuesta) return first.respuesta;
    if (first?.output) return first.output;
  }

  return 'Lo siento, no pude procesar tu solicitud.';
}

export function extractSources(data: unknown): ChatSource[] {
  const response = Array.isArray(data) ? data[0] : data;
  const raw = response && typeof response === 'object'
    ? (response as WebhookResponse).sources : null;
  if (!Array.isArray(raw)) return [];

  const seen = new Set<string>();
  return raw.flatMap((item): ChatSource[] => {
    if (!item || typeof item !== 'object') return [];
    const source = item as Record<string, unknown>;
    const title = typeof source.title === 'string' ? source.title.trim() : '';
    const page = Number(source.page);
    if (!title || !Number.isInteger(page) || page < 1) return [];
    const key = `${title}\u0000${page}`;
    if (seen.has(key)) return [];
    seen.add(key);
    return [{ title, page }];
  });
}

function extractServerErrorMessage(data: unknown): string | null {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return null;
  const error = (data as { error?: unknown }).error;
  if (!error || typeof error !== 'object' || Array.isArray(error)) return null;
  const { code, message } = error as { code?: unknown; message?: unknown };
  return code === 'model_unavailable' && typeof message === 'string'
    ? message.trim().slice(0, 200) || null
    : null;
}

// ── Error messages ────────────────────────────────────────────

function buildErrorMessage(error: unknown): string {
  if (error instanceof EvaHttpError) return error.userMessage;
  if ((error as Error)?.name === 'AbortError') {
    return '⏰ La consulta está tomando más de 5 minutos. Por favor, intenta con una pregunta más específica.';
  }
  if ((error as Error)?.message?.includes('HTTP 5')) {
    return 'El servidor tuvo un problema temporal. Por favor intenta de nuevo.';
  }
  return 'Lo siento, hubo un error al procesar tu mensaje. Por favor intenta de nuevo.';
}
