import type { AuthUser } from '../types/auth'
import { getAuthToken } from './authStorage'
import type { DashboardStats, ModuleInfo, ApiHealth } from '../types'
import type {
  Building,
  BuildingFormData,
  PlatformActivity,
  PlatformPlansResponse,
  PlatformStats,
  PlatformBuildingMetrics,
  PlatformUser,
} from '../types/platform'
import type {
  AdministrationStats,
  Amenity,
  DocumentFormData,
  ExpenseCharge,
  ExpensePeriod,
  ExpensePeriodFormData,
  Reservation,
  ReservationFormData,
} from '../types/administration'
import type {
  Announcement,
  AnnouncementFormData,
  ChatMessage,
  CommunityStats,
  Poll,
  PollFormData,
} from '../types/community'
import type {
  AutomationScene,
  AutomationStats,
  DeviceFormData,
  IotDevice,
  SceneFormData,
} from '../types/automation'
import type {
  ListingFormData,
  ListingCategory,
  MarketplaceListing,
  MarketplaceListingWithBuilding,
  MarketplaceStats,
  PlatformMarketplaceStats,
} from '../types/marketplace'
import type {
  AccessPass,
  AccessPassFormData,
  LogFormData,
  SecurityLog,
  SecurityStats,
  VisitFormData,
  VisitRequest,
  PublicVisitPass,
} from '../types/security'
import type { Resident, ResidentFormData, ResidentsStats, Unit } from '../types/residents'
import type {
  ParcelDelivery,
  ParcelFormData,
  ReceptionDeskPayload,
} from '../types/reception'
import type {
  AdminBuildingDocument,
  DocumentSignature,
  ResidentBuildingDocument,
  SignDocumentInput,
} from '../types/documentSignatures'
import type {
  ResidentExpenseCharge,
  ResidentHomePayload,
  ResidentNotification,
} from '../types/residentHome'
import type {
  SettingsBuildingInfo,
  SettingsPayload,
  SettingsProfile,
  UpdateBuildingSettingsInput,
  UpdateProfileInput,
  UserPreferences,
} from '../types/settings'
import type {
  Complaint,
  ComplaintFormData,
  ComplaintStats,
} from '../types/complaints'
import type { BuildingReportPayload } from '../types/buildingReport'
import type {
  MaintenanceStats,
  MaintenanceTicket,
  SlaConfig,
  TicketAttachment,
  TicketEvent,
  TicketFormData,
  UpdateSlaConfigInput,
  Vendor,
  VendorFormData,
  VendorStats,
} from '../types/maintenance'
import type {
  AddReadingFormData,
  CreateMeterFormData,
  UtilitiesDashboard,
  UtilityAlert,
  UtilityMeter,
  UtilityReading,
} from '../types/utilities'
import type {
  AssignmentFormData,
  CreateBlacklistInput,
  ParkingAssignment,
  ParkingDeskPayload,
  ParkingMyPayload,
  ParkingSession,
  ParkingSpot,
  ParkingZone,
  PlateBlacklistEntry,
  SessionFormData,
  SpotFormData,
  Vehicle,
  VehicleFormData,
} from '../types/parking'

const API_BASE = '/api'

export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function fetchJson<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers)
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json')
  }
  const token = getAuthToken()
  if (token) headers.set('Authorization', `Bearer ${token}`)

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const msg = typeof data.error === 'string' ? data.error : `API error: ${res.status}`
    throw new ApiError(msg, res.status)
  }
  return data as T
}

