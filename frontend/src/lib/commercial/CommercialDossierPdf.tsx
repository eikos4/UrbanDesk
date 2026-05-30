import type { ReactNode } from 'react'
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer'
import {
  benefitCards,
  checklistItems,
  comparisonRows,
  implementationPhases,
  modulesTable,
  pricingPlans,
  problemSolutionRows,
  securityPoints,
} from '../../content/commercialDossier'

const C = {
  cobalt: '#1b1bff',
  deep: '#1E3A5F',
  soft: '#F5F7FA',
  muted: '#5a6d85',
  border: '#dce3ed',
  text: '#334155',
  white: '#ffffff',
}

const s = StyleSheet.create({
  page: {
    fontFamily: 'Inter',
    fontSize: 8.5,
    color: C.deep,
    paddingTop: 36,
    paddingBottom: 42,
    paddingHorizontal: 36,
    backgroundColor: C.white,
  },
  footer: {
    position: 'absolute',
    bottom: 18,
    left: 36,
    right: 36,
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: C.border,
    paddingTop: 5,
  },
  footerText: { fontSize: 7, color: C.muted },
  coverBand: {
    backgroundColor: C.cobalt,
    marginHorizontal: -36,
    marginTop: -36,
    paddingHorizontal: 36,
    paddingTop: 64,
    paddingBottom: 48,
    marginBottom: 28,
  },
  coverBrand: { fontSize: 10, fontWeight: 700, color: C.white, letterSpacing: 2 },
  coverTitle: { fontSize: 24, fontWeight: 700, color: C.white, marginTop: 12 },
  coverSub: { fontSize: 10, color: 'rgba(255,255,255,0.9)', marginTop: 6 },
  coverTag: {
    marginTop: 18,
    alignSelf: 'center',
    paddingVertical: 5,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
    color: C.white,
    fontSize: 8,
    fontWeight: 600,
  },
  coverMeta: { fontSize: 8, color: C.muted, marginTop: 36, textAlign: 'center' },
  sectionBlock: { marginBottom: 14 },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    paddingBottom: 4,
    borderBottomWidth: 2,
    borderBottomColor: C.cobalt,
  },
  sectionNum: {
    backgroundColor: 'rgba(27,27,255,0.1)',
    color: C.cobalt,
    fontWeight: 700,
    fontSize: 9,
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 5,
    marginRight: 6,
  },
  sectionTitle: { fontSize: 11, fontWeight: 700, color: C.deep },
  p: { fontSize: 8, lineHeight: 1.45, color: C.text, marginBottom: 5 },
  valueBox: {
    backgroundColor: C.soft,
    borderLeftWidth: 3,
    borderLeftColor: C.cobalt,
    padding: 8,
    marginTop: 6,
    borderRadius: 3,
  },
  valueTitle: { fontSize: 8.5, fontWeight: 700, color: C.cobalt, marginBottom: 3 },
  row: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: C.border, paddingVertical: 4 },
  rowHead: { flexDirection: 'row', backgroundColor: C.soft, paddingVertical: 4, paddingHorizontal: 3 },
  cell: { flex: 1, fontSize: 7.5, color: C.text, paddingHorizontal: 3 },
  cellBold: { fontWeight: 600, color: C.deep },
  cellWide: { flex: 1.35 },
  card: { borderWidth: 1, borderColor: C.border, borderRadius: 5, padding: 7, flex: 1 },
  cardTitle: { fontSize: 8, fontWeight: 700, color: C.cobalt, marginBottom: 4 },
  bullet: { fontSize: 7, color: C.text, marginBottom: 2, lineHeight: 1.35 },
  grid2: { flexDirection: 'row' },
  grid2row: { flexDirection: 'row', marginBottom: 6 },
  grid3: { flexDirection: 'row' },
  pricing: {
    flex: 1,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 6,
    padding: 7,
    backgroundColor: C.soft,
    marginHorizontal: 3,
  },
  pricingFeatured: { borderWidth: 2, borderColor: C.cobalt, backgroundColor: C.white },
  pricingName: { fontSize: 8.5, fontWeight: 700, textAlign: 'center', marginBottom: 2 },
  pricingPrice: { fontSize: 9.5, fontWeight: 700, color: C.cobalt, textAlign: 'center' },
  pricingNote: { fontSize: 6.5, color: C.muted, textAlign: 'center', marginBottom: 5 },
  alert: {
    backgroundColor: '#fef2f2',
    borderLeftWidth: 3,
    borderLeftColor: '#ef4444',
    padding: 7,
    marginTop: 6,
  },
  cta: { backgroundColor: C.deep, padding: 12, borderRadius: 8, marginTop: 8 },
  ctaTitle: { fontSize: 10, fontWeight: 700, color: C.white, textAlign: 'center', marginBottom: 4 },
  ctaText: { fontSize: 7.5, color: '#94a3b8', textAlign: 'center', marginBottom: 6 },
  checklist: { width: '100%' },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 4,
    paddingVertical: 5,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 4,
    backgroundColor: C.soft,
    width: '100%',
  },
  checkBox: { width: 9, height: 9, borderWidth: 1, borderColor: '#cbd5e1', marginRight: 8, marginTop: 1 },
  checkText: { flex: 1, fontSize: 7.5, color: C.text, lineHeight: 1.4 },
})

