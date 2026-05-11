"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Plus, Eye, Pencil, Trash2 } from "lucide-react"
import { toast } from "@/components/ui/use-toast"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { AddFormDialog } from "@/components/admin/add-form-dialog"
import { EditFormDialog } from "@/components/admin/edit-form-dialog"
import { ViewFormDialog } from "@/components/admin/view-form-dialog"
import { DeleteConfirmationDialog } from "@/components/admin/delete-confirmation-dialog"
import { getForms, deleteForm, toggleFormStatus } from "@/lib/firebase/services/forms-service"
import type { Form } from "@/lib/firebase/services/forms-service"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertCircle } from "lucide-react"
import { Switch } from "@/components/ui/switch"

export function FormsManagement() {
  const [forms, setForms] = useState<Form[]>([])
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [selectedForm, setSelectedForm] = useState<Form | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchForms = async () => {
    try {
      setIsLoading(true)
      setError(null)
      const fetchedForms = await getForms()
      setForms(fetchedForms)
    } catch (error) {
      console.error("Error fetching forms:", error)
      setError(error instanceof Error ? error.message : "Failed to load forms")
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to load forms. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchForms()
  }, [])

  const handleAddForm = async () => {
    await fetchForms()
    setIsAddDialogOpen(false)
    toast({
      title: "Form Added",
      description: "The form has been added successfully.",
    })
  }

  const handleEditForm = async () => {
    await fetchForms()
    setIsEditDialogOpen(false)
    toast({
      title: "Form Updated",
      description: "The form has been updated successfully.",
    })
  }

  const handleDeleteForm = async () => {
    if (!selectedForm) return

    try {
      await deleteForm(selectedForm.id)
      await fetchForms()
      setIsDeleteDialogOpen(false)

      toast({
        title: "Form Deleted",
        description: `${selectedForm.name} has been deleted.`,
      })
    } catch (error) {
      console.error("Error deleting form:", error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete form. Please try again.",
        variant: "destructive",
      })
    }
  }

  const handleToggleStatus = async (form: Form) => {
    try {
      await toggleFormStatus(form.id, !form.isActive)
      await fetchForms()
      toast({
        title: "Status Updated",
        description: `${form.name} is now ${!form.isActive ? "active" : "inactive"}.`,
      })
    } catch (error) {
      console.error("Error toggling form status:", error)
      toast({
        title: "Error",
        description: "Failed to update form status. Please try again.",
        variant: "destructive",
      })
    }
  }

  const openViewDialog = (form: Form) => {
    setSelectedForm(form)
    setIsViewDialogOpen(true)
  }

  const openEditDialog = (form: Form) => {
    setSelectedForm(form)
    setIsEditDialogOpen(true)
  }

  const openDeleteDialog = (form: Form) => {
    setSelectedForm(form)
    setIsDeleteDialogOpen(true)
  }

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B"
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + " KB"
    return (bytes / (1024 * 1024)).toFixed(2) + " MB"
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Forms Management</h2>
        <Button onClick={() => setIsAddDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" /> Add Form
        </Button>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Form Name</TableHead>
              <TableHead>File Name</TableHead>
              <TableHead>Size</TableHead>
              <TableHead>Uploaded On</TableHead>
              <TableHead>Downloads</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-[150px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, index) => (
                <TableRow key={index}>
                  <TableCell>
                    <Skeleton className="h-4 w-[200px]" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-[150px]" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-[80px]" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-[100px]" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-[60px]" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-6 w-[70px]" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-8 w-[120px]" />
                  </TableCell>
                </TableRow>
              ))
            ) : forms.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center">
                  No forms found. Add your first form to get started.
                </TableCell>
              </TableRow>
            ) : (
              forms.map((form) => (
                <TableRow key={form.id}>
                  <TableCell className="font-medium">{form.name}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{form.fileName}</TableCell>
                  <TableCell>{formatFileSize(form.fileSize)}</TableCell>
                  <TableCell>{formatDate(form.uploadedOn)}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{form.downloads?.length || 0}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Switch checked={form.isActive} onCheckedChange={() => handleToggleStatus(form)} />
                      <span className="text-sm">{form.isActive ? "Active" : "Inactive"}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button variant="ghost" size="icon" onClick={() => openViewDialog(form)} title="View Details">
                        <Eye className="h-4 w-4" />
                        <span className="sr-only">View</span>
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => openEditDialog(form)} title="Edit">
                        <Pencil className="h-4 w-4" />
                        <span className="sr-only">Edit</span>
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => openDeleteDialog(form)} title="Delete">
                        <Trash2 className="h-4 w-4" />
                        <span className="sr-only">Delete</span>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <AddFormDialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen} onSuccess={handleAddForm} />

      {selectedForm && (
        <>
          <ViewFormDialog form={selectedForm} open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen} />

          <EditFormDialog
            form={selectedForm}
            open={isEditDialogOpen}
            onOpenChange={setIsEditDialogOpen}
            onSuccess={handleEditForm}
          />

          <DeleteConfirmationDialog
            open={isDeleteDialogOpen}
            onOpenChange={setIsDeleteDialogOpen}
            onConfirm={handleDeleteForm}
            itemName={selectedForm.name}
            itemType="form"
          />
        </>
      )}
    </div>
  )
}
