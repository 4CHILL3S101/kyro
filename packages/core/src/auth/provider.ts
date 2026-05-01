export interface AuthProvider {
  getToken: () => Promise<string | null>;
}