function Footer() {
  return (
    <View style={s.footer} fixed>
      <Text style={s.footerText}>URBANDESK · Dossier comercial</Text>
      <Text style={s.footerText} render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`} />
    </View>
  )
}

function Head({ num, title }: { num: string; title: string }) {
  return (
    <View style={s.sectionHead}>
      <Text style={s.sectionNum}>{num}</Text>
      <Text style={s.sectionTitle}>{title}</Text>
    </View>
  )
}

function Section({ children }: { children: ReactNode }) {
  return <View style={s.sectionBlock}>{children}</View>
}

function BulletItem({ text }: { text: string }) {
  return <Text style={s.bullet}>• {text}</Text>
}

function ProblemTable() {
  return (
    <>
      <View style={s.rowHead}>
        <Text style={[s.cell, s.cellBold, s.cellWide]}>Desafío habitual</Text>
        <Text style={[s.cell, s.cellBold]}>Con URBANDESK</Text>
      </View>
      {problemSolutionRows.map((row) => (
        <View key={row.challenge} style={s.row}>
          <Text style={[s.cell, s.cellWide]}>{row.challenge}</Text>
          <Text style={[s.cell, s.cellBold]}>{row.solution}</Text>
        </View>
      ))}
    </>
  )
}

function BenefitsGrid() {
  return (
    <>
      <View style={s.grid2row}>
        <View style={[s.card, { marginRight: 5 }]}>
          <Text style={s.cardTitle}>{benefitCards[0].title}</Text>
          {benefitCards[0].items.map((i) => (
            <BulletItem key={i} text={i} />
          ))}
        </View>
        <View style={s.card}>
          <Text style={s.cardTitle}>{benefitCards[1].title}</Text>
          {benefitCards[1].items.map((i) => (
            <BulletItem key={i} text={i} />
          ))}
        </View>
      </View>
      <View style={s.grid2row}>
        <View style={[s.card, { marginRight: 5 }]}>
          <Text style={s.cardTitle}>{benefitCards[2].title}</Text>
          {benefitCards[2].items.map((i) => (
            <BulletItem key={i} text={i} />
          ))}
        </View>
        <View style={s.card}>
          <Text style={s.cardTitle}>{benefitCards[3].title}</Text>
          {benefitCards[3].items.map((i) => (
            <BulletItem key={i} text={i} />
          ))}
        </View>
      </View>
    </>
  )
}

function ModulesTable() {
  return (
    <>
      <View style={s.rowHead}>
        <Text style={[s.cell, s.cellBold, { flex: 0.65 }]}>Módulo</Text>
        <Text style={[s.cell, s.cellBold, s.cellWide]}>Descripción</Text>
      </View>
      {modulesTable.map((m) => (
        <View key={m.name} style={s.row}>
          <Text style={[s.cell, s.cellBold, { flex: 0.65 }]}>{m.name}</Text>
          <Text style={[s.cell, s.cellWide]}>{m.desc}</Text>
        </View>
      ))}
    </>
  )
}

function PricingRow() {
  return (
    <View style={s.grid3}>
      {pricingPlans.map((plan) => (
        <View key={plan.name} style={[s.pricing, plan.recommended ? s.pricingFeatured : {}]}>
          <Text style={s.pricingName}>{plan.name}</Text>
          <Text style={s.pricingPrice}>
            {plan.price}
            {'period' in plan && plan.period ? ` ${plan.period}` : ''}
          </Text>
          <Text style={s.pricingNote}>{plan.note}</Text>
          {plan.items.slice(0, 5).map((item) => (
            <Text key={item} style={[s.bullet, { fontSize: 6.5 }]}>
              • {item}
            </Text>
          ))}
        </View>
      ))}
    </View>
  )
}

function ImplementationTable() {
  return (
    <>
      <View style={s.rowHead}>
        <Text style={[s.cell, s.cellBold, { flex: 0.75 }]}>Fase</Text>
        <Text style={[s.cell, s.cellBold, s.cellWide]}>Actividades</Text>
        <Text style={[s.cell, s.cellBold, { flex: 0.45 }]}>Plazo</Text>
      </View>
      {implementationPhases.map((row) => (
        <View key={row.phase} style={s.row}>
          <Text style={[s.cell, s.cellBold, { flex: 0.75 }]}>{row.phase}</Text>
          <Text style={[s.cell, s.cellWide]}>{row.activities}</Text>
          <Text style={[s.cell, { flex: 0.45 }]}>{row.time}</Text>
        </View>
      ))}
    </>
  )
}

function ComparisonTable() {
  return (
    <>
      <View style={s.rowHead}>
        <Text style={[s.cell, s.cellBold, { flex: 0.7 }]}>Criterio</Text>
        <Text style={[s.cell, s.cellBold]}>Tradicional</Text>
        <Text style={[s.cell, s.cellBold]}>URBANDESK</Text>
      </View>
      {comparisonRows.map((row) => (
        <View key={row.criterion} style={s.row}>
          <Text style={[s.cell, s.cellBold, { flex: 0.7 }]}>{row.criterion}</Text>
          <Text style={s.cell}>{row.traditional}</Text>
          <Text style={[s.cell, s.cellBold]}>{row.URBANDESK}</Text>
        </View>
      ))}
    </>
  )
}

function ChecklistList() {
  return (
    <View style={s.checklist}>
      {checklistItems.map((item, index) => (
        <View key={item} style={s.checkRow}>
          <View style={s.checkBox} />
          <Text style={s.checkText}>
            {index + 1}. {item}
          </Text>
        </View>
      ))}
    </View>
  )
}

export function CommercialDossierPdfDocument({ generatedAt }: { generatedAt: string }) {
  return (
    <Document
      title="URBANDESK — Dossier comercial"
      author="URBANDESK"
      subject="Documentación para edificios y comunidades"
    >
      {/* 1 — Portada */}
      <Page size="A4" style={s.page}>
        <View style={s.coverBand}>
          <Text style={s.coverBrand}>URBANDESK</Text> 
          <Text style={s.coverTitle}>Documento comercial</Text>
          <Text style={s.coverSub}>Para edificios, comités y administradoras</Text>
          <Text style={s.coverTag}>Comunidades inteligentes · Gestión del futuro</Text>
        </View>
        <Text style={s.coverMeta}>Generado el {generatedAt}</Text>
        <Text style={[s.p, { marginTop: 16, textAlign: 'center' }]}>
          Administración · Recepción · Seguridad · Comunidad · IoT
        </Text>
        <Footer />
      </Page>

      {/* 2 — Resumen + Problemática */}
      <Page size="A4" style={s.page}>
        <Section>
          <Head num="1" title="Resumen ejecutivo" />
          <Text style={s.p}>
          URBANDESK es un ecosistema digital diseñado para COMUNIDADES INTELIGENTES: una plataforma web de
          alto rendimiento que centraliza la administración del edificio, la operación operativa de conserjería, la
          seguridad, la comunicación efectiva con residentes, el comercio vecinal y la automatización (IoT), todo operado
          desde un mismo panel de control.
          </Text>
          <View style={s.valueBox}>
            <Text style={s.valueTitle}>Propuesta de valor</Text>
            <Text style={[s.p, { marginBottom: 0 }]}>
              De planillas y WhatsApp a trazabilidad auditable y autoservicio para residentes.
            </Text>
          </View>
        </Section>

        <Section>
          <Head num="2" title="Problemática vs. solución" />
          <ProblemTable />
        </Section>
        <Footer />
      </Page>

      {/* 3 — Beneficios + Módulos (inicio) — si módulos no cabe, solo beneficios + módulos en pág 3 y 4 */}
      <Page size="A4" style={s.page}>
        <Section>
          <Head num="3" title="Beneficios por perfil" />
          <BenefitsGrid />
        </Section>

        <Section>
          <Head num="4" title="Catálogo de módulos" />
          <Text style={[s.p, { marginBottom: 4 }]}>
            Active solo los módulos que su comunidad contrata.
          </Text>
          <ModulesTable />
        </Section>
        <Footer />
      </Page>

      {/* 4 — Planes */}
      <Page size="A4" style={s.page}>
        <Section>
          <Head num="5" title="Planes y precios sugeridos" />
          <Text style={[s.p, { fontSize: 7, color: C.muted, marginBottom: 6 }]}>
            Plan Smart: 22 UF anuales (referencial). Enterprise e IoT sujetos a propuesta formal.
          </Text>
          <PricingRow />
        </Section>
        <Footer />
      </Page>

      {/* 5 — Seguridad + Implementación */}
      <Page size="A4" style={s.page}>
        <Section>
          <Head num="6" title="Seguridad y privacidad" />
          {securityPoints.map((point) => (
            <BulletItem key={point} text={point} />
          ))}
          <View style={s.alert}>
            <Text style={{ fontSize: 8, fontWeight: 700, color: '#b91c1c', marginBottom: 2 }}>
              Ley 19.628 (Chile)
            </Text>
            <Text style={{ fontSize: 7.5, color: C.text }}>
              Encargo de tratamiento, política visible y derechos ARCO.
            </Text>
          </View>
        </Section>

        <Section>
          <Head num="7" title="Implementación y onboarding" />
          <Text style={[s.p, { marginBottom: 4 }]}>Valor operativo en menos de dos semanas.</Text>
          <ImplementationTable />
        </Section>
        <Footer />
      </Page>

      {/* 6 — Comparativa + CTA */}
      <Page size="A4" style={s.page}>
        <Section>
          <Head num="8" title="Comparativa de gestión" />
          <ComparisonTable />
          <View style={s.cta}>
            <Text style={s.ctaTitle}>Gestión del futuro</Text>
            <Text style={s.ctaText}>Demo 30–45 min · Smart/Enterprise · Piloto 30–60 días</Text>
            <Text style={{ fontSize: 7.5, color: '#e0e7ff', textAlign: 'center' }}>
              contacto@URBANDESK.cl · www.URBANDESK.cl · kodesk.cl
            </Text>
          </View>
        </Section>
        <Footer />
      </Page>

      {/* 7 — Checklist en lista vertical */}
      <Page size="A4" style={s.page}>
        <Head num="A" title="Anexo: checklist de diagnóstico" />
        <Text style={[s.p, { marginBottom: 8 }]}>
          Lista de verificación para la primera reunión comercial con el comité o la comunidad:
        </Text>
        <ChecklistList />
        <Text style={[s.p, { marginTop: 12, fontSize: 7, color: C.muted, textAlign: 'center' }]}>
          Documento confidencial — uso comercial del edificio.
        </Text>
        <Footer />
      </Page>
    </Document>
  )
}
