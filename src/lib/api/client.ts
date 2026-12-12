import { API_CONFIG, WORLD_STATE_FIELDS } from "./config";
import type { SupportedLanguage } from "./config";
import { parseWorldState } from "./schemas";
import type { WorldState } from "./schemas";

export type ApiErrorKind = "http" | "network" | "timeout" | "parse" | "aborted";

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status?: number;
  readonly url?: string;

  constructor(
    message: string,
    options: {
      kind: ApiErrorKind;
      status?: number;
      url?: string;
      cause?: unknown;
    },
  ) {
    super(message, { cause: options.cause });
    this.name = "ApiError";
    this.kind = options.kind;
    this.status = options.status;
    this.url = options.url;
  }
}

interface FetchJsonOptions {
  signal?: AbortSignal;
  timeoutMs?: number;
}

const TIMEOUT_ABORT_REASON = Symbol("api-request-timeout");

export async function fetchJson<T = unknown>(
  url: string,
  { signal, timeoutMs = API_CONFIG.requestTimeoutMs }: FetchJsonOptions = {},
): Promise<T> {
  const controller = new AbortController();

  const onParentAbort = () => {
    controller.abort(signal?.reason);
  };

  if (signal) {
    if (signal.aborted) {
      throw new ApiError("Request aborted", { kind: "aborted", url });
    }
    signal.addEventListener("abort", onParentAbort, { once: true });
  }

  const timeoutId = globalThis.setTimeout(() => {
    controller.abort(TIMEOUT_ABORT_REASON);
  }, timeoutMs);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      throw new ApiError(
        `Request failed with status ${response.status}`,
        {
          kind: "http",
          status: response.status,
          url,
        },
      );
    }

    try {
      return (await response.json()) as T;
    } catch (cause) {
      throw new ApiError("Failed to parse JSON response", {
        kind: "parse",
        url,
        cause,
      });
    }
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    if (controller.signal.aborted) {
      if (controller.signal.reason === TIMEOUT_ABORT_REASON) {
        throw new ApiError(`Request timed out after ${timeoutMs}ms`, {
          kind: "timeout",
          url,
          cause: error,
        });
      }
      throw new ApiError("Request aborted", {
        kind: "aborted",
        url,
        cause: error,
      });
    }

    throw new ApiError(
      error instanceof Error ? error.message : "Network request failed",
      {
        kind: "network",
        url,
        cause: error,
      },
    );
  } finally {
    globalThis.clearTimeout(timeoutId);
    signal?.removeEventListener("abort", onParentAbort);
  }
}

export interface FetchWorldStateParams {
  language: SupportedLanguage;
  signal?: AbortSignal;
}

export async function fetchWorldState({
  language,
  signal,
}: FetchWorldStateParams): Promise<WorldState> {
  if (language === "en") {
    const url = `${API_CONFIG.baseUrl}/${API_CONFIG.platform}`;
    const raw = await fetchJson<unknown>(url, { signal });
    try {
      return parseWorldState(raw);
    } catch (cause) {
      throw new ApiError("Failed to validate world state payload", {
        kind: "parse",
        url,
        cause,
      });
    }
  }

  // Non-English locales use /{lang}/{field} endpoints because /pc?language=pt
  // is currently served in English by the upstream CDN cache.
  const results = await Promise.allSettled(
    WORLD_STATE_FIELDS.map(async (field) => {
      const url = `${API_CONFIG.baseUrl}/${language}/${field}`;
      const value = await fetchJson<unknown>(url, { signal });
      return [field, value] as const;
    }),
  );

  if (signal?.aborted) {
    throw new ApiError("Request aborted", { kind: "aborted" });
  }

  const assembled: Record<string, unknown> = {
    timestamp: new Date().toISOString(),
  };

  let successCount = 0;
  let firstError: unknown = null;

  for (const result of results) {
    if (result.status === "fulfilled") {
      const [field, value] = result.value;
      assembled[field] = value;
      successCount += 1;
    } else if (!firstError) {
      firstError = result.reason;
    }
  }

  if (successCount === 0) {
    if (firstError instanceof ApiError) {
      throw firstError;
    }
    throw new ApiError("Failed to fetch localized world state", {
      kind: "network",
      cause: firstError,
    });
  }

  try {
    return parseWorldState(assembled);
  } catch (cause) {
    throw new ApiError("Failed to validate localized world state payload", {
      kind: "parse",
      cause,
    });
  }
}
