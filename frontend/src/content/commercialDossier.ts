export const dossierNav = [
  { id: 'ejecutivo', label: 'Resumen ejecutivo' },
  { id: 'solucion', label: 'La solución' },
  { id: 'beneficios', label: 'Beneficios' },
  { id: 'modulos', label: 'Módulos' },
  { id: 'planes', label: 'Planes' },
  { id: 'seguridad', label: 'Seguridad' },
  { id: 'implementacion', label: 'Implementación' },
  { id: 'comparativa', label: 'Comparativa' },
  { id: 'anexo', label: 'Anexo' },
] as const

export const problemSolutionRows = [
  {
    challenge: 'Gastos comunes gestionados en Excel, papeles impresos o correos informales.',
    solution: 'Periodos de cobro estructurados, cargos automatizados por unidad y seguimiento de pagos en línea.',
  },
  {
    challenge: 'Reservas de espacios realizadas por teléfono, correo o en un cuaderno físico.',
    solution: 'Calendario digital 24/7 de espacios comunes con validación de horarios y normativas automatizadas.',
  },
  {
    challenge: 'Visitas y entrega de paquetes sin registro formal, expuestos a vulnerabilidades.',
    solution:
      'Agenda de visitas y bitácora de seguridad auditable, respaldado por un módulo especializado de recepción.',
  },
  {
    challenge: 'Comunicación fragmentada y caótica (murales de corcho, múltiples grupos de chat).',
    solution: 'Avisos oficiales priorizados, encuestas vinculantes y chat vecinal oficial moderado del edificio.',
  },
  {
    challenge: 'Residentes frustrados por la falta de información y acceso al autoservicio.',
    solution:
      'Portal dedicado "Mi Hogar" para pagos, reservas, documentos y visitas desde cualquier dispositivo.',
  },
] as const

export const benefitCards = [
  {
    title: 'Administración y comité',
    items: [
      'Dashboard gerencial con KPIs en tiempo real: residentes, pagos, reservas y seguridad.',
      'Directorio de residentes y unidades centralizado con búsqueda avanzada.',
      'Gestión eficiente de gastos comunes: periodos, cargos y registro de pagos.',
      'Documentación institucional resguardada y accesible.',
      'Control de módulos activos y moderación del marketplace vecinal.',
    ],
  },
  {
    title: 'Conserjería y recepción',
    items: [
      'Vista operativa enfocada en control de acceso: visitas del día, ingresos y salidas.',
      'Acciones de seguridad con un clic: ingreso, salida o denegar visita.',
      'Gestión trazable de encargos con notificación automática al residente.',
      'Bitácora inmutable de eventos de seguridad en tiempo real.',
    ],
  },
  {
    title: 'Residentes',
    items: [
      'Espacio "Mi hogar": pagos pendientes, reservas activas y visitas.',
      'Autoservicio total sin depender de horarios del administrador.',
      'Registro anticipado de visitas y pases de acceso autorizados.',
      'Participación mediante marketplace, avisos y encuestas.',
    ],
  },
  {
    title: 'Grupos inmobiliarios',
    items: [
      'Panel multi-tenant: alta de comunidades, planes y configuración global.',
      'Visibilidad cruzada de carteras desde una cuenta maestra.',
      'Gestión centralizada de carteras con decenas o cientos de condominios desde un solo panel.',
    ],
  },
] as const

export const modulesTable = [
  { name: 'Residentes', desc: 'Directorio del edificio, unidades, métricas y cuentas de acceso.', roles: ['admin'] },
  {
    name: 'Administración',
    desc: 'Gastos comunes, reservas de áreas comunes, documentos y normativas.',
    roles: ['admin', 'residente'],
  },
  {
    name: 'Seguridad',
    desc: 'Control de visitas, pases de acceso digital y bitácora de eventos.',
    roles: ['admin', 'residente'],
  },
  {
    name: 'Recepción',
    desc: 'Desk de conserjería: visitas, paquetes y notificaciones.',
    roles: ['admin', 'recepcion'],
  },
  {
    name: 'Estacionamiento',
    desc: 'Plazas, sesiones vehiculares, control en portería e integración con visitas.',
    roles: ['admin', 'recepcion', 'residente'],
  },
  {
    name: 'Mantenimiento',
    desc: 'Tickets de fallas, SLA, proveedores y seguimiento operativo.',
    roles: ['admin', 'recepcion', 'residente'],
  },
  {
    name: 'Reclamos',
    desc: 'Reclamos, sugerencias y felicitaciones con número de caso y respuesta oficial.',
    roles: ['admin', 'recepcion', 'residente'],
  },
  {
    name: 'Marketplace',
    desc: 'Publicaciones vecinales, categorías y moderación.',
    roles: ['residente', 'admin'],
  },
  {
    name: 'Comunidad',
    desc: 'Avisos oficiales, encuestas y chat vecinal.',
    roles: ['residente', 'admin'],
  },
  {
    name: 'Automatización',
    desc: 'Dispositivos IoT y escenas (llegada, noche, áreas comunes).',
    roles: ['residente', 'admin'],
  },
  {
    name: 'Portal residente',
    desc: 'Interfaz "Mi hogar" unificando el ecosistema habitacional.',
    roles: ['residente'],
  },
] as const

