export type ListingStatus = 'active' | 'sold' | 'hidden'
export type ListingCategory = 'producto' | 'servicio' | 'comida' | 'otro'

export const LISTING_CATEGORIES: ListingCategory[] = ['producto', 'servicio', 'comida', 'otro']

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

export interface CreateListingInput {
  title: string
  description?: string
  price: number
  category: string
  contactPhone?: string
}

export interface UpdateListingInput {
  title?: string
  description?: string
  price?: number
  category?: string
  status?: ListingStatus
  contactPhone?: string
}

export interface MarketplaceScope {
  role: 'building' | 'resident' | 'reception'
  buildingId: string
  userId: string
}
