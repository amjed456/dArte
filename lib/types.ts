export interface Portrait {
  id: string
  title: string
  quantity: number
  cost: number
  measure: string
  note: string | null
  image_url: string | null
  created_at: string
  updated_at: string
}

export interface PortraitFormData {
  title: string
  quantity: number
  cost: number
  measure: string
  note?: string
  image_url?: string
}
