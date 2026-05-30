import type { ReactNode } from 'react'
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer'
import type { BuildingReportPayload } from '../../types/buildingReport'
import { formatCLP, formatReportDate, formatShortDate, labelParcelStatus, labelTicketStatus, labelVisitStatus } from './format'

const C = {
  cobalt: '#1b1bff',
  deepblue: '#1E3A5F',
  softwhite: '#F5F7FA',
  muted: '#5a6d85',
  border: '#dce3ed',
  white: '#ffffff',
  amber: '#b45309',
  emerald: '#047857',
}

const s = StyleSheet.create({
  page: {
    fontFamily: 'Inter',
    fontSize: 9,
    color: C.deepblue,
    paddingTop: 44,
    paddingBottom: 52,
    paddingHorizontal: 40,
    backgroundColor: C.white,
  },
  footer: {
    position: 'absolute',
    bottom: 24,
    left: 40,
    right: 40,
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: C.border,
    paddingTop: 8,
  },
  footerText: { fontSize: 7, color: C.muted },
  coverBand: {
    backgroundColor: C.cobalt,
    marginHorizontal: -40,
    marginTop: -44,
    paddingHorizontal: 40,
    paddingTop: 48,
    paddingBottom: 36,
    marginBottom: 28,
  },
  brand: { fontSize: 11, fontWeight: 700, color: C.white, letterSpacing: 1.2 },
  coverTitle: { fontSize: 22, fontWeight: 700, color: C.white, marginTop: 12 },
  coverSub: { fontSize: 10, color: 'rgba(255,255,255,0.85)', marginTop: 6 },
  coverMeta: { fontSize: 8, color: 'rgba(255,255,255,0.7)', marginTop: 20 },
  sectionTitle: {
    fontSize: 11,
    fontWeight: 700,
    color: C.deepblue,
    marginBottom: 10,
    marginTop: 4,
    paddingBottom: 4,
    borderBottomWidth: 2,
    borderBottomColor: C.cobalt,
  },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  kpi: {
    width: '23%',
    backgroundColor: C.softwhite,
    borderRadius: 6,
    padding: 10,
    borderWidth: 1,
    borderColor: C.border,
  },
  kpiValue: { fontSize: 16, fontWeight: 700, color: C.cobalt },
  kpiLabel: { fontSize: 7, color: C.muted, marginTop: 3, textTransform: 'uppercase' },
  row: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: C.border,
    paddingVertical: 6,
    alignItems: 'center',
  },
  rowHeader: {
    flexDirection: 'row',
    backgroundColor: C.softwhite,
    paddingVertical: 5,
    paddingHorizontal: 4,
    borderRadius: 4,
    marginBottom: 2,
  },
  cell: { flex: 1, fontSize: 8 },
  cellMono: { fontFamily: 'JetBrainsMono', fontSize: 7, color: C.cobalt },
  cellBold: { fontWeight: 600 },
  colWide: { flex: 2 },
  badge: {
    fontSize: 7,
    paddingVertical: 2,
    paddingHorizontal: 5,
    borderRadius: 4,
    backgroundColor: '#e8ecff',
    color: C.cobalt,
    alignSelf: 'flex-start',
  },
  moduleChip: {
    fontSize: 7,
    backgroundColor: C.softwhite,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 4,
    paddingVertical: 3,
    paddingHorizontal: 6,
    marginRight: 4,
    marginBottom: 4,
  },
  twoCol: { flexDirection: 'row' },
  colHalf: { flex: 1, marginRight: 12 },
  colHalfLast: { flex: 1 },
  moduleRow: {
    flexDirection: 'row',
    marginBottom: 18,
    alignItems: 'stretch',
  },
  modulePanel: {
    flex: 1,
    marginRight: 10,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 8,
    padding: 12,
    backgroundColor: C.softwhite,
  },
  modulePanelLast: {
    flex: 1,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 8,
    padding: 12,
    backgroundColor: C.softwhite,
  },
  panelSectionTitle: {
    fontSize: 10,
    fontWeight: 700,
    color: C.deepblue,
    marginBottom: 10,
    paddingBottom: 6,
    borderBottomWidth: 2,
    borderBottomColor: C.cobalt,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 7,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
    backgroundColor: C.white,
  },
  statRowLast: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 7,
    paddingHorizontal: 4,
    backgroundColor: C.white,
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 4,
  },
  statLabel: { fontSize: 8, color: C.muted, flex: 1, paddingRight: 8 },
  statValue: { fontSize: 11, fontWeight: 700, color: C.cobalt, textAlign: 'right', maxWidth: '45%' },
  note: { fontSize: 7, color: C.muted, marginTop: 8, lineHeight: 1.4 },
  alertBox: {
    backgroundColor: '#fff7ed',
    borderWidth: 1,
    borderColor: '#fed7aa',
    borderRadius: 6,
    padding: 10,
    marginBottom: 12,
  },
  alertText: { fontSize: 8, color: C.amber },
})

