"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { toast } from "@/components/ui/use-toast"
import { updateForm } from "@/lib/firebase/services/forms-service"
import type { Form } from "@/lib/firebase/services/forms-service"
import { uploadFormFile } from "@/lib/firebase/storage"
import { Progress } from "@/components/ui/progress"
import { X, FileText } from "lucide-react"
import { Switch } from "@/components/ui/switch"

interface EditFormDialogProps {
  form: Form
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export function EditFormDialog({ form, open, onOpenChange, onSuccess }: EditFormDialogProps) {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    isActive: true,
    downloadCondition: "",
    requiredDocuments: "",
  })
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)

  useEffect(() => {
    if (form) {
      setFormData({
        name: form.name,
        description: form.description || "",
        isActive: form.isActive,
        downloadCondition: form.downloadCondition || "",
        requiredDocuments: form.requiredDocuments?.join(", ") || "",
      })
    }
  }, [form])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Validate file type
      const allowedTypes = [
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/vnd.ms-excel",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      ]

      if (!allowedTypes.includes(file.type)) {
        toast({
          title: "Invalid File Type",
          description: "Please upload a PDF, Word document, or Excel file.",
          variant: "destructive",
        })
        return
      }

      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: "File Too Large",
          description: "Please upload a file smaller than 10MB.",
          variant: "destructive",
        })
        return
      }

      setSelectedFile(file)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    setIsUploading(true)
    setUploadProgress(0)

    try {
      let fileUrl = form.fileUrl
      let fileName = form.fileName
      let fileSize = form.fileSize
      let fileType = form.fileType

      // Upload new file if selected
      if (selectedFile) {
        fileUrl = await uploadFormFile(selectedFile, (progress) => {
          setUploadProgress(progress)
        })
        fileName = selectedFile.name
        fileSize = selectedFile.size
        fileType = selectedFile.type
      }

      // Parse required documents
      const requiredDocuments = formData.requiredDocuments
        ? formData.requiredDocuments.split(",").map((doc) => doc.trim())
        : []

      // Update form in Firestore
      await updateForm(form.id, {
        name: formData.name,
        description: formData.description,
        fileUrl,
        fileName,
        fileSize,
        fileType,
        isActive: formData.isActive,
        downloadCondition: formData.downloadCondition,
        requiredDocuments,
      })

      setSelectedFile(null)
      setUploadProgress(0)

      onSuccess()
    } catch (error) {
      console.error("Error updating form:", error)
      toast({
        title: "Error",
        description: "Failed to update form. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Form</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">
              Form Name <span className="text-red-500">*</span>
            </Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g., Membership Application Form"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Brief description of the form"
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="file">Replace Form File (Optional)</Label>
            <div className="flex items-center gap-2">
              <Input
                id="file"
                type="file"
                onChange={handleFileChange}
                accept=".pdf,.doc,.docx,.xls,.xlsx"
                disabled={isUploading}
              />
            </div>
            {selectedFile ? (
              <div className="flex items-center gap-2 p-2 bg-muted rounded-md">
                <FileText className="h-4 w-4" />
                <span className="text-sm flex-1">{selectedFile.name}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setSelectedFile(null)}
                  disabled={isUploading}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2 p-2 bg-muted rounded-md">
                <FileText className="h-4 w-4" />
                <span className="text-sm flex-1">{form.fileName}</span>
              </div>
            )}
            <p className="text-xs text-muted-foreground">Accepted: PDF, Word, Excel (Max 10MB)</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="downloadCondition">Download Condition</Label>
            <Textarea
              id="downloadCondition"
              value={formData.downloadCondition}
              onChange={(e) => setFormData({ ...formData, downloadCondition: e.target.value })}
              placeholder="e.g., Must be a registered member"
              rows={2}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="requiredDocuments">Required Documents (comma-separated)</Label>
            <Input
              id="requiredDocuments"
              value={formData.requiredDocuments}
              onChange={(e) => setFormData({ ...formData, requiredDocuments: e.target.value })}
              placeholder="e.g., ID Proof, Address Proof, Passport Photo"
            />
            <p className="text-xs text-muted-foreground">
              List documents that users need to provide before downloading
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Switch
              id="isActive"
              checked={formData.isActive}
              onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
            />
            <Label htmlFor="isActive">Form is active</Label>
          </div>

          {isUploading && (
            <div className="space-y-2">
              <Progress value={uploadProgress} />
              <p className="text-sm text-muted-foreground text-center">Uploading... {uploadProgress}%</p>
            </div>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isUploading}>
              Cancel
            </Button>
            <Button type="submit" disabled={isUploading}>
              {isUploading ? "Updating..." : "Update Form"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
