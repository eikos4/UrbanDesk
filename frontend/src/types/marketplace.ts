export type ListingStatus = 'active' | 'sold' | 'hidden'
export type ListingCategory = 'producto' | 'servicio' | 'comida' | 'otro'

export interface MarketplaceStats {
  activeListings: number
  myListings: number
  soldCount: number
  hiddenCount: number
  totalValue: number
}

export interface PlatformMarketplaceStats {
  activeListings: number
  soldCount: number
  hiddenCount: number
  buildingsActive: number
  totalListings: number
}

export interface MarketplaceListingWithBuilding extends MarketplaceListing {
  buildingId: string
  buildingName: string
}

export interface MarketplaceListing {
  id: string
  title: string
  description: string
  price: number
  category: string
  status: ListingStatus
  contactPhone: string
  sellerId: string
  sellerName: string
  unitNumber: string | null
  createdAt: string
  updatedAt: string
}

export interface ListingFormData {
  title: string
  description: string
  price: number
  category: ListingCategory
  contactPhone: string
}

export const categoryLabel: Record<ListingCategory, string> = {
  producto: 'Producto',
  servicio: 'Servicio',
  comida: 'Comida',
  otro: 'Otro',
}

export const statusLabel: Record<ListingStatus, string> = {
  active: 'Disponible',
  sold: 'Vendido',
  hidden: 'Oculto',
}

export function formatCLP(amount: number): string {
  return new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(amount)
}

export function whatsAppUrl(phone: string, message?: string): string {
  const digits = phone.replace(/\D/g, '')
  if (!digits) return ''
  const q = message ? `?text=${encodeURIComponent(message)}` : ''
  return `https://wa.me/${digits}${q}`
}
