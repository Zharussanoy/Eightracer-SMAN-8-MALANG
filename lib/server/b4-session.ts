import "server-only";
import { AuthError, backendAuth, userFromBackend } from "./backend-auth";

/**
 * A failed B4 resource request alone is not enough to sign the browser out.
 * Confirm the shared token against /me before marking the cookie expired.
 */
export async function b4UnauthorizedError(token: string, endpointMessage: string): Promise<AuthError> {
  try {
    const payload = await backendAuth("/me", { token });
    const body = payload && typeof payload === "object" ? payload as Record<string, unknown> : {};
    if (body.message === "Unauthenticated.") return new AuthError(401, "Sesi telah berakhir. Silakan masuk lagi.");
    userFromBackend(payload);
    return new AuthError(403, endpointMessage);
  } catch (error) {
    if (error instanceof AuthError && error.status === 401) {
      return new AuthError(401, "Sesi telah berakhir. Silakan masuk lagi.");
    }
    // If /me is unavailable, retain the cookie and let the user retry later.
    return new AuthError(503, "Sesi belum dapat diverifikasi. Coba lagi sebentar; kamu tidak perlu keluar dari akun.");
  }
}
