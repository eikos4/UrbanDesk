import type { Building } from '../types/platform'

const BUILDING_IMAGES: Record<string, string> = {
  'bld-001':
    'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=900&q=80',
  'bld-002':
    'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=80',
  'bld-003':
    'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=900&q=80',
}

const FALLBACK_IMAGES = [
  'https://images.unsplash.com/photo-1449844908441-8829872d2602?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1460317442991-0ec209397118?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=900&q=80',
]

function hashId(id: string): number {
  let h = 0
  for (let i = 0; i < id.length; i += 1) h = (h * 31 + id.charCodeAt(i)) | 0
  return Math.abs(h)
}

export function getBuildingImageUrl(building: Pick<Building, 'id' | 'name'>): string {
  if (BUILDING_IMAGES[building.id]) return BUILDING_IMAGES[building.id]
  return FALLBACK_IMAGES[hashId(building.id || building.name) % FALLBACK_IMAGES.length]
}
