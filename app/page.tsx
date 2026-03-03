"use client"

import { useState, useCallback } from "react"
import useSWR from "swr"
import { Portrait, PortraitFormData } from "@/lib/types"
import { Navigation } from "@/components/navigation"
import { PortraitCard } from "@/components/portrait-card"
import { PortraitFormDialog } from "@/components/portrait-form-dialog"
import { PortraitDetailDialog } from "@/components/portrait-detail-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Plus, Search, Package } from "lucide-react"
import { generatePortraitPdf } from "@/lib/pdf-generator"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false)
  const [selectedPortrait, setSelectedPortrait] = useState<Portrait | null>(null)

  const { data: portraits, mutate } = useSWR<Portrait[]>(
    `/api/portraits?search=${searchQuery}`,
    fetcher
  )

  const handleCreateProfile = async (data: PortraitFormData) => {
    const response = await fetch("/api/portraits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })
    const result = await response.json().catch(() => ({}))
    if (!response.ok) throw new Error(result.error || "Failed to create profile")
    mutate()
  }

  const handleUpdateProfile = async (data: PortraitFormData) => {
    if (!selectedPortrait) return
    const response = await fetch(`/api/portraits/${selectedPortrait.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })
    if (!response.ok) throw new Error("Failed to update profile")
    mutate()
  }

  const handleDeleteProfile = async () => {
    if (!selectedPortrait) return
    const response = await fetch(`/api/portraits/${selectedPortrait.id}`, {
      method: "DELETE",
    })
    if (!response.ok) throw new Error("Failed to delete profile")
    mutate()
  }

  const handleExportPdf = useCallback(async () => {
    if (!selectedPortrait) return
    await generatePortraitPdf(selectedPortrait)
  }, [selectedPortrait])

  const handleCardClick = (portrait: Portrait) => {
    setSelectedPortrait(portrait)
    setIsDetailDialogOpen(true)
  }

  const handleEdit = () => {
    setIsEditDialogOpen(true)
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              Portrait Profiles
            </h1>
            <p className="text-muted-foreground mt-1">
              Manage your portrait orders and track revenue
            </p>
          </div>
          <Button onClick={() => setIsCreateDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Create Profile
          </Button>
        </div>

        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search profiles..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 max-w-md"
          />
        </div>

        {portraits && portraits.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {portraits.map((portrait) => (
              <PortraitCard
                key={portrait.id}
                portrait={portrait}
                onClick={() => handleCardClick(portrait)}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <Package className="h-16 w-16 mx-auto text-muted-foreground/40 mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">
              No profiles yet
            </h3>
            <p className="text-muted-foreground mb-6">
              Create your first portrait profile to get started
            </p>
            <Button onClick={() => setIsCreateDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create Profile
            </Button>
          </div>
        )}
      </main>

      <PortraitFormDialog
        open={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
        onSubmit={handleCreateProfile}
      />

      <PortraitFormDialog
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        portrait={selectedPortrait}
        onSubmit={handleUpdateProfile}
      />

      <PortraitDetailDialog
        open={isDetailDialogOpen}
        onOpenChange={setIsDetailDialogOpen}
        portrait={selectedPortrait}
        onEdit={handleEdit}
        onDelete={handleDeleteProfile}
        onExportPdf={handleExportPdf}
      />
    </div>
  )
}
