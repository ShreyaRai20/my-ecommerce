import { UTApi } from "uploadthing/server"

const utapi = new UTApi()

// Leftover files are harmless, so a failure here never blocks saving or deleting a product.
export async function deleteUploadedFiles(keys: (string | null | undefined)[]) {
  const list = keys.filter((k): k is string => !!k)
  if (!list.length) return
  try {
    await utapi.deleteFiles(list)
  } catch {
    // ignore
  }
}