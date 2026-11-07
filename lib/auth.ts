import { auth } from "@clerk/nextjs/server"

// A missing role counts as "user". Only an explicit "admin" gets access.
export async function isAdmin() {
  const { userId, sessionClaims } = await auth()
  return !!userId && sessionClaims?.metadata?.role === "admin"
}