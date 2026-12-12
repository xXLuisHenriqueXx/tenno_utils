import { QueryClient } from "@tanstack/react-query";
import { ApiError } from "./client";
import { API_CONFIG } from "./config";

function shouldRetryRequest(failureCount: number, error: unknown): boolean {
  if (failureCount >= API_CONFIG.maxRetries) return false;

  if (error instanceof ApiError) {
    if (error.kind === "aborted" || error.kind === "parse") {
      return false;
    }
    if (
      error.kind === "http" &&
      error.status !== undefined &&
      error.status >= 400 &&
      error.status < 500 &&
      error.status !== 429
    ) {
      return false;
    }
  }

  return true;
}

export function createAppQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: API_CONFIG.staleTimeMs,
        gcTime: API_CONFIG.gcTimeMs,
        retry: shouldRetryRequest,
        retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 15_000),
        refetchOnWindowFocus: true,
        refetchOnReconnect: true,
        refetchIntervalInBackground: false,
      },
    },
  });
}

export const appQueryClient = createAppQueryClient();