function PageFooter({ buildingName }: { buildingName: string }) {
  return (
    <View style={s.footer} fixed>
      <Text style={s.footerText}>URBANDESK · Informe operativo · {buildingName}</Text>
      <Text style={s.footerText} render={({ pageNumber, totalPages }) => `Página ${pageNumber} de ${totalPages}`} />
    </View>
  )
}

function Kpi({ label, value }: { label: string; value: string | number }) {
  return (
    <View style={s.kpi}>
      <Text style={s.kpiValue}>{value}</Text>
      <Text style={s.kpiLabel}>{label}</Text>
    </View>
  )
}

function StatRow({
  label,
  value,
  last = false,
}: {
  label: string
  value: string | number
  last?: boolean
}) {
  return (
    <View style={last ? s.statRowLast : s.statRow}>
      <Text style={s.statLabel}>{label}</Text>
      <Text style={s.statValue}>{value}</Text>
    </View>
  )
}

function ModulePanel({
  title,
  children,
  isLast = false,
}: {
  title: string
  children: ReactNode
  isLast?: boolean
}) {
  return (
    <View style={isLast ? s.modulePanelLast : s.modulePanel}>
      <Text style={s.panelSectionTitle}>{title}</Text>
      <View>{children}</View>
    </View>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View wrap={false}>
      <Text style={s.sectionTitle}>{title}</Text>
      {children}
    </View>
  )
}

function TableHeader({ cols }: { cols: string[] }) {
  return (
    <View style={s.rowHeader}>
      {cols.map((c, i) => (
        <Text key={c} style={[s.cell, s.cellBold, i === 0 ? s.colWide : {}]}>
          {c}
        </Text>
      ))}
    </View>
  )
}

