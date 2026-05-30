import {
  Building2,
  Gauge,
  CalendarDays,
  FileText,
  Globe2,
  LayoutDashboard,
  MessageCircle,
  MessageSquareWarning,
  Settings,
  Shield,
  Car,
  Droplets,
  Truck,
  Wrench,
  ShoppingBag,
  Users,
  Wallet,
  Wifi,
  type LucideIcon,
} from 'lucide-react'
import type { UserRole } from '../types/auth'

export interface NavItem {
  to: string
  icon: LucideIcon
  label: string
  roles: UserRole[] | 'all'
  end?: boolean
}

/** Navegación edificio / residente */
export const appNavItems: NavItem[] = [
  { to: '/app/urbandesk-360', icon: Gauge, label: 'UrbanDesk 360', roles: ['building'] },
  { to: '/app', icon: LayoutDashboard, label: 'Mi hogar', roles: ['resident'], end: true },
  { to: '/app', icon: LayoutDashboard, label: 'Dashboard', roles: ['building'], end: true },
  { to: '/app', icon: LayoutDashboard, label: 'Recepción', roles: ['reception'], end: true },
  { to: '/app/mis-pagos', icon: Wallet, label: 'Mis pagos', roles: ['resident'] },
  { to: '/app/mis-reservas', icon: CalendarDays, label: 'Mis reservas', roles: ['resident'] },
  { to: '/app/documentos', icon: FileText, label: 'Documentos', roles: ['resident'] },
  { to: '/app/mis-reclamos', icon: MessageSquareWarning, label: 'Mis reclamos', roles: ['resident'] },
  { to: '/app/residentes', icon: Users, label: 'Residentes', roles: ['building'] },
  { to: '/app/administracion', icon: Building2, label: 'Administración', roles: ['building'] },
  { to: '/app/servicios', icon: Droplets, label: 'Servicios', roles: ['building', 'reception'] },
  { to: '/app/seguridad', icon: Shield, label: 'Seguridad', roles: ['building', 'reception', 'resident'] },
  { to: '/app/estacionamiento', icon: Car, label: 'Estacionamiento', roles: ['building', 'reception', 'resident'] },
  { to: '/app/mantenimiento', icon: Wrench, label: 'Mantenimiento', roles: ['building', 'reception', 'resident'] },
  { to: '/app/reclamos', icon: MessageSquareWarning, label: 'Reclamos', roles: ['building', 'reception'] },
  { to: '/app/proveedores', icon: Truck, label: 'Proveedores', roles: ['building'] },
  { to: '/app/marketplace', icon: ShoppingBag, label: 'Marketplace', roles: 'all' },
  { to: '/app/automatizacion', icon: Wifi, label: 'Automatización', roles: 'all' },
  { to: '/app/comunidad', icon: MessageCircle, label: 'Comunidad', roles: 'all' },
  { to: '/app/configuracion', icon: Settings, label: 'Configuración', roles: ['building', 'reception', 'resident'] },
]

/** Navegación super admin — vista global */
export const platformNavItems: NavItem[] = [
  { to: '/app/platform', icon: LayoutDashboard, label: 'Vista global', roles: ['platform'], end: true },
  { to: '/app/platform/edificios', icon: Building2, label: 'Edificios', roles: ['platform'] },
  { to: '/app/platform/usuarios', icon: Users, label: 'Usuarios', roles: ['platform'] },
  { to: '/app/platform/marketplace', icon: ShoppingBag, label: 'Marketplace', roles: ['platform'] },
  { to: '/app/platform/modulos', icon: Globe2, label: 'Módulos', roles: ['platform'] },
  { to: '/app/platform/configuracion', icon: Settings, label: 'Configuración', roles: ['platform'] },
]

export function getNavForRole(role: UserRole): NavItem[] {
  const items = role === 'platform' ? platformNavItems : appNavItems
  return items.filter((item) => item.roles === 'all' || item.roles.includes(role))
}

export function getRoleLabel(role: UserRole): string {
  switch (role) {
    case 'platform':
      return 'Admin plataforma'
    case 'building':
      return 'Admin edificio'
    case 'reception':
      return 'Recepción / conserjería'
    case 'resident':
      return 'Residente'
  }
}
