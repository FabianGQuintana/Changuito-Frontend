import "server-only";
import { cookies } from "next/headers";

import { TOKEN_COOKIE } from "./auth.constants";

/**
 * Helper para hablar con la API de Changuito (backend en ASP.NET Core).
 * Ejemplos:
 *   const yo = await apiFetch<Usuario>(`/api/users/${id}`);
 *   const { accessToken } = await apiFetch<{ accessToken: string }>("/api/auth/login", {
 *     method: "POST",
 *     json: { email, password },
 *     auth: false,
 *   });
 */

/** Devuelve el JWT guardado en la cookie, o undefined si no hay sesión. */
export async function getToken(): Promise<string | undefined> {
  return (await cookies()).get(TOKEN_COOKIE)?.value;
}

type ApiFetchOptions = Omit<RequestInit, "body"> & {
  /** Cuerpo que se envía como JSON. */
  json?: unknown;
  /** Cuerpo en otro formato (por ejemplo FormData). */
  body?: BodyInit;
  /** Agrega el header Authorization con el token de la cookie. Por defecto: true. */
  auth?: boolean;
  /** Tiempo máximo por intento. Para descargas grandes (catálogo, precios) conviene subirlo. */
  timeoutMs?: number;
  /** Reintentos de las lecturas cuando el backend no responde. Por defecto: 2. */
  retries?: number;
};

/** Error de la API con el código HTTP y los mensajes que mandó el backend. */
export class ApiError extends Error {
  constructor(
    message: string,
    /** Código HTTP. 0 si no se pudo conectar con el backend. */
    public readonly status: number,
    /** Errores por campo (validaciones de ASP.NET), si vinieron. */
    public readonly fieldErrors: Record<string, string[]> = {},
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/** Hace la consulta al backend y devuelve la respuesta parseada. Reintenta las lecturas si el backend está despertando. */
export async function apiFetch<T = unknown>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const { json, auth = true, headers: extraHeaders, timeoutMs, retries, ...init } = options;

  const baseUrl = process.env.API_URL;
  if (!baseUrl) {
    throw new Error("Falta la variable API_URL en .env.local (por ejemplo http://localhost:5012)");
  }

  const headers = new Headers(extraHeaders);
  headers.set("Accept", "application/json");

  if (json !== undefined) {
    headers.set("Content-Type", "application/json");
    init.body = JSON.stringify(json);
  }

  if (auth) {
    const token = await getToken();
    if (token) headers.set("Authorization", `Bearer ${token}`);
  }

  const url = `${baseUrl.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`;

  const response = await fetchWithRetry(url, { ...init, headers }, { timeoutMs, retries });

  if (!response.ok) {
    throw await toApiError(response);
  }

  // 204 No Content 
  if (response.status === 204) return undefined as T;

  const contentType = response.headers.get("content-type") ?? "";
  return (contentType.includes("json") ? await response.json() : await response.text()) as T;
}

/**
 * El backend vive en un plan que se duerme sin tráfico (Render, plan gratuito): la primera consulta después de un rato
 * llega a un contenedor que todavía está arrancando y falla con un corte de conexión, un timeout o un
 * 502/503/504 del proxy. Para las lecturas (GET/HEAD, que se pueden repetir sin efectos) se espera y se
 * reintenta; las escrituras se envían una sola vez para no duplicar nada.
 * Render tarda cerca de un minuto en volver; el resto lo cubre la pantalla de error, que reintenta sola.
 */
const ATTEMPT_TIMEOUT_MS = 15_000;
const WRITE_TIMEOUT_MS = 15_000;
const RETRY_DELAYS_MS = [2_000, 4_000];
const RETRYABLE_STATUS = new Set([502, 503, 504]);

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

async function fetchWithRetry(
  url: string,
  init: RequestInit,
  { timeoutMs, retries }: { timeoutMs?: number; retries?: number } = {},
): Promise<Response> {
  const method = (init.method ?? "GET").toUpperCase();
  const idempotent = method === "GET" || method === "HEAD";
  const attempts = idempotent ? Math.min(retries ?? RETRY_DELAYS_MS.length, RETRY_DELAYS_MS.length) + 1 : 1;
  let lastStatus = 0;

  for (let attempt = 0; attempt < attempts; attempt++) {
    if (attempt > 0) await wait(RETRY_DELAYS_MS[attempt - 1]);
    try {
      const response = await fetch(url, {
        ...init,
        signal: AbortSignal.timeout(timeoutMs ?? (idempotent ? ATTEMPT_TIMEOUT_MS : WRITE_TIMEOUT_MS)),
      });
      if (!RETRYABLE_STATUS.has(response.status) || attempt === attempts - 1) return response;
      lastStatus = response.status;
      await response.body?.cancel();
    } catch {
      // Sin conexión o timeout: se reintenta mientras queden intentos
    }
  }

  console.error(`API Error: sin respuesta de ${new URL(url).pathname} tras ${attempts} intento(s) (último status=${lastStatus})`);
  throw new ApiError("El servidor está tardando en responder. Probá de nuevo en unos segundos.", 0);
}

/** Arma un ApiError a partir de la respuesta del backend (ProblemDetails de ASP.NET o texto). */
async function toApiError(response: Response): Promise<ApiError> {
  const fallback: Record<number, string> = {
    400: "Revisá los datos ingresados.",
    401: "Tu sesión expiró. Volvé a iniciar sesión.",
    403: "No tenés permiso para hacer esto.",
    404: "No encontramos lo que buscabas.",
    409: "Ese dato ya existe.",
  };
  let message = fallback[response.status] ?? "Ocurrió un error en el servidor.";
  let fieldErrors: Record<string, string[]> = {};

  try {
    const text = await response.text();
    if (text) {
      try {
        const data = JSON.parse(text);
        // ProblemDetails: { title, detail, errors: { Campo: ["mensaje"] } }
        if (typeof data?.detail === "string") message = data.detail;
        else if (typeof data?.message === "string") message = data.message;
        else if (typeof data?.title === "string" && !data?.errors) message = data.title;
        if (data?.errors && typeof data.errors === "object") fieldErrors = data.errors;
      } catch {
        // El backend respondió texto plano
        if (text.length < 300) message = text;
      }
    }
  } catch {
    // Sin cuerpo legible: queda el mensaje genérico
  }

  // Logueo del error del lado servidor (contexto: ruta y status), sin PII ni tokens
  console.error(
    `API Error: status=${response.status}, url=${response.url}`
  );

  return new ApiError(message, response.status, fieldErrors);
}