export function BuildingReportDocument({ data }: { data: BuildingReportPayload }) {
  const { building, reception, residents, security } = data
  const fileDate = formatReportDate(data.generatedAt).replace(/,/g, '')

  return (
    <Document
      title={`URBANDESK — Informe ${building.name}`}
      author="URBANDESK"
      subject="Informe operativo del edificio"
    >
      {/* Portada + resumen */}
      <Page size="A4" style={s.page}>
        <View style={s.coverBand}>
          <Text style={s.brand}>URBANDESK</Text>
          <Text style={s.coverTitle}>Informe operativo del edificio</Text>
          <Text style={s.coverSub}>{building.name}</Text>
          <Text style={s.coverSub}>
            {building.address}
            {building.city ? `, ${building.city}` : ''}
          </Text>
          <Text style={s.coverMeta}>
            Generado el {fileDate} · Por {data.generatedBy} · {building.unitsCount} unidades
          </Text>
        </View>

        <Section title="Resumen ejecutivo">
          <View style={s.kpiGrid}>
            <Kpi label="Residentes activos" value={residents.active} />
            <Kpi label="Unidades" value={residents.unitsTotal} />
            <Kpi label="Visitas hoy" value={reception.visitsToday} />
            <Kpi label="En edificio" value={reception.visitsCheckedIn} />
            <Kpi label="Encargos pend." value={reception.parcelsPending + reception.parcelsNotified} />
            <Kpi label="Visitas esperadas" value={security.visitsExpected} />
            {data.maintenance && (
              <>
                <Kpi label="Tickets abiertos" value={data.maintenance.open} />
                <Kpi label="SLA vencidos" value={data.maintenance.slaOverdue} />
              </>
            )}
            {data.complaints && <Kpi label="Reclamos activos" value={data.complaints.open + data.complaints.inProgress} />}
            {data.parking && (
              <>
                <Kpi label="Vehículos dentro" value={data.parking.vehiclesInside} />
                <Kpi label="Sesiones hoy" value={data.parking.sessionsToday} />
              </>
            )}
          </View>
          {(data.maintenance?.slaOverdue ?? 0) > 0 && (
            <View style={s.alertBox}>
              <Text style={s.alertText}>
                Atención: {data.maintenance!.slaOverdue} ticket(s) de mantenimiento con plazo SLA vencido.
              </Text>
            </View>
          )}
        </Section>

        <Section title="Módulos activos">
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {data.modules.map((m) => (
              <Text key={m.id} style={s.moduleChip}>
                {m.name}
              </Text>
            ))}
          </View>
          <Text style={s.note}>
            Documento confidencial para administración del edificio. Los datos reflejan el estado al momento de la
            generación en la plataforma URBANDESK.
          </Text>
        </Section>
        <PageFooter buildingName={building.name} />
      </Page>

      {/* Recepción y seguridad */}
      <Page size="A4" style={s.page}>
        <Section title="Recepción y conserjería">
          <View style={s.kpiGrid}>
            <Kpi label="Visitas registradas hoy" value={reception.visitsToday} />
            <Kpi label="Encargos recibidos hoy" value={reception.parcelsToday} />
            <Kpi label="Pendientes retiro" value={reception.parcelsPending} />
            <Kpi label="Residentes notificados" value={reception.parcelsNotified} />
          </View>
        </Section>

        <Section title="Agenda de visitas">
          {data.visits.length === 0 ? (
            <Text style={s.note}>Sin visitas programadas o activas.</Text>
          ) : (
            <>
              <TableHeader cols={['Visitante', 'Unidad', 'Anfitrión', 'Estado', 'Horario']} />
              {data.visits.map((v, i) => (
                <View key={i} style={s.row}>
                  <Text style={[s.cell, s.colWide]}>{v.visitorName}</Text>
                  <Text style={s.cell}>{v.unitNumber ?? '—'}</Text>
                  <Text style={s.cell}>{v.hostName ?? '—'}</Text>
                  <Text style={s.cell}>{labelVisitStatus(v.status)}</Text>
                  <Text style={s.cell}>{formatShortDate(v.expectedAt)}</Text>
                </View>
              ))}
            </>
          )}
        </Section>

        <Section title="Encargos en conserjería">
          {data.parcels.length === 0 ? (
            <Text style={s.note}>Sin encargos activos.</Text>
          ) : (
            <>
              <TableHeader cols={['Transportista', 'Descripción', 'Residente', 'Estado']} />
              {data.parcels.map((p, i) => (
                <View key={i} style={s.row}>
                  <Text style={[s.cell, s.cellBold]}>{p.carrier}</Text>
                  <Text style={[s.cell, s.colWide]}>{p.description}</Text>
                  <Text style={s.cell}>
                    {p.residentName}
                    {p.unitNumber ? ` · ${p.unitNumber}` : ''}
                  </Text>
                  <Text style={s.cell}>{labelParcelStatus(p.status)}</Text>
                </View>
              ))}
            </>
          )}
        </Section>
        <PageFooter buildingName={building.name} />
      </Page>

      {/* Mantenimiento y reclamos */}
      <Page size="A4" style={s.page}>
        {data.maintenance && (
          <Section title="Mantenimiento">
            <View style={s.kpiGrid}>
              <Kpi label="Abiertos" value={data.maintenance.open} />
              <Kpi label="En curso" value={data.maintenance.inProgress} />
              <Kpi label="Espera proveedor" value={data.maintenance.waitingVendor} />
              <Kpi label="Resueltos (mes)" value={data.maintenance.resolvedThisMonth} />
              <Kpi label="Urgentes" value={data.maintenance.urgentOpen} />
              <Kpi label="Alerta SLA" value={data.maintenance.slaWarning} />
            </View>
            {data.maintenanceOpen.length > 0 && (
              <>
                <Text style={[s.note, { marginBottom: 6 }]}>Tickets abiertos destacados</Text>
                <TableHeader cols={['Código', 'Asunto', 'Prioridad', 'Estado']} />
                {data.maintenanceOpen.map((t) => (
                  <View key={t.id} style={s.row}>
                    <Text style={[s.cell, s.cellMono]}>{t.code}</Text>
                    <Text style={[s.cell, s.colWide]}>{t.title}</Text>
                    <Text style={s.cell}>{t.priority ?? '—'}</Text>
                    <Text style={s.cell}>{labelTicketStatus(t.status)}</Text>
                  </View>
                ))}
              </>
            )}
          </Section>
        )}

        {data.complaints && (
          <Section title="Reclamos y sugerencias">
            <View style={s.kpiGrid}>
              <Kpi label="Total" value={data.complaints.total} />
              <Kpi label="Recibidos" value={data.complaints.open} />
              <Kpi label="En revisión" value={data.complaints.inProgress} />
              <Kpi label="Resueltos" value={data.complaints.resolved} />
              <Kpi label="Sugerencias" value={data.complaints.suggestions} />
            </View>
            {data.complaintsOpen.length > 0 && (
              <>
                <TableHeader cols={['Código', 'Asunto', 'Tipo', 'Estado']} />
                {data.complaintsOpen.map((t) => (
                  <View key={t.id} style={s.row}>
                    <Text style={[s.cell, s.cellMono]}>{t.code}</Text>
                    <Text style={[s.cell, s.colWide]}>{t.title}</Text>
                    <Text style={s.cell}>{t.kind ?? 'reclamo'}</Text>
                    <Text style={s.cell}>{labelTicketStatus(t.status)}</Text>
                  </View>
                ))}
              </>
            )}
          </Section>
        )}

        {data.vendors && (
          <Section title="Proveedores">
            <View style={s.kpiGrid}>
              <Kpi label="Registrados" value={data.vendors.total} />
              <Kpi label="Activos" value={data.vendors.active} />
            </View>
          </Section>
        )}
        <PageFooter buildingName={building.name} />
      </Page>

      {/* Estacionamiento, administración, comunidad */}
      <Page size="A4" style={s.page}>
        {(data.parking || data.administration) && (
          <View style={s.moduleRow}>
            {data.parking && (
              <ModulePanel title="Estacionamiento" isLast={!data.administration}>
                <StatRow label="Vehículos dentro" value={data.parking.vehiclesInside} />
                <StatRow
                  label="Plazas visita disponibles"
                  value={`${data.parking.visitorSpotsFree} / ${data.parking.visitorSpotsTotal}`}
                />
                <StatRow label="Sesiones registradas hoy" value={data.parking.sessionsToday} />
                <StatRow
                  label="Sesiones con tiempo excedido"
                  value={data.parking.overdueSessions ?? 0}
                  last
                />
                {(data.parking.overdueSessions ?? 0) > 0 && (
                  <View style={[s.alertBox, { marginTop: 10 }]}>
                    <Text style={s.alertText}>
                      Hay {data.parking.overdueSessions} vehículo(s) con estacionamiento vencido.
                    </Text>
                  </View>
                )}
              </ModulePanel>
            )}

            {data.administration && (
              <ModulePanel title="Administración" isLast>
                <StatRow label="Cobros pendientes" value={data.administration.pendingCharges} />
                <StatRow label="Cobros pagados" value={data.administration.paidCharges} />
                <StatRow label="Monto total facturado" value={formatCLP(data.administration.totalChargesAmount)} />
                <StatRow label="Reservas pendientes" value={data.administration.pendingReservations} />
                <StatRow label="Documentos publicados" value={data.administration.documentsCount} last />
              </ModulePanel>
            )}
          </View>
        )}

        {(data.community || data.marketplace) && (
          <View style={s.moduleRow}>
            {data.community && (
              <ModulePanel title="Comunidad digital" isLast={!data.marketplace}>
                <StatRow label="Avisos publicados" value={data.community.announcements} />
                <StatRow label="Encuestas activas" value={data.community.activePolls} />
                <StatRow label="Avisos fijados" value={data.community.pinnedCount ?? 0} />
                <StatRow label="Mensajes hoy" value={data.community.messagesToday} last />
              </ModulePanel>
            )}

            {data.marketplace && (
              <ModulePanel title="Marketplace vecinal" isLast>
                <StatRow label="Publicaciones activas" value={data.marketplace.activeListings} />
                <StatRow label="Artículos vendidos" value={data.marketplace.soldCount} />
                <StatRow label="Valor total en venta" value={formatCLP(data.marketplace.totalValue)} last />
              </ModulePanel>
            )}
          </View>
        )}

        {data.automation && (
          <Section title="Automatización e IoT">
            <View style={s.kpiGrid}>
              <Kpi label="Dispositivos" value={data.automation.totalDevices} />
              <Kpi label="En línea" value={data.automation.onlineDevices} />
              <Kpi label="Encendidos" value={data.automation.devicesOn} />
              <Kpi label="Escenas" value={data.automation.scenesCount} />
            </View>
          </Section>
        )}

        <Section title="Bitácora reciente">
          {data.recentActivity.length === 0 ? (
            <Text style={s.note}>Sin actividad registrada.</Text>
          ) : (
            data.recentActivity.map((a, i) => (
              <View key={i} style={s.row}>
                <Text style={[s.cell, s.colWide]}>{a.message}</Text>
                <Text style={s.cell}>{a.actorName}</Text>
                <Text style={s.cell}>{formatShortDate(a.createdAt)}</Text>
              </View>
            ))
          )}
        </Section>
        <PageFooter buildingName={building.name} />
      </Page>
    </Document>
  )
}
