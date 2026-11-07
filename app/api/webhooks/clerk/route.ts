import { verifyWebhook } from "@clerk/nextjs/webhooks"
import { clerkClient } from "@clerk/nextjs/server"
import type { NextRequest } from "next/server"

export async function POST(req: NextRequest) {
  try {
    const evt = await verifyWebhook(req)
    if (evt.type === "user.created") {
      const client = await clerkClient()
      await client.users.updateUserMetadata(evt.data.id, { publicMetadata: { role: "user" } })
    }
    return new Response("ok")
  } catch {
    return new Response("Invalid webhook", { status: 400 })
  }
}