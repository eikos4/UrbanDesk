import { ImagePlus, Paperclip, Trash2, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { api } from '../../lib/api'
import type { TicketAttachment } from '../../types/maintenance'

type AttachmentSource = 'maintenance' | 'complaints'

interface Props {
  ticketId: string
  attachments: TicketAttachment[]
  onChange: () => void
  canUpload?: boolean
  canDelete?: boolean
  source?: AttachmentSource
}

function toBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export function TicketAttachments({
  ticketId,
  attachments,
  onChange,
  canUpload = true,
  canDelete = true,
  source = 'maintenance',
}: Props) {
  const attachmentsApi =
    source === 'complaints' ? api.complaints.attachments : api.maintenance.attachments
  const inputRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [preview, setPreview] = useState<TicketAttachment | null>(null)

  const handleFiles = async (files: FileList | null) => {
    if (!files?.length) return
    setBusy(true)
    try {
      for (const file of Array.from(files)) {
        const contentBase64 = await toBase64(file)
        await attachmentsApi.create(ticketId, {
          fileName: file.name,
          mimeType: file.type || 'application/octet-stream',
          contentBase64,
        })
      }
      onChange()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error al subir')
    } finally {
      setBusy(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('¿Eliminar adjunto?')) return
    setBusy(true)
    try {
      await attachmentsApi.delete(id)
      onChange()
      if (preview?.id === id) setPreview(null)
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error')
    } finally {
      setBusy(false)
    }
  }

  const thumbSrc = (a: TicketAttachment) =>
    a.contentBase64
      ? a.contentBase64.startsWith('data:')
        ? a.contentBase64
        : `data:${a.mimeType};base64,${a.contentBase64}`
      : null

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-medium flex items-center gap-1">
          <Paperclip className="w-4 h-4" />
          Fotos y archivos ({attachments.length})
        </h4>
        {canUpload && (
          <>
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,application/pdf"
              multiple
              className="hidden"
              onChange={(e) => handleFiles(e.target.files)}
            />
            <button
              type="button"
              disabled={busy}
              onClick={() => inputRef.current?.click()}
              className="text-xs flex items-center gap-1 px-2 py-1 rounded-lg bg-domo-cobalt/10 text-domo-cobalt"
            >
              <ImagePlus className="w-3.5 h-3.5" />
              Agregar
            </button>
          </>
        )}
      </div>

      {attachments.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {attachments.map((a) => {
            const src = thumbSrc(a)
            const isImage = a.mimeType.startsWith('image/')
            return (
              <div key={a.id} className="relative group rounded-lg border overflow-hidden bg-domo-deepblue/5">
                {isImage && src ? (
                  <button type="button" onClick={() => setPreview(a)} className="block w-full aspect-square">
                    <img src={src} alt={a.fileName} className="w-full h-full object-cover" />
                  </button>
                ) : (
                  <a
                    href={src ?? '#'}
                    target="_blank"
                    rel="noreferrer"
                    className="flex flex-col items-center justify-center aspect-square p-2 text-xs text-center"
                  >
                    <Paperclip className="w-6 h-6 mb-1 opacity-50" />
                    {a.fileName}
                  </a>
                )}
                {canDelete && (
                  <button
                    type="button"
                    onClick={() => handleDelete(a.id)}
                    className="absolute top-1 right-1 p-1 rounded bg-black/50 text-white opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            )
          })}
        </div>
      )}

      {preview && thumbSrc(preview) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <button
            type="button"
            className="absolute top-4 right-4 text-white"
            onClick={() => setPreview(null)}
          >
            <X className="w-8 h-8" />
          </button>
          <img
            src={thumbSrc(preview)!}
            alt={preview.fileName}
            className="max-w-full max-h-[90vh] rounded-lg"
          />
        </div>
      )}
    </div>
  )
}
