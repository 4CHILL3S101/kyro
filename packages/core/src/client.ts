import { compose } from "./middleware";
import {
  Middleware,
  KyroContext,
  KyroRequest,
  KyroError,
} from "./types";

type Hooks = {
  onRequest?: (ctx: KyroContext) => void;
  onResponse?: (ctx: KyroContext) => void;
  onError?: (err: KyroError) => void;
};

export function createApiClient(config: {
  baseURL: string;
  hooks?: Hooks;
}) {
  const middlewares: Middleware[] = [];

  const use = (mw: Middleware) => {
    middlewares.push(mw);
  };

  const request = async (
    url: string,
    options: Partial<KyroRequest> = {}
  ) => {
    const controller = new AbortController();

    const ctx: KyroContext = {
      request: {
        url: config.baseURL + url,
        method: options.method || "GET",
        headers: options.headers || {},
        body: options.body,
        signal: controller.signal,
      },
    };

    try {
      // lifecycle hook: request start
      config.hooks?.onRequest?.(ctx);

      const runner = compose([...middlewares, fetchMiddleware]);

      const result = await runner(ctx);

      // lifecycle hook: response success
      config.hooks?.onResponse?.(ctx);

      return result;
    } catch (err: any) {
      const normalized: KyroError = {
        message:
          err?.message ||
          err?.response?.data?.message ||
          "Request failed",
        status: err?.status,
        raw: err,
      };

      ctx.error = normalized;

      // lifecycle hook: error
      config.hooks?.onError?.(normalized);

      throw normalized;
    }
  };

  return {
    use,

    request,

    // cancellation API
    cancel: () => {
      throw new Error(
        "Cancel requires request-level controller (next step improvement)"
      );
    },

    get: (url: string) =>
      request(url, { method: "GET" }),

    post: (url: string, body?: any) =>
      request(url, { method: "POST", body }),
  };
}

// ==========================
// FINAL EXECUTION LAYER
// ==========================
async function fetchMiddleware(ctx: KyroContext) {
  const res = await fetch(ctx.request.url, {
    method: ctx.request.method,
    headers: {
      "Content-Type": "application/json",
      ...ctx.request.headers,
    },
    body: ctx.request.body
      ? JSON.stringify(ctx.request.body)
      : undefined,
    signal: ctx.request.signal,
  });

  const data = await res.json().catch(() => null);

  ctx.response = {
    status: res.status,
    data,
  };

  return ctx.response;
}