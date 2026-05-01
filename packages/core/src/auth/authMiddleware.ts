import { Middleware } from "../types";
import { AuthProvider } from "./provider";

export function authMiddleware(provider: AuthProvider): Middleware {
  return async (ctx, next) => {
    const token = await provider.getToken();

    if (token) {
      ctx.request.headers["Authorization"] = `Bearer ${token}`;
    }

    return next();
  };
}