export const pricingPlans = [
  {
    name: 'Residente',
    price: 'Gratis',
    note: 'Para el usuario final (financiado por la comunidad)',
    recommended: false,
    items: [
      'Hasta 50 unidades habilitadas',
      'Comunidad digital básica',
      'Marketplace vecinal',
      'Reserva simple de áreas comunes',
      'Avisos y encuestas',
      '0 dispositivos IoT',
    ],
  },
  {
    name: 'Edificio Smart',
    price: '22 UF',
    period: 'anuales',
    note: 'Ideal para condominios estándar',
    recommended: true,
    items: [
      'Hasta 120 unidades habilitadas',
      'Dashboard con métricas y KPIs',
      'Gestión de gastos comunes',
      'Seguridad avanzada y recepción',
      'Estacionamiento y mantenimiento',
      'Hasta 100 dispositivos IoT',
    ],
  },
  {
    name: 'Enterprise',
    price: 'A medida',
    note: 'Para carteras y grandes desarrollos',
    recommended: false,
    items: [
      'Multitorre / multicomunidad',
      'Límites personalizados (500+ unid.)',
      'API e integraciones IoT avanzadas',
      'Soporte prioritario 24/7',
      'Onboarding y despliegue dedicado',
      'Hardware y control de acceso físico',
    ],
  },
] as const

export const implementationPhases = [
  { phase: 'Diagnóstico inicial', activities: 'Unidades, módulos e integraciones (cámaras, hardware).', time: '1 reunión' },
  { phase: 'Alta en plataforma', activities: 'Tenant del edificio, plan comercial y administrador maestro.', time: '1 día' },
  { phase: 'Carga inicial', activities: 'Unidades, residentes, espacios comunes y reglamentos.', time: '3 a 5 días' },
  {
    phase: 'Capacitación',
    activities: 'Administrador (métricas, gastos) y conserjería (recepción y visitas).',
    time: '2 sesiones',
  },
  { phase: 'Lanzamiento', activities: 'Invitaciones a residentes y portal "Mi hogar".', time: 'Semana 2' },
  { phase: 'Go-live', activities: 'Acompañamiento operativo y estabilización.', time: 'Primeros 30 días' },
] as const

export const comparisonRows = [
  {
    criterion: 'Centralización operativa',
    traditional: 'Baja. Información dispersa en correos, cuadernos y planillas.',
    URBANDESK: 'Alta. Un dashboard único consolida seguridad, finanzas y comunidad.',
  },
  {
    criterion: 'Experiencia del residente',
    traditional: 'Pasiva y dependiente de la administración.',
    URBANDESK: 'Autoservicio 24/7 mediante portal dedicado (PC y móvil).',
  },
  {
    criterion: 'Control de visitas',
    traditional: 'Manual, propenso a errores e ilegibilidad.',
    URBANDESK: 'Digital, instantáneo y auditable con notificaciones.',
  },
  {
    criterion: 'Escalabilidad inmobiliaria',
    traditional: 'Cada edificio nuevo multiplica el trabajo manual.',
    URBANDESK: 'Nativa. Gestión multi-edificio para carteras enteras desde un solo panel.',
  },
  {
    criterion: 'Percepción de plusvalía',
    traditional: 'Modelos de administración informales.',
    URBANDESK: 'Edificio conectado que proyecta modernidad y control.',
  },
] as const

export const checklistItems = [
  'Cantidad exacta de unidades habitacionales, locales y torres en el condominio.',
  'Modelo de gestión: administración interna (comité) o administradora externa.',
  'Proceso vigente para gastos comunes y medios de recaudación.',
  'Inventario de espacios comunes sujetos a reserva (quincho, sala multiuso, estacionamiento visitas).',
  'Volumen diario estimado de control de accesos y visitas.',
  'Volumen diario estimado de recepción de paquetería y delivery.',
  'Turnos y horario de conserjería (24/7 vs. jornada restringida).',
  'Interés del comité en marketplace vecinal.',
  'Proyección Enterprise: automatización, IoT y domótica.',
  'Requisitos futuros de hardware (cámaras, torniquetes, biometría).',
  'Responsable del tratamiento de datos personales en el edificio.',
  'Política de privacidad visible en el portal residente.',
] as const

export const securityPoints = [
  'Acceso por perfil: administración, recepción y residentes, cada uno con su vista y permisos.',
  'Los datos de cada edificio permanecen separados; una comunidad no ve información de otra.',
  'Credenciales protegidas y buenas prácticas de seguridad en el acceso a la plataforma.',
  'Trazabilidad operativa: bitácora de visitas, accesos, encargos y notificaciones.',
] as const
