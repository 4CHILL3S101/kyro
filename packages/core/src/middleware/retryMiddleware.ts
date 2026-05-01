import { Middleware } from "../types";

export function retryMiddleware(
  retries = 3,
  delay = 500
): Middleware {
  return async (ctx, next) => {
    let lastError;

    for (let i = 0; i <= retries; i++) {
      try {
        return await next();
      } catch (err) {
        lastError = err;
        await new Promise((r) =>
          setTimeout(r, delay * (i + 1))
        );
      }
    }

    throw lastError;
  };
}