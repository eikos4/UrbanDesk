import { FileCheck, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { SignaturePad } from './SignaturePad'
import type { ResidentBuildingDocument } from '../../types/documentSignatures'
import { signatureKindLabel } from '../../types/documentSignatures'

interface Props {
  document: ResidentBuildingDocument
  open: boolean
  onClose: () => void
  onSigned: () => void
  onSubmit: (data: {
    signerName: string
    acknowledgmentAccepted?: boolean
    signatureImage?: string | null
  }) => Promise<void>
}

export function DocumentSignModal({ document, open, onClose, onSigned, onSubmit }: Props) {
  const { user } = useAuth()
  const [signerName, setSignerName] = useState(user?.name ?? '')
  const [accepted, setAccepted] = useState(false)
  const [signatureImage, setSignatureImage] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (open) {
      setSignerName(user?.name ?? '')
      setAccepted(false)
      setSignatureImage(null)
    }
  }, [open, user?.name])

  if (!open) return null

  const needsSignature = document.signatureKind === 'signature'
  const needsAck = document.signatureKind === 'acknowledgment' || needsSignature

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!signerName.trim()) return
    if (needsAck && !accepted) {
      alert('Debe confirmar que ha leído y acepta el documento')
      return
    }
    if (needsSignature && !signatureImage) {
      alert('Debe firmar en el recuadro')
      return
    }
    setBusy(true)
    try {
      await onSubmit({
        signerName: signerName.trim(),
        acknowledgmentAccepted: accepted,
        signatureImage: needsSignature ? signatureImage : null,
      })
      onSigned()
      onClose()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'No se pudo registrar la firma')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="glass-panel w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 relative">
        <button type="button" onClick={onClose} className="absolute top-4 right-4 p-1 rounded-lg hover:bg-domo-deepblue/10">
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 mb-4">
          <FileCheck className="w-5 h-5 text-domo-cobalt" />
          <h2 className="text-lg font-semibold">Firmar documento</h2>
        </div>

        <p className="font-bold text-domo-deepblue dark:text-domo-softwhite">{document.title}</p>
        <p className="text-xs text-domo-cobalt mt-1">
          {document.signatureKind ? signatureKindLabel[document.signatureKind] : 'Documento'}
        </p>

        {document.description && (
          <p className="text-sm text-secondary mt-3">{document.description}</p>
        )}

        {document.bodyText && (
          <div className="mt-3 p-3 rounded-lg bg-domo-softwhite dark:bg-white/5 border border-domo-deepblue/10 max-h-32 overflow-y-auto text-sm leading-relaxed">
            {document.bodyText}
          </div>
        )}

        {document.url && document.url !== '#' && (
          <a
            href={document.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block mt-2 text-sm font-semibold text-domo-cobalt hover:underline"
          >
            Abrir documento adjunto →
          </a>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Nombre completo del firmante</label>
            <input
              className="w-full rounded-lg border px-3 py-2 text-sm"
              value={signerName}
              onChange={(e) => setSignerName(e.target.value)}
              required
            />
          </div>

          {needsSignature && <SignaturePad onChange={setSignatureImage} />}

          <label className="flex items-start gap-3 p-3 rounded-lg border border-domo-cobalt/30 bg-domo-cobalt/5 cursor-pointer">
            <input
              type="checkbox"
              className="mt-1"
              checked={accepted}
              onChange={(e) => setAccepted(e.target.checked)}
            />
            <span className="text-sm">
              Declaro haber leído y comprendido el documento, y acepto su contenido. Entiendo que quedará
              registrado un comprobante con mi nombre, fecha y token de verificación.
            </span>
          </label>

          <div className="flex gap-2 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2 rounded-lg border">
              Cancelar
            </button>
            <button
              type="submit"
              disabled={busy}
              className="flex-1 py-2 rounded-lg bg-domo-cobalt text-white font-semibold disabled:opacity-60"
            >
              {busy ? 'Registrando…' : 'Confirmar y firmar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
