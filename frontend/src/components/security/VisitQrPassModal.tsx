import { Check, Copy, Link2, MessageCircle, QrCode, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { ModalPortal } from '../ui/ModalPortal'
import { buildVisitPassUrl } from '../../lib/visitPassUrl'
import type { VisitRequest } from '../../types/security'
import { visitStatusLabel } from '../../types/security'

type VisitQrPassModalProps = {
  open: boolean
  visit: VisitRequest | null
  onClose: () => void
}

function formatExpiry(iso: string | null): string {
  if (!iso) return 'Válido 24 h desde la hora de la visita'
  try {
    return `Válido hasta ${new Date(iso).toLocaleString('es-CL', {
      dateStyle: 'short',
      timeStyle: 'short',
    })}`
  } catch {
    return 'Enlace temporal'
  }
}

export function VisitQrPassModal({ open, visit, onClose }: VisitQrPassModalProps) {
  const [copied, setCopied] = useState<'link' | 'code' | null>(null)

  const passUrl = useMemo(
    () => (visit?.qrToken ? buildVisitPassUrl(visit.qrToken) : ''),
    [visit?.qrToken]
  )

  const shareText =
    visit && passUrl
      ? `Pase de visita — ${visit.visitorName}. Presenta este enlace en recepción: ${passUrl}`
      : ''

  const copyLink = async () => {
    if (!passUrl) return
    try {
      await navigator.clipboard.writeText(passUrl)
      setCopied('link')
      window.setTimeout(() => setCopied(null), 2500)
    } catch {
      /* ignore */
    }
  }

  const copyCode = async () => {
    if (!visit?.qrToken) return
    try {
      await navigator.clipboard.writeText(visit.qrToken)
      setCopied('code')
      window.setTimeout(() => setCopied(null), 2500)
    } catch {
      /* ignore */
    }
  }

  const shareWhatsApp = () => {
    if (!shareText) return
    window.open(`https://wa.me/?text=${encodeURIComponent(shareText)}`, '_blank', 'noopener,noreferrer')
  }

  return (
    <ModalPortal open={open && !!visit}>
      <div className="fixed inset-0 z-[210] flex flex-col justify-end sm:justify-center sm:p-4 sm:items-center" role="dialog" aria-modal="true">
        <div className="absolute inset-0 bg-black/55" onClick={onClose} aria-hidden />
        <div className="relative z-[1] w-full sm:max-w-md max-h-[92dvh] flex flex-col rounded-t-2xl sm:rounded-2xl bg-white dark:bg-[#363a42] shadow-2xl border border-domo-cobalt/15">
          <div className="flex items-center justify-between px-4 py-3 border-b shrink-0">
            <div className="flex items-center gap-2">
              <QrCode className="w-5 h-5 text-domo-cobalt" />
              <h2 className="text-lg font-bold">Compartir pase</h2>
            </div>
            <button type="button" onClick={onClose} className="p-2 rounded-lg hover:bg-domo-cobalt/10">
              <X className="w-5 h-5" />
            </button>
          </div>

          {visit && (
            <div className="p-4 space-y-4 overflow-y-auto overscroll-contain pb-[max(1rem,env(safe-area-inset-bottom))]">
              <p className="text-sm text-domo-deepblue/70">
                Envía el enlace temporal por WhatsApp o cópialo para tu visita.
              </p>

              <div className="rounded-xl bg-domo-softwhite dark:bg-white/5 border border-domo-deepblue/10 p-3 text-sm">
                <p className="font-bold">{visit.visitorName}</p>
                <p className="text-domo-deepblue/60">
                  {visitStatusLabel[visit.status]} ·{' '}
                  {new Date(visit.expectedAt).toLocaleString('es-CL', {
                    dateStyle: 'short',
                    timeStyle: 'short',
                  })}
                </p>
                {visit.unitNumber && <p className="text-domo-deepblue/60">Depto {visit.unitNumber}</p>}
                <p className="text-xs text-amber-700/90 pt-1">{formatExpiry(visit.qrExpiresAt)}</p>
              </div>

              {passUrl ? (
                <>
                  <label className="block">
                    <span className="text-xs font-bold uppercase">Enlace</span>
                    <textarea
                      readOnly
                      rows={2}
                      value={passUrl}
                      className="mt-1 w-full px-3 py-2 rounded-xl border text-xs"
                      onFocus={(e) => e.target.select()}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={copyLink}
                    className="w-full py-3 rounded-xl bg-domo-cobalt text-white font-semibold inline-flex justify-center gap-2"
                  >
                    {copied === 'link' ? <Check className="w-4 h-4" /> : <Link2 className="w-4 h-4" />}
                    {copied === 'link' ? 'Enlace copiado' : 'Copiar enlace'}
                  </button>
                  <button
                    type="button"
                    onClick={shareWhatsApp}
                    className="w-full py-3 rounded-xl bg-[#25D366] text-white font-semibold inline-flex justify-center gap-2"
                  >
                    <MessageCircle className="w-5 h-5" />
                    WhatsApp
                  </button>
                  <div className="flex justify-center pt-1">
                    <QRCodeSVG value={passUrl} size={150} level="M" includeMargin />
                  </div>
                  {visit.qrToken && (
                    <button
                      type="button"
                      onClick={copyCode}
                      className="w-full py-2.5 rounded-xl bg-domo-cobalt/10 text-domo-cobalt text-sm font-semibold inline-flex justify-center gap-2"
                    >
                      {copied === 'code' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      Copiar código
                    </button>
                  )}
                </>
              ) : (
                <p className="text-sm text-amber-800 bg-amber-50 p-3 rounded-xl">
                  Reinicia el backend para enlaces QR (migración sprint17).
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </ModalPortal>
  )
}
