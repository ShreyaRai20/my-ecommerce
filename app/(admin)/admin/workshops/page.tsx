
import { Suspense } from "react"
import { connection } from "next/server"

import { WorkshopsTable } from "@/components/admin/workshops/workshops-table"
import { getAdminWorkshops } from "@/lib/workshops"

export const metadata = {
  title: "Workshops | Admin",
}

async function WorkshopsData() {
  // Prevent prerendering of runtime database data.
  await connection()

  const workshops = await getAdminWorkshops()

  return <WorkshopsTable workshops={workshops} />
}

export default function WorkshopsPage() {
  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto w-full max-w-[1440px] px-5 py-8 md:px-8 lg:px-10">
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-heading text-3xl font-semibold tracking-tight">
              Workshops
            </h1>

            <p className="mt-1 text-sm text-muted-foreground">
              Courses and group events customers can join
            </p>
          </div>
        </div>

        <Suspense
          fallback={
            <div className="h-64 animate-pulse rounded-xl bg-muted" />
          }
        >
          <WorkshopsData />
        </Suspense>
      </main>
    </div>
  )
}