export const api = {
  health: () => fetchJson<ApiHealth>('/health'),

  auth: {
    login: (body: { email: string; password: string; role: string }) =>
      fetchJson<{ token: string; user: AuthUser }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    me: () => fetchJson<{ user: AuthUser }>('/auth/me'),
  },

  settings: {
    get: () => fetchJson<SettingsPayload>('/settings'),
    updateProfile: (data: UpdateProfileInput) =>
      fetchJson<{ profile: SettingsProfile }>('/settings/profile', {
        method: 'PATCH',
        body: JSON.stringify(data),
      }),
    updatePreferences: (data: Partial<UserPreferences>) =>
      fetchJson<{ preferences: UserPreferences }>('/settings/preferences', {
        method: 'PATCH',
        body: JSON.stringify(data),
      }),
    updatePassword: (data: { currentPassword: string; newPassword: string }) =>
      fetchJson<{ ok: boolean }>('/settings/password', {
        method: 'PATCH',
        body: JSON.stringify(data),
      }),
    updateBuilding: (data: UpdateBuildingSettingsInput) =>
      fetchJson<{ building: SettingsBuildingInfo }>('/settings/building', {
        method: 'PATCH',
        body: JSON.stringify(data),
      }),
  },

  dashboard: {
    stats: () => fetchJson<DashboardStats>('/dashboard/stats'),
    home: () => fetchJson<ResidentHomePayload>('/dashboard/home'),
    notifications: {
      list: () => fetchJson<ResidentNotification[]>('/dashboard/notifications'),
      markRead: (id: string) =>
        fetchJson<{ ok: boolean }>(`/dashboard/notifications/${id}/read`, { method: 'PATCH' }),
    },
  },

  resident: {
    charges: {
      list: () => fetchJson<ResidentExpenseCharge[]>('/resident/charges'),
      pay: (id: string) =>
        fetchJson<ResidentExpenseCharge>(`/resident/charges/${id}/pay`, { method: 'PATCH' }),
    },
    reservations: {
      list: () => fetchJson<Reservation[]>('/resident/reservations'),
      create: (data: ReservationFormData) =>
        fetchJson<Reservation>('/resident/reservations', {
          method: 'POST',
          body: JSON.stringify(data),
        }),
      cancel: (id: string) =>
        fetchJson<Reservation>(`/resident/reservations/${id}/cancel`, { method: 'PATCH' }),
    },
    documents: {
      list: () => fetchJson<ResidentBuildingDocument[]>('/resident/documents'),
      sign: (id: string, data: SignDocumentInput) =>
        fetchJson<DocumentSignature>(`/resident/documents/${id}/sign`, {
          method: 'POST',
          body: JSON.stringify(data),
        }),
    },
    amenities: () => fetchJson<Amenity[]>('/resident/amenities'),
  },

  reception: {
    desk: () => fetchJson<ReceptionDeskPayload>('/reception/desk'),
    parcels: {
      list: (active?: boolean) =>
        fetchJson<ParcelDelivery[]>(`/reception/parcels${active ? '?active=true' : ''}`),
      create: (data: ParcelFormData) =>
        fetchJson<ParcelDelivery>('/reception/parcels', {
          method: 'POST',
          body: JSON.stringify(data),
        }),
      notify: (id: string) =>
        fetchJson<ParcelDelivery>(`/reception/parcels/${id}/notify`, { method: 'POST' }),
      markPickedUp: (id: string) =>
        fetchJson<ParcelDelivery>(`/reception/parcels/${id}`, {
          method: 'PATCH',
          body: JSON.stringify({ status: 'picked_up' }),
        }),
    },
  },

  modules: () => fetchJson<ModuleInfo[]>('/modules'),

  platform: {
    stats: () => fetchJson<PlatformStats>('/platform/stats'),
    plans: () => fetchJson<PlatformPlansResponse>('/platform/plans'),
    buildings: {
      list: () => fetchJson<Building[]>('/platform/buildings'),
      get: (id: string) => fetchJson<Building>(`/platform/buildings/${id}`),
      metrics: (id: string) => fetchJson<PlatformBuildingMetrics>(`/platform/buildings/${id}/metrics`),
      create: (data: BuildingFormData) =>
        fetchJson<Building>('/platform/buildings', {
          method: 'POST',
          body: JSON.stringify(data),
        }),
      update: (id: string, data: BuildingFormData) =>
        fetchJson<Building>(`/platform/buildings/${id}`, {
          method: 'PATCH',
          body: JSON.stringify(data),
        }),
      delete: (id: string) =>
        fetch(`${API_BASE}/platform/buildings/${id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${getAuthToken()}` },
        }).then((r) => {
          if (!r.ok) throw new ApiError('No se pudo eliminar', r.status)
        }),
    },
    users: {
      list: () => fetchJson<PlatformUser[]>('/platform/users'),
      create: (data: {
        email: string
        name: string
        password: string
        buildingId: string
      }) =>
        fetchJson<PlatformUser>('/platform/users', {
          method: 'POST',
          body: JSON.stringify({ ...data, role: 'building' }),
        }),
      update: (id: string, data: { active?: boolean; password?: string; name?: string }) =>
        fetchJson<PlatformUser>(`/platform/users/${id}`, {
          method: 'PATCH',
          body: JSON.stringify(data),
        }),
    },
    activity: () => fetchJson<PlatformActivity[]>('/platform/activity'),
    marketplace: {
      stats: () => fetchJson<PlatformMarketplaceStats>('/platform/marketplace/stats'),
      listings: (opts?: {
        buildingId?: string
        category?: string
        search?: string
        status?: string
        limit?: number
      }) => {
        const q = new URLSearchParams()
        if (opts?.buildingId) q.set('buildingId', opts.buildingId)
        if (opts?.category) q.set('category', opts.category)
        if (opts?.search) q.set('search', opts.search)
        if (opts?.status) q.set('status', opts.status)
        if (opts?.limit) q.set('limit', String(opts.limit))
        const qs = q.toString()
        return fetchJson<MarketplaceListingWithBuilding[]>(
          `/platform/marketplace/listings${qs ? `?${qs}` : ''}`
        )
      },
    },
  },

  residents: {
    stats: () => fetchJson<ResidentsStats>('/residents/stats'),
    list: (search?: string) =>
      fetchJson<Resident[]>(`/residents${search ? `?search=${encodeURIComponent(search)}` : ''}`),
    create: (data: ResidentFormData) =>
      fetchJson<Resident>('/residents', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: Partial<ResidentFormData>) =>
      fetchJson<Resident>(`/residents/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    delete: (id: string) =>
      fetch(`${API_BASE}/residents/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${getAuthToken()}` },
      }).then((r) => {
        if (!r.ok) throw new ApiError('No se pudo eliminar', r.status)
      }),
  },

  administration: {
    stats: () => fetchJson<AdministrationStats>('/administration/stats'),
    expenses: {
      list: () => fetchJson<ExpensePeriod[]>('/administration/expenses'),
      create: (data: ExpensePeriodFormData) =>
        fetchJson<ExpensePeriod>('/administration/expenses', {
          method: 'POST',
          body: JSON.stringify(data),
        }),
      charges: (periodId: string) =>
        fetchJson<ExpenseCharge[]>(`/administration/expenses/${periodId}/charges`),
      payCharge: (chargeId: string) =>
        fetchJson<ExpenseCharge>(`/administration/charges/${chargeId}/pay`, { method: 'PATCH' }),
    },
    amenities: () => fetchJson<Amenity[]>('/administration/amenities'),
    reservations: {
      list: () => fetchJson<Reservation[]>('/administration/reservations'),
      create: (data: ReservationFormData) =>
        fetchJson<Reservation>('/administration/reservations', {
          method: 'POST',
          body: JSON.stringify({
            ...data,
            residentId: data.residentId || null,
          }),
        }),
      update: (id: string, data: { status?: string; notes?: string }) =>
        fetchJson<Reservation>(`/administration/reservations/${id}`, {
          method: 'PATCH',
          body: JSON.stringify(data),
        }),
    },
    documents: {
      list: () => fetchJson<AdminBuildingDocument[]>('/administration/documents'),
      create: (data: DocumentFormData) =>
        fetchJson<AdminBuildingDocument>('/administration/documents', {
          method: 'POST',
          body: JSON.stringify(data),
        }),
      signatures: (documentId: string) =>
        fetchJson<DocumentSignature[]>(`/administration/documents/${documentId}/signatures`),
      verifyToken: (token: string) =>
        fetchJson<DocumentSignature>(`/administration/documents/signatures/verify/${encodeURIComponent(token)}`),
      delete: (id: string) =>
        fetch(`${API_BASE}/administration/documents/${id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${getAuthToken()}` },
        }).then((r) => {
          if (!r.ok) throw new ApiError('No se pudo eliminar', r.status)
        }),
    },
  },

  security: {
    stats: () => fetchJson<SecurityStats>('/security/stats'),
    visits: {
      list: (status?: string) =>
        fetchJson<VisitRequest[]>(
          `/security/visits${status ? `?status=${encodeURIComponent(status)}` : ''}`
        ),
      create: (data: VisitFormData) =>
        fetchJson<VisitRequest>('/security/visits', {
          method: 'POST',
          body: JSON.stringify({
            ...data,
            hostResidentId: data.hostResidentId || null,
          }),
        }),
      update: (id: string, data: { status?: string; notes?: string }) =>
        fetchJson<VisitRequest>(`/security/visits/${id}`, {
          method: 'PATCH',
          body: JSON.stringify(data),
        }),
      byToken: (token: string) =>
        fetchJson<VisitRequest>(`/security/visits/by-token/${encodeURIComponent(token)}`),
      publicPass: (token: string) =>
        fetchJson<PublicVisitPass>(`/security/visits/public-pass/${encodeURIComponent(token)}`),
      checkInByToken: (token: string) =>
        fetchJson<VisitRequest>(`/security/visits/by-token/${encodeURIComponent(token)}/check-in`, {
          method: 'POST',
        }),
    },
    audit: (limit = 80) => fetchJson<SecurityLog[]>(`/security/audit?limit=${limit}`),
    access: {
      list: () => fetchJson<AccessPass[]>('/security/access'),
      create: (data: AccessPassFormData) =>
        fetchJson<AccessPass>('/security/access', {
          method: 'POST',
          body: JSON.stringify({
            ...data,
            residentId: data.residentId || null,
            validUntil: data.validUntil || null,
          }),
        }),
      update: (id: string, data: { active?: boolean }) =>
        fetchJson<AccessPass>(`/security/access/${id}`, {
          method: 'PATCH',
          body: JSON.stringify(data),
        }),
    },
    logs: {
      list: (limit = 50) => fetchJson<SecurityLog[]>(`/security/logs?limit=${limit}`),
      create: (data: LogFormData) =>
        fetchJson<SecurityLog>('/security/logs', {
          method: 'POST',
          body: JSON.stringify(data),
        }),
    },
  },

  marketplace: {
    stats: () => fetchJson<MarketplaceStats>('/marketplace/stats'),
    categories: () => fetchJson<ListingCategory[]>('/marketplace/categories'),
    listings: {
      list: (opts?: {
        category?: string
        search?: string
        mine?: boolean
        all?: boolean
        moderation?: boolean
        status?: string
      }) => {
        const q = new URLSearchParams()
        if (opts?.category) q.set('category', opts.category)
        if (opts?.search) q.set('search', opts.search)
        if (opts?.mine) q.set('mine', 'true')
        if (opts?.all) q.set('all', 'true')
        if (opts?.moderation) q.set('moderation', 'true')
        if (opts?.status) q.set('status', opts.status)
        const qs = q.toString()
        return fetchJson<MarketplaceListing[]>(`/marketplace/listings${qs ? `?${qs}` : ''}`)
      },
      get: (id: string) => fetchJson<MarketplaceListing>(`/marketplace/listings/${id}`),
      create: (data: ListingFormData) =>
        fetchJson<MarketplaceListing>('/marketplace/listings', {
          method: 'POST',
          body: JSON.stringify(data),
        }),
      update: (id: string, data: Partial<ListingFormData> & { status?: string }) =>
        fetchJson<MarketplaceListing>(`/marketplace/listings/${id}`, {
          method: 'PATCH',
          body: JSON.stringify(data),
        }),
      delete: (id: string) =>
        fetch(`${API_BASE}/marketplace/listings/${id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${getAuthToken()}` },
        }).then((r) => {
          if (!r.ok) throw new ApiError('No se pudo eliminar', r.status)
        }),
    },
  },

  automation: {
    stats: () => fetchJson<AutomationStats>('/automation/stats'),
    devices: {
      list: (opts?: { mine?: boolean; common?: boolean }) => {
        const q = new URLSearchParams()
        if (opts?.mine) q.set('mine', 'true')
        if (opts?.common) q.set('common', 'true')
        const qs = q.toString()
        return fetchJson<IotDevice[]>(`/automation/devices${qs ? `?${qs}` : ''}`)
      },
      create: (data: DeviceFormData) =>
        fetchJson<IotDevice>('/automation/devices', {
          method: 'POST',
          body: JSON.stringify({ ...data, unitId: data.unitId || null }),
        }),
      update: (id: string, data: { isOn?: boolean; name?: string; sensorValue?: number | null }) =>
        fetchJson<IotDevice>(`/automation/devices/${id}`, {
          method: 'PATCH',
          body: JSON.stringify(data),
        }),
      delete: (id: string) =>
        fetch(`${API_BASE}/automation/devices/${id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${getAuthToken()}` },
        }).then((r) => {
          if (!r.ok) throw new ApiError('No se pudo eliminar', r.status)
        }),
    },
    scenes: {
      list: () => fetchJson<AutomationScene[]>('/automation/scenes'),
      create: (data: SceneFormData) =>
        fetchJson<AutomationScene>('/automation/scenes', {
          method: 'POST',
          body: JSON.stringify(data),
        }),
      run: (id: string) =>
        fetchJson<{ scene: AutomationScene; devices: IotDevice[] }>(
          `/automation/scenes/${id}/run`,
          { method: 'POST' }
        ),
      delete: (id: string) =>
        fetch(`${API_BASE}/automation/scenes/${id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${getAuthToken()}` },
        }).then((r) => {
          if (!r.ok) throw new ApiError('No se pudo eliminar', r.status)
        }),
    },
  },

  community: {
    stats: () => fetchJson<CommunityStats>('/community/stats'),
    announcements: {
      list: () => fetchJson<Announcement[]>('/community/announcements'),
      create: (data: AnnouncementFormData) =>
        fetchJson<Announcement>('/community/announcements', {
          method: 'POST',
          body: JSON.stringify(data),
        }),
      delete: (id: string) =>
        fetch(`${API_BASE}/community/announcements/${id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${getAuthToken()}` },
        }).then((r) => {
          if (!r.ok) throw new ApiError('No se pudo eliminar', r.status)
        }),
    },
    polls: {
      list: () => fetchJson<Poll[]>('/community/polls'),
      create: (data: PollFormData) =>
        fetchJson<Poll>('/community/polls', {
          method: 'POST',
          body: JSON.stringify({
            ...data,
            endsAt: data.endsAt || null,
          }),
        }),
      vote: (id: string, optionId: string) =>
        fetchJson<Poll>(`/community/polls/${id}/vote`, {
          method: 'POST',
          body: JSON.stringify({ optionId }),
        }),
    },
    messages: {
      list: () => fetchJson<ChatMessage[]>('/community/messages'),
      send: (message: string) =>
        fetchJson<ChatMessage>('/community/messages', {
          method: 'POST',
          body: JSON.stringify({ message }),
        }),
    },
  },

  parking: {
    desk: () => fetchJson<ParkingDeskPayload>('/parking/desk'),
    my: () => fetchJson<ParkingMyPayload>('/parking/my'),
    zones: {
      list: () => fetchJson<ParkingZone[]>('/parking/zones'),
      create: (data: { name: string; level?: string }) =>
        fetchJson<ParkingZone>('/parking/zones', {
          method: 'POST',
          body: JSON.stringify(data),
        }),
    },
    spots: {
      list: (opts?: { spotType?: string; zoneId?: string }) => {
        const q = new URLSearchParams()
        if (opts?.spotType) q.set('spotType', opts.spotType)
        if (opts?.zoneId) q.set('zoneId', opts.zoneId)
        const qs = q.toString()
        return fetchJson<ParkingSpot[]>(`/parking/spots${qs ? `?${qs}` : ''}`)
      },
      create: (data: SpotFormData) =>
        fetchJson<ParkingSpot>('/parking/spots', {
          method: 'POST',
          body: JSON.stringify(data),
        }),
      update: (id: string, data: Partial<SpotFormData>) =>
        fetchJson<ParkingSpot>(`/parking/spots/${id}`, {
          method: 'PATCH',
          body: JSON.stringify(data),
        }),
    },
    assignments: {
      list: () => fetchJson<ParkingAssignment[]>('/parking/assignments'),
      create: (data: AssignmentFormData) =>
        fetchJson<ParkingAssignment>('/parking/assignments', {
          method: 'POST',
          body: JSON.stringify(data),
        }),
      delete: (id: string) =>
        fetch(`${API_BASE}/parking/assignments/${id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${getAuthToken()}` },
        }).then((r) => {
          if (!r.ok) throw new ApiError('No se pudo eliminar', r.status)
        }),
    },
    vehicles: {
      list: (residentId?: string) =>
        fetchJson<Vehicle[]>(
          `/parking/vehicles${residentId ? `?residentId=${encodeURIComponent(residentId)}` : ''}`
        ),
      create: (data: VehicleFormData) =>
        fetchJson<Vehicle>('/parking/vehicles', {
          method: 'POST',
          body: JSON.stringify(data),
        }),
      delete: (id: string) =>
        fetch(`${API_BASE}/parking/vehicles/${id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${getAuthToken()}` },
        }).then((r) => {
          if (!r.ok) throw new ApiError('No se pudo eliminar', r.status)
        }),
    },
    sessions: {
      list: (opts?: { status?: string; limit?: number }) => {
        const q = new URLSearchParams()
        if (opts?.status) q.set('status', opts.status)
        if (opts?.limit) q.set('limit', String(opts.limit))
        const qs = q.toString()
        return fetchJson<ParkingSession[]>(`/parking/sessions${qs ? `?${qs}` : ''}`)
      },
      create: (data: SessionFormData) =>
        fetchJson<ParkingSession>('/parking/sessions', {
          method: 'POST',
          body: JSON.stringify(data),
        }),
      update: (id: string, data: { status?: string; spotId?: string | null; notes?: string }) =>
        fetchJson<ParkingSession>(`/parking/sessions/${id}`, {
          method: 'PATCH',
          body: JSON.stringify(data),
        }),
    },
    blacklist: {
      list: () => fetchJson<PlateBlacklistEntry[]>('/parking/blacklist'),
      create: (data: CreateBlacklistInput) =>
        fetchJson<PlateBlacklistEntry>('/parking/blacklist', {
          method: 'POST',
          body: JSON.stringify(data),
        }),
    },
  },

  maintenance: {
    stats: () => fetchJson<MaintenanceStats>('/maintenance/stats'),
    sla: {
      get: () => fetchJson<SlaConfig>('/maintenance/sla'),
      update: (data: UpdateSlaConfigInput) =>
        fetchJson<SlaConfig>('/maintenance/sla', {
          method: 'PATCH',
          body: JSON.stringify(data),
        }),
    },
    attachments: {
      list: (ticketId: string, includeContent = true) =>
        fetchJson<TicketAttachment[]>(
          `/maintenance/tickets/${ticketId}/attachments?includeContent=${includeContent}`
        ),
      create: (
        ticketId: string,
        data: { fileName: string; mimeType: string; contentBase64: string }
      ) =>
        fetchJson<TicketAttachment>(`/maintenance/tickets/${ticketId}/attachments`, {
          method: 'POST',
          body: JSON.stringify(data),
        }),
      delete: (attachmentId: string) =>
        fetch(`${API_BASE}/maintenance/attachments/${attachmentId}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${getAuthToken()}` },
        }).then((r) => {
          if (!r.ok) throw new ApiError('No se pudo eliminar', r.status)
        }),
    },
    tickets: {
      list: (opts?: { status?: string; category?: string; vendorId?: string }) => {
        const q = new URLSearchParams()
        if (opts?.status) q.set('status', opts.status)
        if (opts?.category) q.set('category', opts.category)
        if (opts?.vendorId) q.set('vendorId', opts.vendorId)
        const qs = q.toString()
        return fetchJson<MaintenanceTicket[]>(`/maintenance/tickets${qs ? `?${qs}` : ''}`)
      },
      get: (id: string) => fetchJson<MaintenanceTicket>(`/maintenance/tickets/${id}`),
      events: (id: string) => fetchJson<TicketEvent[]>(`/maintenance/tickets/${id}/events`),
      create: (data: TicketFormData) =>
        fetchJson<MaintenanceTicket>('/maintenance/tickets', {
          method: 'POST',
          body: JSON.stringify(data),
        }),
      update: (id: string, data: Record<string, unknown>) =>
        fetchJson<MaintenanceTicket>(`/maintenance/tickets/${id}`, {
          method: 'PATCH',
          body: JSON.stringify(data),
        }),
      addComment: (id: string, message: string) =>
        fetchJson<TicketEvent>(`/maintenance/tickets/${id}/comments`, {
          method: 'POST',
          body: JSON.stringify({ message }),
        }),
    },
  },

  reports: {
    buildingSummary: () => fetchJson<BuildingReportPayload>('/reports/building-summary'),
  },

  complaints: {
    stats: () => fetchJson<ComplaintStats>('/complaints/stats'),
    list: (opts?: { status?: string; kind?: string }) => {
      const q = new URLSearchParams()
      if (opts?.status) q.set('status', opts.status)
      if (opts?.kind) q.set('kind', opts.kind)
      const qs = q.toString()
      return fetchJson<Complaint[]>(`/complaints${qs ? `?${qs}` : ''}`)
    },
    get: (id: string) => fetchJson<Complaint>(`/complaints/${id}`),
    create: (data: ComplaintFormData) =>
      fetchJson<Complaint>('/complaints', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: Record<string, unknown>) =>
      fetchJson<Complaint>(`/complaints/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    events: (id: string) => fetchJson<TicketEvent[]>(`/complaints/${id}/events`),
    addComment: (id: string, message: string) =>
      fetchJson<TicketEvent>(`/complaints/${id}/comments`, {
        method: 'POST',
        body: JSON.stringify({ message }),
      }),
    attachments: {
      list: (ticketId: string, includeContent = true) =>
        fetchJson<TicketAttachment[]>(
          `/complaints/${ticketId}/attachments?includeContent=${includeContent}`
        ),
      create: (
        ticketId: string,
        data: { fileName: string; mimeType: string; contentBase64: string }
      ) =>
        fetchJson<TicketAttachment>(`/complaints/${ticketId}/attachments`, {
          method: 'POST',
          body: JSON.stringify(data),
        }),
      delete: (attachmentId: string) =>
        fetch(`${API_BASE}/complaints/attachments/${attachmentId}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${getAuthToken()}` },
        }).then((r) => {
          if (!r.ok) throw new ApiError('No se pudo eliminar', r.status)
        }),
    },
  },

  vendors: {
    stats: () => fetchJson<VendorStats>('/vendors/stats'),
    list: (opts?: { category?: string; all?: boolean }) => {
      const q = new URLSearchParams()
      if (opts?.category) q.set('category', opts.category)
      if (opts?.all) q.set('all', 'true')
      const qs = q.toString()
      return fetchJson<Vendor[]>(`/vendors${qs ? `?${qs}` : ''}`)
    },
    get: (id: string) => fetchJson<Vendor>(`/vendors/${id}`),
    create: (data: VendorFormData) =>
      fetchJson<Vendor>('/vendors', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: Partial<VendorFormData>) =>
      fetchJson<Vendor>(`/vendors/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    delete: (id: string) =>
      fetch(`${API_BASE}/vendors/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${getAuthToken()}` },
      }).then((r) => {
        if (!r.ok) throw new ApiError('No se pudo eliminar', r.status)
      }),
  },

  utilities: {
    dashboard: (days?: number) =>
      fetchJson<UtilitiesDashboard>(`/utilities/dashboard${days ? `?days=${days}` : ''}`),
    meters: {
      list: () => fetchJson<UtilityMeter[]>('/utilities/meters'),
      create: (data: CreateMeterFormData) =>
        fetchJson<UtilityMeter>('/utilities/meters', {
          method: 'POST',
          body: JSON.stringify(data),
        }),
      readings: (meterId: string, limit?: number) =>
        fetchJson<UtilityReading[]>(
          `/utilities/meters/${meterId}/readings${limit ? `?limit=${limit}` : ''}`
        ),
      addReading: (meterId: string, data: AddReadingFormData) =>
        fetchJson<UtilityReading>(`/utilities/meters/${meterId}/readings`, {
          method: 'POST',
          body: JSON.stringify(data),
        }),
    },
    alerts: {
      list: () => fetchJson<UtilityAlert[]>('/utilities/alerts'),
      acknowledge: (id: string, status?: 'acknowledged' | 'resolved') =>
        fetchJson<UtilityAlert>(`/utilities/alerts/${id}`, {
          method: 'PATCH',
          body: JSON.stringify({ status }),
        }),
    },
  },

  units: {
    list: () => fetchJson<Unit[]>('/units'),
    create: (data: { number: string; floor?: number | null }) =>
      fetchJson<Unit>('/units', { method: 'POST', body: JSON.stringify(data) }),
    delete: (id: string) =>
      fetch(`${API_BASE}/units/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${getAuthToken()}` },
      }).then((r) => {
        if (!r.ok) throw new ApiError('No se pudo eliminar unidad', r.status)
      }),
  },
}
