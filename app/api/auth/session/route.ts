import { NextRequest } from "next/server";
import { authFailure, authResponse, checkMutation, clearSession } from "@/lib/server/backend-auth";

/** Clear the obsolete B4 cookie on shared logout; do not log out a second BE account. */
export async function DELETE(request: NextRequest) {
  try {
    checkMutation(request);
    return clearSession(authResponse({ message: "Sesi lokal B4 ditutup." }), request);
  } catch (error) { return authFailure(error); }
}
