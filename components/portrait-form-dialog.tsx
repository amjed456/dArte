"use client"

import { useState, useRef, useEffect } from "react"
import { Portrait, PortraitFormData } from "@/lib/types"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Upload, X, Loader2 } from "lucide-react"
import Image from "next/image"

interface PortraitFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  portrait?: Portrait | null
  onSubmit: (data: PortraitFormData) => Promise<void>
}

export function PortraitFormDialog({
  open,
  onOpenChange,
  portrait,
  onSubmit,
}: PortraitFormDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [imageUrl, setImageUrl] = useState(portrait?.image_url || "")
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [formData, setFormData] = useState<PortraitFormData>({
    title: portrait?.title || "",
    quantity: portrait?.quantity || 1,
    cost: portrait?.cost || 0,
    measure: portrait?.measure || "",
    note: portrait?.note || "",
    image_url: portrait?.image_url || "",
  })

  // Sync form state when portrait prop changes or dialog opens
  useEffect(() => {
    if (open) {
      setFormData({
        title: portrait?.title || "",
        quantity: portrait?.quantity || 1,
        cost: portrait?.cost || 0,
        measure: portrait?.measure || "",
        note: portrait?.note || "",
        image_url: portrait?.image_url || "",
      })
      setImageUrl(portrait?.image_url || "")
    }
  }, [open, portrait])

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploading(true)
    try {
      const uploadData = new FormData()
      uploadData.append("file", file)

      const response = await fetch("/api/upload", {
        method: "POST",
        body: uploadData,
      })

      if (!response.ok) throw new Error("Upload failed")

      const result = await response.json()
      setImageUrl(result.url)
      setFormData((prev) => ({ ...prev, image_url: result.url }))
    } catch (error) {
      console.error("Upload error:", error)
    } finally {
      setIsUploading(false)
    }
  }

  const handleRemoveImage = () => {
    setImageUrl("")
    setFormData((prev) => ({ ...prev, image_url: "" }))
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      await onSubmit({ ...formData, image_url: imageUrl })
      onOpenChange(false)
    } catch (error) {
      console.error("Submit error:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {portrait ? "Edit Profile" : "Create New Profile"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Profile Title</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, title: e.target.value }))
              }
              placeholder="Enter profile title"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="quantity">Quantity</Label>
              <Input
                id="quantity"
                type="number"
                min="1"
                value={formData.quantity}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    quantity: parseInt(e.target.value) || 1,
                  }))
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cost">Cost ($)</Label>
              <Input
                id="cost"
                type="number"
                min="0"
                step="0.01"
                value={formData.cost}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    cost: parseFloat(e.target.value) || 0,
                  }))
                }
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="measure">Measure</Label>
            <Input
              id="measure"
              value={formData.measure}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, measure: e.target.value }))
              }
              placeholder="e.g., 24x36 inches"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="note">Note (optional)</Label>
            <Textarea
              id="note"
              value={formData.note}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, note: e.target.value }))
              }
              placeholder="Add any additional notes..."
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label>Image (optional)</Label>
            {imageUrl ? (
              <div className="relative aspect-video rounded-lg overflow-hidden border border-border">
                <Image
                  src={imageUrl}
                  alt="Portrait preview"
                  fill
                  className="object-cover"
                />
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  className="absolute top-2 right-2 p-1 bg-background/80 rounded-full hover:bg-background transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-border rounded-lg p-8 text-center cursor-pointer hover:border-primary/50 transition-colors"
              >
                {isUploading ? (
                  <Loader2 className="h-8 w-8 mx-auto animate-spin text-muted-foreground" />
                ) : (
                  <>
                    <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground">
                      Click to upload an image
                    </p>
                  </>
                )}
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : portrait ? (
                "Save Changes"
              ) : (
                "Create Profile"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
