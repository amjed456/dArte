"use client"

import { Portrait } from "@/lib/types"
import { Card, CardContent } from "@/components/ui/card"
import { ImageIcon, Package, DollarSign, Ruler } from "lucide-react"
import Image from "next/image"

interface PortraitCardProps {
  portrait: Portrait
  onClick: () => void
}

export function PortraitCard({ portrait, onClick }: PortraitCardProps) {
  return (
    <Card
      className="group cursor-pointer transition-all duration-200 hover:shadow-lg hover:border-primary/30 overflow-hidden"
      onClick={onClick}
    >
      <div className="relative aspect-[4/3] bg-muted overflow-hidden">
        {portrait.image_url ? (
          <Image
            src={portrait.image_url}
            alt={portrait.title}
            fill
            className="object-cover transition-transform duration-200 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <ImageIcon className="h-12 w-12 text-muted-foreground/40" />
          </div>
        )}
      </div>
      <CardContent className="p-4">
        <h3 className="font-semibold text-foreground text-lg mb-3 truncate text-balance">
          {portrait.title}
        </h3>
        <div className="grid grid-cols-3 gap-2 text-sm">
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Package className="h-3.5 w-3.5" />
            <span>{portrait.quantity}</span>
          </div>
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <DollarSign className="h-3.5 w-3.5" />
            <span>{portrait.cost}</span>
          </div>
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Ruler className="h-3.5 w-3.5" />
            <span className="truncate">{portrait.measure}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
