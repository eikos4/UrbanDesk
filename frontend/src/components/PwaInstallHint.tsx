import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { usePwaInstall } from '../hooks/usePwaInstall'

export function PwaInstallHint() {
  const { user } = useAuth()
  const { canInstallNative, promptInstall, standalone } = usePwaInstall()
  const [dismissed, setDismissed] = useState(false)

  if (user?.role !== 'resident' || standalone || !canInstallNative || dismissed) return null

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-md rounded-2xl bg-domo-graphite text-white p-4 shadow-xl border border-white/10 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
      <p className="text-sm">Instala UrbanDesk en tu teléfono para acceso rápido como app.</p>
      <div className="flex gap-2 shrink-0">
        <button type="button" className="text-xs text-white/70 px-3 py-2" onClick={() => setDismissed(true)}>
          Ahora no
        </button>
        <button
          type="button"
          className="btn-primary text-sm py-2 px-4"
          onClick={async () => {
            await promptInstall()
            setDismissed(true)
          }}
        >
          Instalar
        </button>
      </div>
    </div>
  )
}
