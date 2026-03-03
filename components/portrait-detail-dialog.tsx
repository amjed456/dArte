"use client"

import { useState } from "react"
import { Portrait } from "@/lib/types"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import {
  Package,
  DollarSign,
  Ruler,
  FileText,
  Edit,
  Trash2,
  FileDown,
  Loader2,
  ImageIcon,
} from "lucide-react"
import Image from "next/image"

interface PortraitDetailDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  portrait: Portrait | null
  onEdit: () => void
  onDelete: () => Promise<void>
  onExportPdf: () => Promise<void>
}

export function PortraitDetailDialog({
  open,
  onOpenChange,
  portrait,
  onEdit,
  onDelete,
  onExportPdf,
}: PortraitDetailDialogProps) {
  const [isDeleting, setIsDeleting] = useState(false)
  const [isExporting, setIsExporting] = useState(false)

  if (!portrait) return null

  const handleDelete = async () => {
    setIsDeleting(true)
    try {
      await onDelete()
      onOpenChange(false)
    } finally {
      setIsDeleting(false)
    }
  }

  const handleExport = async () => {
    setIsExporting(true)
    try {
      await onExportPdf()
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl">{portrait.title}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {portrait.image_url ? (
            <div className="relative aspect-video rounded-lg overflow-hidden">
              <Image
                src={portrait.image_url}
                alt={portrait.title}
                fill
                className="object-cover"
              />
            </div>
          ) : (
            <div className="aspect-video rounded-lg bg-muted flex items-center justify-center">
              <ImageIcon className="h-16 w-16 text-muted-foreground/40" />
            </div>
          )}

          <div className="grid grid-cols-3 gap-4">
            <div className="bg-secondary/50 rounded-lg p-4 text-center">
              <Package className="h-5 w-5 mx-auto mb-2 text-primary" />
              <p className="text-2xl font-bold text-foreground">
                {portrait.quantity}
              </p>
              <p className="text-xs text-muted-foreground">Portraits</p>
            </div>
            <div className="bg-secondary/50 rounded-lg p-4 text-center">
              <DollarSign className="h-5 w-5 mx-auto mb-2 text-primary" />
              <p className="text-2xl font-bold text-foreground">
                ${portrait.cost}
              </p>
              <p className="text-xs text-muted-foreground">Cost</p>
            </div>
            <div className="bg-secondary/50 rounded-lg p-4 text-center">
              <Ruler className="h-5 w-5 mx-auto mb-2 text-primary" />
              <p className="text-lg font-bold text-foreground truncate">
                {portrait.measure}
              </p>
              <p className="text-xs text-muted-foreground">Measure</p>
            </div>
          </div>

          {portrait.note && (
            <div className="bg-muted/50 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium text-muted-foreground">
                  Note
                </span>
              </div>
              <p className="text-sm text-foreground">{portrait.note}</p>
            </div>
          )}

          <div className="flex flex-wrap gap-2 pt-2">
            <Button onClick={handleExport} variant="outline" className="flex-1">
              {isExporting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <FileDown className="h-4 w-4 mr-2" />
                  Export PDF
                </>
              )}
            </Button>
            <Button
              onClick={() => {
                onOpenChange(false)
                setTimeout(onEdit, 150)
              }}
              variant="outline"
              className="flex-1"
            >
              <Edit className="h-4 w-4 mr-2" />
              Edit
            </Button>
            <Button
              onClick={handleDelete}
              variant="destructive"
              disabled={isDeleting}
            >
              {isDeleting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Trash2 className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
