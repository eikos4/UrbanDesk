import { CheckCircle2, ExternalLink, FileCheck, FileText, PenLine } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { DocumentSignModal } from '../../components/documents/DocumentSignModal'
import { api } from '../../lib/api'
import type { ResidentBuildingDocument } from '../../types/documentSignatures'
import { signatureKindLabel } from '../../types/documentSignatures'

const categoryLabel: Record<string, string> = {
  reglamento: 'Reglamento',
  acta: 'Acta',
  financiero: 'Financiero',
  general: 'General',
  otro: 'Otro',
}

export function ResidentDocuments() {
  const [documents, setDocuments] = useState<ResidentBuildingDocument[]>([])
  const [signDoc, setSignDoc] = useState<ResidentBuildingDocument | null>(null)

  const load = useCallback(() => {
    api.resident.documents.list().then(setDocuments).catch(() => setDocuments([]))
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const pending = documents.filter((d) => d.requiresSignature && !d.mySignature)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-domo-cobalt">Mi edificio</p>
          <h2 className="text-xl font-bold text-domo-deepblue dark:text-domo-softwhite flex items-center gap-2">
            <FileText className="w-6 h-6 text-domo-cobalt" />
            Documentos del edificio
          </h2>
          <p className="text-sm text-secondary mt-1">
            Reglamentos, actas y documentos con acuse de lectura o firma digital
          </p>
        </div>
        <Link to="/app" className="text-sm font-semibold text-domo-cobalt hover:underline">
          ← Volver a Mi hogar
        </Link>
      </div>

      {pending.length > 0 && (
        <div className="glass-panel p-4 border-amber-500/30 bg-amber-500/5">
          <p className="text-sm font-semibold text-amber-800 dark:text-amber-200">
            Tienes {pending.length} documento(s) pendiente(s) de firma o acuse de lectura.
          </p>
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-4">
        {documents.length === 0 ? (
          <p className="text-sm text-secondary col-span-full text-center py-12 glass-panel">
            No hay documentos publicados aún.
          </p>
        ) : (
          documents.map((doc) => {
            const signed = !!doc.mySignature
            const pendingSign = doc.requiresSignature && !signed

            return (
              <div
                key={doc.id}
                className={`glass-panel p-5 flex flex-col ${pendingSign ? 'border-amber-500/40' : signed ? 'border-emerald-500/30' : ''}`}
              >
                <div className="flex justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase text-domo-cobalt">
                    {categoryLabel[doc.category] ?? doc.category}
                  </span>
                  {doc.requiresSignature && (
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                        signed ? 'bg-emerald-500/15 text-emerald-700' : 'bg-amber-500/15 text-amber-700'
                      }`}
                    >
                      {signed ? 'Firmado' : 'Pendiente'}
                    </span>
                  )}
                </div>

                <p className="font-bold text-domo-deepblue dark:text-domo-softwhite mt-2 flex-1">{doc.title}</p>

                {doc.description && <p className="text-xs text-secondary mt-1">{doc.description}</p>}

                {doc.requiresSignature && doc.signatureKind && (
                  <p className="text-xs text-domo-cobalt mt-2 flex items-center gap-1">
                    {doc.signatureKind === 'signature' ? (
                      <PenLine className="w-3.5 h-3.5" />
                    ) : (
                      <FileCheck className="w-3.5 h-3.5" />
                    )}
                    {signatureKindLabel[doc.signatureKind]}
                  </p>
                )}

                <p className="text-xs text-secondary mt-2">
                  Publicado {new Date(doc.createdAt).toLocaleDateString('es-CL')}
                </p>

                {signed && doc.mySignature && (
                  <div className="mt-3 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs space-y-1">
                    <p className="font-semibold text-emerald-800 dark:text-emerald-200 flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" />
                      Registrado a nombre de {doc.mySignature.signerName}
                    </p>
                    <p className="text-secondary">
                      {new Date(doc.mySignature.signedAt).toLocaleString('es-CL')}
                    </p>
                    <p className="font-mono text-domo-cobalt break-all">Token: {doc.mySignature.signatureToken}</p>
                  </div>
                )}

                <div className="mt-4 flex flex-wrap gap-2">
                  {doc.url && doc.url !== '#' && (
                    <a
                      href={doc.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-sm font-semibold text-domo-cobalt hover:underline"
                    >
                      Abrir <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                  {pendingSign && (
                    <button
                      type="button"
                      onClick={() => setSignDoc(doc)}
                      className="ml-auto px-4 py-2 rounded-lg bg-domo-cobalt text-white text-sm font-semibold"
                    >
                      Firmar / Aceptar
                    </button>
                  )}
                </div>
              </div>
            )
          })
        )}
      </div>

      {signDoc && (
        <DocumentSignModal
          document={signDoc}
          open={!!signDoc}
          onClose={() => setSignDoc(null)}
          onSigned={load}
          onSubmit={async (data) => {
            await api.resident.documents.sign(signDoc.id, data)
          }}
        />
      )}
    </div>
  )
}
