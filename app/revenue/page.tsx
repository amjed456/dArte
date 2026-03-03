"use client"

import { useState, useMemo } from "react"
import useSWR from "swr"
import { Portrait } from "@/lib/types"
import { Navigation } from "@/components/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  DollarSign,
  TrendingUp,
  Package,
  Search,
  Calendar,
} from "lucide-react"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export default function RevenuePage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [sortBy, setSortBy] = useState<"date" | "cost" | "quantity">("date")

  const { data: portraits } = useSWR<Portrait[]>("/api/portraits", fetcher)

  const stats = useMemo(() => {
    if (!portraits || portraits.length === 0) {
      return {
        totalRevenue: 0,
        totalOrders: 0,
        totalPortraits: 0,
        averageOrderValue: 0,
      }
    }

    const totalRevenue = portraits.reduce((sum, p) => sum + Number(p.cost), 0)
    const totalPortraits = portraits.reduce((sum, p) => sum + p.quantity, 0)

    return {
      totalRevenue,
      totalOrders: portraits.length,
      totalPortraits,
      averageOrderValue: totalRevenue / portraits.length,
    }
  }, [portraits])

  const filteredAndSortedPortraits = useMemo(() => {
    if (!portraits) return []

    let filtered = portraits.filter((p) =>
      p.title.toLowerCase().includes(searchQuery.toLowerCase())
    )

    switch (sortBy) {
      case "date":
        filtered.sort(
          (a, b) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        )
        break
      case "cost":
        filtered.sort((a, b) => Number(b.cost) - Number(a.cost))
        break
      case "quantity":
        filtered.sort((a, b) => b.quantity - a.quantity)
        break
    }

    return filtered
  }, [portraits, searchQuery, sortBy])

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground">Revenue Report</h1>
          <p className="text-muted-foreground mt-1">
            Track your earnings and order history
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Revenue
              </CardTitle>
              <DollarSign className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-foreground">
                ${stats.totalRevenue.toFixed(2)}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Orders
              </CardTitle>
              <Calendar className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-foreground">
                {stats.totalOrders}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Portraits
              </CardTitle>
              <Package className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-foreground">
                {stats.totalPortraits}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Avg. Order Value
              </CardTitle>
              <TrendingUp className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-foreground">
                ${stats.averageOrderValue.toFixed(2)}
              </p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Order History</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search orders..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select
                value={sortBy}
                onValueChange={(value: "date" | "cost" | "quantity") =>
                  setSortBy(value)
                }
              >
                <SelectTrigger className="w-full sm:w-48">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="date">Sort by Date</SelectItem>
                  <SelectItem value="cost">Sort by Cost</SelectItem>
                  <SelectItem value="quantity">Sort by Quantity</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {filteredAndSortedPortraits.length > 0 ? (
              <div className="rounded-lg border border-border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead className="text-center">Quantity</TableHead>
                      <TableHead className="text-center">Measure</TableHead>
                      <TableHead className="text-right">Cost</TableHead>
                      <TableHead className="text-right">Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredAndSortedPortraits.map((portrait) => (
                      <TableRow key={portrait.id}>
                        <TableCell className="font-medium">
                          {portrait.title}
                        </TableCell>
                        <TableCell className="text-center">
                          {portrait.quantity}
                        </TableCell>
                        <TableCell className="text-center">
                          {portrait.measure}
                        </TableCell>
                        <TableCell className="text-right">
                          ${Number(portrait.cost).toFixed(2)}
                        </TableCell>
                        <TableCell className="text-right text-muted-foreground">
                          {formatDate(portrait.created_at)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="text-center py-12">
                <Package className="h-12 w-12 mx-auto text-muted-foreground/40 mb-4" />
                <p className="text-muted-foreground">No orders found</p>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
