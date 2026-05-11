"use client"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Download, FileText, Calendar, Users, CheckCircle, XCircle } from "lucide-react"
import type { Form } from "@/lib/firebase/services/forms-service"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ScrollArea } from "@/components/ui/scroll-area"

interface ViewFormDialogProps {
  form: Form
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ViewFormDialog({ form, open, onOpenChange }: ViewFormDialogProps) {
  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B"
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + " KB"
    return (bytes / (1024 * 1024)).toFixed(2) + " MB"
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>Form Details</DialogTitle>
        </DialogHeader>

        <ScrollArea className="max-h-[70vh] pr-4">
          <div className="space-y-6">
            {/* Basic Info */}
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-lg">{form.name}</h3>
                {form.description && <p className="text-sm text-muted-foreground mt-1">{form.description}</p>}
              </div>

              <div className="flex items-center gap-4 flex-wrap">
                <Badge variant={form.isActive ? "default" : "secondary"} className="flex items-center gap-1">
                  {form.isActive ? (
                    <>
                      <CheckCircle className="h-3 w-3" />
                      Active
                    </>
                  ) : (
                    <>
                      <XCircle className="h-3 w-3" />
                      Inactive
                    </>
                  )}
                </Badge>
                <Badge variant="outline" className="flex items-center gap-1">
                  <Users className="h-3 w-3" />
                  {form.downloads?.length || 0} Downloads
                </Badge>
              </div>
            </div>

            {/* File Info */}
            <div className="border rounded-lg p-4 space-y-2">
              <h4 className="font-semibold flex items-center gap-2">
                <FileText className="h-4 w-4" />
                File Information
              </h4>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="text-muted-foreground">File Name:</span>
                  <p className="font-medium">{form.fileName}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">File Size:</span>
                  <p className="font-medium">{formatFileSize(form.fileSize)}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">File Type:</span>
                  <p className="font-medium">{form.fileType}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Uploaded On:</span>
                  <p className="font-medium">{formatDate(form.uploadedOn)}</p>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="w-full mt-2 bg-transparent"
                onClick={() => window.open(form.fileUrl, "_blank")}
              >
                <Download className="h-4 w-4 mr-2" />
                Download File
              </Button>
            </div>

            {/* Download Conditions */}
            {form.downloadCondition && (
              <div className="border rounded-lg p-4 space-y-2">
                <h4 className="font-semibold">Download Condition</h4>
                <p className="text-sm text-muted-foreground">{form.downloadCondition}</p>
              </div>
            )}

            {/* Required Documents */}
            {form.requiredDocuments && form.requiredDocuments.length > 0 && (
              <div className="border rounded-lg p-4 space-y-2">
                <h4 className="font-semibold">Required Documents</h4>
                <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                  {form.requiredDocuments.map((doc, index) => (
                    <li key={index}>{doc}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Download History */}
            <div className="space-y-2">
              <h4 className="font-semibold flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Download History ({form.downloads?.length || 0})
              </h4>
              {form.downloads && form.downloads.length > 0 ? (
                <div className="border rounded-lg">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>User Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Downloaded At</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {form.downloads.map((download, index) => (
                        <TableRow key={index}>
                          <TableCell className="font-medium">{download.userName}</TableCell>
                          <TableCell className="text-sm text-muted-foreground">{download.userEmail}</TableCell>
                          <TableCell className="text-sm">{formatDate(download.downloadedAt)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4 border rounded-lg">No downloads yet</p>
              )}
            </div>
          </div>
        </ScrollArea>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
