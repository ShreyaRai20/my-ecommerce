import { createUploadthing, type FileRouter } from "uploadthing/next"
import { UploadThingError } from "uploadthing/server"
import { getIsAdmin } from "@/lib/auth"

const f = createUploadthing()

export const ourFileRouter = {
  productImage: f({ image: { maxFileSize: "8MB", maxFileCount: 8 } })
    // Only admins can upload.
    .middleware(async () => {
      if (!(await getIsAdmin())) throw new UploadThingError("Only admins can upload images.")
      return {}
    })
    .onUploadComplete(async ({ file }) => ({ url: file.ufsUrl, key: file.key })),

  workshopCover: f({ image: { maxFileSize: "4MB", maxFileCount: 1 } })
    .middleware(async () => {
      if (!(await getIsAdmin())) throw new UploadThingError("Only admins can upload images.")
      return {}
    })
    .onUploadComplete(async ({ file }) => ({ url: file.ufsUrl, key: file.key })),
} satisfies FileRouter

export type OurFileRouter = typeof ourFileRouter