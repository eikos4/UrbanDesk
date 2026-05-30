import type { ReactNode } from 'react'
import {
  benefitCards,
  checklistItems,
  comparisonRows,
  dossierNav,
  implementationPhases,
  modulesTable,
  pricingPlans,
  problemSolutionRows,
  securityPoints,
} from '../../content/commercialDossier'

function RoleBadges({ roles }: { roles: readonly string[] }) {
  return (
    <>
      {roles.map((r) => (
        <span
          key={r}
          className={`commercial-report__badge commercial-report__badge--${r === 'admin' ? 'admin' : r === 'recepcion' ? 'recepcion' : 'residente'}`}
        >
          {r === 'admin' ? 'Admin' : r === 'recepcion' ? 'Recepción' : 'Residente'}
        </span>
      ))}
    </>
  )
}

function Section({ id, num, title, children }: { id: string; num: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="commercial-report__section">
      <h2>
        <span className="commercial-report__num">{num}</span>
        {title}
      </h2>
      {children}
    </section>
  )
}

export function CommercialDossierReport() {
  const printedAt = new Date().toLocaleString('es-CL', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

  return (
    <article className="commercial-report" id="dossier-print-root">
      <nav className="commercial-report__nav no-print" aria-label="Índice del dossier">
        {dossierNav.map((item) => (
          <a key={item.id} href={`#${item.id}`}>
            {item.label}
          </a>
        ))}
      </nav>

      <div className="commercial-report__body">
        <div className="commercial-report__print-meta">
          <span>URBANDESK · Dossier comercial</span>
          <span>Generado: {printedAt}</span>
        </div>

        <header className="commercial-report__hero">
          <h1>URBANDESK</h1>
          <p className="subtitle">Documentación comercial para edificios y comunidades</p>
          <div className="tagline">Comunidades inteligentes. Gestión del futuro.</div>
        </header>

        <Section id="ejecutivo" num="1" title="Resumen ejecutivo">
          <p className="commercial-report__p">
            URBANDESK es un ecosistema digital diseñado para <strong>comunidades inteligentes</strong>: una plataforma web
            de alto rendimiento que centraliza la administración del edificio, la operación de conserjería, la seguridad,
            la comunicación con residentes, el comercio vecinal y la automatización (IoT), todo desde un mismo panel de
            control.
          </p>
          <p className="commercial-report__p">
            No se trata únicamente de un software de gastos comunes; URBANDESK conecta administración, residentes,
            conserjería y tecnología en una experiencia unificada, modular y escalable. Cada edificio opera en su
            espacio aislado y seguro, mientras la operadora puede gestionar múltiples comunidades desde un panel global.
          </p>
          <div className="commercial-report__value">
            <strong>Nuestra propuesta de valor</strong>
            <p style={{ margin: 0 }}>
              Transformamos el caos de planillas aisladas y grupos de WhatsApp dispersos en una experiencia digital
              integrada. Más control operativo, trazabilidad auditable y un servicio superior al residente desde un solo
              lugar.
            </p>
          </div>
        </Section>

        <Section id="solucion" num="2" title="Problemática actual vs. solución URBANDESK">
          <div className="commercial-report__table-wrap">
            <table className="commercial-report__table">
              <thead>
                <tr>
                  <th style={{ width: '50%' }}>El desafío (situación habitual)</th>
                  <th style={{ width: '50%' }}>La solución (con URBANDESK)</th>
                </tr>
              </thead>
              <tbody>
                {problemSolutionRows.map((row) => (
                  <tr key={row.challenge}>
                    <td>{row.challenge}</td>
                    <td>
                      <strong>{row.solution}</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>

        <Section id="beneficios" num="3" title="Beneficios por perfil">
          <p className="commercial-report__p">
            La plataforma está diseñada para generar impacto positivo en todos los actores del ecosistema residencial.
          </p>
          <div className="commercial-report__grid-2">
            {benefitCards.map((card) => (
              <div key={card.title} className="commercial-report__card">
                <h4>{card.title}</h4>
                <ul>
                  {card.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Section>

        <Section id="modulos" num="4" title="Catálogo de módulos funcionales">
          <p className="commercial-report__p">
            URBANDESK es modular: cada comunidad activa únicamente las capacidades que necesita, con una interfaz clara
            y adaptada a su realidad.
          </p>
          <div className="commercial-report__table-wrap">
            <table className="commercial-report__table">
              <thead>
                <tr>
                  <th>Módulo</th>
                  <th>Descripción funcional</th>
                  <th>Roles principales</th>
                </tr>
              </thead>
              <tbody>
                {modulesTable.map((m) => (
                  <tr key={m.name}>
                    <td>
                      <strong>{m.name}</strong>
                    </td>
                    <td>{m.desc}</td>
                    <td>
                      <RoleBadges roles={m.roles} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>

        <Section id="planes" num="5" title="Planes y precios sugeridos">
          <p className="commercial-report__p" style={{ fontSize: '0.85rem', color: 'var(--cr-muted)' }}>
            <em>
              Valores referenciales. Plan Smart en UF anuales. Enterprise e integraciones IoT/hardware sujetos a
              propuesta formal.
            </em>
          </p>
          <div className="commercial-report__grid-3">
            {pricingPlans.map((plan) => (
              <div
                key={plan.name}
                className={`commercial-report__pricing ${plan.recommended ? 'commercial-report__pricing--featured' : ''}`}
              >
                {plan.recommended && <span className="commercial-report__pricing-badge">Recomendado</span>}
                <h3>{plan.name}</h3>
                <div className="price">
                  {plan.price}
                  {'period' in plan && plan.period ? (
                    <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--cr-muted)' }}> {plan.period}</span>
                  ) : null}
                </div>
                <div className="note">{plan.note}</div>
                <ul>
                  {plan.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Section>

        <Section id="seguridad" num="6" title="Seguridad y privacidad">
          <p className="commercial-report__p">
            La protección de la información corporativa y personal es el pilar fundamental del ecosistema URBANDESK.
          </p>
          <ul className="commercial-report__p">
            {securityPoints.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
          <div className="commercial-report__alert">
            <h4>Cumplimiento normativo (Chile)</h4>
            <p style={{ margin: 0, fontSize: '0.9rem' }}>
              En cumplimiento con la <strong>Ley 19.628</strong>, se recomienda un anexo de encargo de tratamiento entre
              administración (responsable) y plataforma (encargado). Mecanismos para política de privacidad visible y
              derechos ARCO.
            </p>
          </div>
        </Section>

        <Section id="implementacion" num="7" title="Fases de implementación y onboarding">
          <p className="commercial-report__p">
            El proceso de adopción está diseñado para generar valor funcional en un plazo inferior a dos semanas.
          </p>
          <div className="commercial-report__table-wrap">
            <table className="commercial-report__table">
              <thead>
                <tr>
                  <th>Fase</th>
                  <th>Actividades principales</th>
                  <th>Plazo</th>
                </tr>
              </thead>
              <tbody>
                {implementationPhases.map((row) => (
                  <tr key={row.phase}>
                    <td>
                      <strong>{row.phase}</strong>
                    </td>
                    <td>{row.activities}</td>
                    <td>{row.time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>

        <Section id="comparativa" num="8" title="Comparativa de gestión">
          <div className="commercial-report__table-wrap">
            <table className="commercial-report__table">
              <thead>
                <tr>
                  <th>Criterio</th>
                  <th>Gestión tradicional</th>
                  <th>Ecosistema URBANDESK</th>
                </tr>
              </thead>
              <tbody>
                {comparisonRows.map((row) => (
                  <tr key={row.criterion}>
                    <td>
                      <strong>{row.criterion}</strong>
                    </td>
                    <td>{row.traditional}</td>
                    <td>
                      <strong>{row.URBANDESK}</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="commercial-report__cta">
            <h2>
              <span className="commercial-report__num" style={{ background: 'rgba(255,255,255,0.15)', color: '#fff' }}>
                →
              </span>
              Dé el paso hacia la gestión del futuro
            </h2>
            <p>
              URBANDESK centraliza administración, conserjería, seguridad y el entorno de sus residentes en una plataforma
              profesional, modular y preparada para IoT.
            </p>
            <div className="commercial-report__cta-box">
              <strong style={{ color: '#e0e7ff' }}>Próximos pasos recomendados</strong>
              <ol style={{ margin: '0.5rem 0 1rem', paddingLeft: '1.25rem', color: '#cbd5e1' }}>
                <li>Agendar demostración en vivo (30–45 min) del panel de administración.</li>
                <li>Definir alcance de módulos y modalidad (Smart o Enterprise).</li>
                <li>Acordar piloto (30–60 días) para administradoras con cartera.</li>
              </ol>
              <div style={{ borderTop: '1px solid rgba(255,255,255,0.15)', paddingTop: '0.75rem' }}>
                <strong style={{ color: '#e0e7ff' }}>Contacto:</strong> contacto@URBANDESK.cl
              </div>
              <div style={{ marginTop: '0.35rem' }}>
                <strong style={{ color: '#e0e7ff' }}>Plataforma:</strong> www.URBANDESK.cl
              </div>
              <div style={{ marginTop: '0.35rem' }}>
                <strong style={{ color: '#e0e7ff' }}>Desarrollo:</strong> kodesk.cl · Leucode.IA
              </div>
            </div>
          </div>
        </Section>

        <Section id="anexo" num="A" title="Anexo: checklist de diagnóstico inicial">
          <p className="commercial-report__p">
            Utilice esta lista durante la primera reunión comercial con el comité o la comunidad:
          </p>
          <ul className="commercial-report__checklist">
            {checklistItems.map((item) => (
              <li key={item}>
                <span className="commercial-report__check" aria-hidden />
                {item}
              </li>
            ))}
          </ul>
        </Section>
      </div>
    </article>
  )
}
