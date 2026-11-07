// lib/auth.ts
import { auth } from "@clerk/nextjs/server"

export async function getIsAdmin() {
  const { userId, sessionClaims } = await auth()
  return !!userId && sessionClaims?.metadata?.role === "admin"
}