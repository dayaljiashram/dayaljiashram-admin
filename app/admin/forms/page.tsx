"use client"

import { PageHeader } from "@/components/admin/page-header"
import { FormsManagement } from "@/components/admin/forms-management"

export default function FormsPage() {
  return (
    <div className="flex flex-col space-y-6">
      <PageHeader title="Forms Management" description="Manage downloadable forms and track user downloads" />
      <FormsManagement />
    </div>
  )
}
