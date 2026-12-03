import "server-only";

export class BackendError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code?: string,
  ) {
    super(message);
  }
}

export function isBackendConfigured() {
  return Boolean(process.env.UNIHEALTH_API_BASE_URL);
}

function getBaseUrl() {
  const raw = process.env.UNIHEALTH_API_BASE_URL;
  if (!raw) throw new BackendError("The backend URL is not configured.", 503);
  const url = new URL(raw);
  if (
    url.protocol !== "https:" &&
    !(process.env.NODE_ENV !== "production" && url.hostname === "localhost")
  ) {
    throw new BackendError("The backend URL must use HTTPS.", 503);
  }
  return url;
}

function getBackendUrl(path: string) {
  return new URL(path.replace(/^\//, ""), getBaseUrl().toString().replace(/\/?$/, "/"));
}

export async function requestBackend(
  path: string,
  options: {
    method?: string;
    body?: unknown;
    token?: string;
    formData?: FormData;
  } = {},
): Promise<unknown> {
  const url = getBackendUrl(path);
  const response = await fetch(url, {
    method: options.method ?? "GET",
    headers: {
      ...(options.body === undefined || options.formData
        ? {}
        : { "Content-Type": "application/json" }),
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
    },
    body:
      options.formData ??
      (options.body === undefined ? undefined : JSON.stringify(options.body)),
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
  });
  const contentType = response.headers.get("content-type") ?? "";
  const payload: unknown = contentType.includes("application/json")
    ? await response.json().catch(() => null)
    : await response.text();
  const object = asObject(payload);
  if (!response.ok) {
    if (response.status === 401) {
      throw new BackendError(
        "Your session has expired. Please sign in again.",
        401,
        "Unauthorized",
      );
    }
    if (response.status === 403) {
      throw new BackendError(
        typeof object?.error === "string"
          ? object.error
          : "You do not have access to this information.",
        403,
        "Forbidden",
      );
    }
    const code = typeof object?.error === "string" ? object.error : undefined;
    const issues = Array.isArray(object?.issues)
      ? object.issues
          .map((issue) => {
            const value = asObject(issue);
            return typeof value?.field === "string" && typeof value.message === "string"
              ? `${value.field}: ${value.message}`
              : null;
          })
          .filter(Boolean)
      : [];
    const message =
      code === "Route not found"
        ? "This feature is not available on the deployed backend yet."
        : issues.length
          ? issues.join("; ")
          : typeof object?.message === "string"
            ? object.message
            : typeof object?.error === "string"
              ? object.error
              : "The request could not be completed.";
    throw new BackendError(
      message,
      code === "Route not found" ? 502 : response.status,
      code,
    );
  }
  if (object?.success === false) {
    throw new BackendError(
      typeof object.message === "string"
        ? object.message
        : "The request could not be completed.",
      400,
    );
  }
  return payload;
}

export function asObject(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

export function errorResponse(error: unknown) {
  if (error instanceof BackendError) {
    return Response.json({ message: error.message }, { status: error.status });
  }
  return Response.json(
    { message: "The service is unavailable. Please try again." },
    { status: 502 },
  );
}
