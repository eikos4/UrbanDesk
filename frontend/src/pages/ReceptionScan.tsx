import { useSearchParams } from 'react-router-dom'
import { ReceptionVisitScan } from '../components/security/ReceptionVisitScan'

/** Atajo para recepción: abrir enlace del QR del residente */
export function ReceptionScanPage() {
  const [params] = useSearchParams()
  const token = params.get('token') ?? undefined

  return (
    <div className="max-w-3xl mx-auto py-8 px-4 space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-domo-cobalt">Recepción</p>
        <h1 className="text-2xl font-bold text-domo-deepblue mt-1">Validar pase de visita</h1>
      </div>
      <ReceptionVisitScan initialToken={token} />
    </div>
  )
}
