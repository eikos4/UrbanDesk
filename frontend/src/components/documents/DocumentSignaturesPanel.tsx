import { Copy, Users, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import type { AdminBuildingDocument, DocumentSignature } from '../../types/documentSignatures'
import { signatureKindLabel } from '../../types/documentSignatures'

interface Props {
  document: AdminBuildingDocument
  open: boolean
  onClose: () => void
}

export function DocumentSignaturesPanel({ document, open, onClose }: Props) {
  const [signatures, setSignatures] = useState<DocumentSignature[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!open) return
    setLoading(true)
    api.administration.documents
      .signatures(document.id)
      .then(setSignatures)
      .catch(() => setSignatures([]))
      .finally(() => setLoading(false))
  }, [open, document.id])

  if (!open) return null

  const pending = document.residentsTotal - document.signaturesCount

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="glass-panel w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col p-6 relative">
        <button type="button" onClick={onClose} className="absolute top-4 right-4 p-1 rounded-lg hover:bg-domo-deepblue/10">
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 mb-2">
          <Users className="w-5 h-5 text-domo-cobalt" />
          <h2 className="text-lg font-semibold">Firmas registradas</h2>
        </div>
        <p className="text-sm font-medium text-domo-deepblue">{document.title}</p>
        <p className="text-xs text-secondary mt-1 mb-4">
          {document.signaturesCount} de {document.residentsTotal} residentes ·{' '}
          {pending > 0 ? `${pending} pendiente(s)` : 'Completo'}
          {document.signatureKind && ` · ${signatureKindLabel[document.signatureKind]}`}
        </p>

        <div className="flex-1 overflow-y-auto space-y-2">
          {loading && <p className="text-sm text-secondary text-center py-8">Cargando…</p>}
          {!loading && signatures.length === 0 && (
            <p className="text-sm text-secondary text-center py-8">Nadie ha firmado aún.</p>
          )}
          {signatures.map((s) => (
            <div key={s.id} className="p-3 rounded-lg border border-domo-deepblue/10 bg-domo-softwhite/50 dark:bg-white/5">
              <div className="flex justify-between gap-2 flex-wrap">
                <div>
                  <p className="font-semibold text-sm">{s.signerName}</p>
                  <p className="text-xs text-secondary">
                    {s.residentName}
                    {s.unitNumber ? ` · Depto ${s.unitNumber}` : ''}
                  </p>
                  <p className="text-xs text-secondary mt-1">
                    {new Date(s.signedAt).toLocaleString('es-CL')} · {signatureKindLabel[s.signatureKind]}
                  </p>
                </div>
                <button
                  type="button"
                  title="Copiar token"
                  onClick={() => navigator.clipboard.writeText(s.signatureToken)}
                  className="flex items-center gap-1 text-xs font-mono text-domo-cobalt hover:underline"
                >
                  <Copy className="w-3 h-3" />
                  {s.signatureToken}
                </button>
              </div>
              {s.signatureImage && (
                <img
                  src={s.signatureImage.startsWith('data:') ? s.signatureImage : `data:image/png;base64,${s.signatureImage}`}
                  alt="Firma"
                  className="mt-2 h-12 object-contain border rounded bg-white"
                />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
