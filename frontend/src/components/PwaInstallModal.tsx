import { Download, Monitor, Smartphone, X } from 'lucide-react'
import { useState } from 'react'
import { ModalPortal } from './ui/ModalPortal'
import type { PwaInstallPlatform } from '../hooks/usePwaInstall'
import { usePwaInstall } from '../hooks/usePwaInstall'

type PwaInstallModalProps = {
  open: boolean
  onClose: () => void
}

function PlatformSteps({ platform }: { platform: PwaInstallPlatform }) {
  if (platform === 'ios') {
    return (
      <ol className="text-sm text-domo-deepblue/80 space-y-2 list-decimal list-inside">
        <li>
          Toca el botón <strong>Compartir</strong> en Safari (cuadrado con flecha).
        </li>
        <li>
          Elige <strong>Añadir a pantalla de inicio</strong>.
        </li>
        <li>
          Confirma con <strong>Añadir</strong>. Abre UrbanDesk desde el icono.
        </li>
      </ol>
    )
  }
  if (platform === 'android') {
    return (
      <ol className="text-sm text-domo-deepblue/80 space-y-2 list-decimal list-inside">
        <li>Si aparece el botón abajo, tócalo para instalar al instante.</li>
        <li>
          Si no, abre el menú <strong>⋮</strong> de Chrome → <strong>Instalar aplicación</strong> o{' '}
          <strong>Añadir a inicio</strong>.
        </li>
      </ol>
    )
  }
  if (platform === 'windows') {
    return (
      <ol className="text-sm text-domo-deepblue/80 space-y-2 list-decimal list-inside">
        <li>
          Usa el botón <strong>Instalar ahora</strong> si está disponible (Edge o Chrome).
        </li>
        <li>
          O en la barra de direcciones: icono <strong>Instalar</strong> ⊕ o menú → <strong>Aplicaciones</strong> →{' '}
          <strong>Instalar UrbanDesk</strong>.
        </li>
        <li>La app quedará en el menú Inicio de Windows.</li>
      </ol>
    )
  }
  return (
    <p className="text-sm text-domo-deepblue/80">
      En Chrome o Edge, busca <strong>Instalar aplicación</strong> en el menú del navegador. En iPhone, usa Safari y
      «Añadir a pantalla de inicio».
    </p>
  )
}

export function PwaInstallModal({ open, onClose }: PwaInstallModalProps) {
  const { platform, standalone, canInstallNative, promptInstall } = usePwaInstall()
  const [installing, setInstalling] = useState(false)
  const [message, setMessage] = useState('')

  const handleNativeInstall = async () => {
    setInstalling(true)
    setMessage('')
    try {
      const outcome = await promptInstall()
      if (outcome === 'accepted') {
        setMessage('¡Listo! Abre UrbanDesk desde tu pantalla de inicio o menú Inicio.')
        window.setTimeout(onClose, 2000)
      } else if (outcome === 'unavailable') {
        setMessage('Usa los pasos de abajo; tu navegador aún no ofrece instalación automática.')
      }
    } finally {
      setInstalling(false)
    }
  }

  if (standalone) return null

  return (
    <ModalPortal open={open}>
      <div
        className="fixed inset-0 z-[220] flex items-end sm:items-center justify-center p-0 sm:p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="pwa-install-title"
      >
        <div className="absolute inset-0 bg-black/55" onClick={onClose} aria-hidden />
        <div className="relative z-[1] w-full sm:max-w-md max-h-[90dvh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-white shadow-2xl border border-domo-cobalt/15">
          <div className="flex items-start justify-between gap-3 p-5 border-b border-domo-deepblue/10">
            <div className="flex gap-3">
              <div className="w-11 h-11 rounded-xl bg-domo-cobalt/10 flex items-center justify-center shrink-0">
                {platform === 'windows' ? (
                  <Monitor className="w-6 h-6 text-domo-cobalt" />
                ) : (
                  <Smartphone className="w-6 h-6 text-domo-cobalt" />
                )}
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-domo-cobalt">URBANDESK</p>
                <h2 id="pwa-install-title" className="text-lg font-bold text-domo-deepblue mt-0.5">
                  Instalar aplicación
                </h2>
                <p className="text-sm text-domo-deepblue/60 mt-1">
                  {platform === 'windows'
                    ? 'Acceso rápido desde Windows, como app nativa.'
                    : 'Android o iPhone: icono en inicio, sin zoom, como app.'}
                </p>
              </div>
            </div>
            <button type="button" onClick={onClose} className="p-2 rounded-lg hover:bg-domo-cobalt/10" aria-label="Cerrar">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-5 space-y-4">
            {canInstallNative && (
              <button
                type="button"
                disabled={installing}
                onClick={handleNativeInstall}
                className="w-full btn-primary py-3.5 text-base justify-center gap-2"
              >
                <Download className="w-5 h-5" />
                {installing ? 'Preparando…' : 'Instalar ahora'}
              </button>
            )}

            {message && <p className="text-sm text-emerald-700 bg-emerald-50 px-3 py-2 rounded-xl">{message}</p>}

            <div className="rounded-xl bg-domo-softwhite border border-domo-deepblue/10 p-4">
              <p className="text-xs font-bold uppercase text-domo-deepblue/50 mb-2">
                {platform === 'ios'
                  ? 'iPhone / iPad'
                  : platform === 'android'
                    ? 'Android'
                    : platform === 'windows'
                      ? 'Windows'
                      : 'Tu dispositivo'}
              </p>
              <PlatformSteps platform={platform} />
            </div>

            <button type="button" onClick={onClose} className="w-full py-2.5 text-sm font-semibold text-domo-deepblue/60">
              Continuar en el navegador
            </button>
          </div>
        </div>
      </div>
    </ModalPortal>
  )
}
