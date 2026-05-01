import { KyroError } from "../types";

export function normalizeError(err: any): KyroError {
  return {
    message:
      err?.message ||
      err?.response?.data?.message ||
      "Unknown error",
    status: err?.response?.status,
    raw: err,
  };
}