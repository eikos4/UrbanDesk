import { randomBytes } from 'crypto'
import { pool } from '../config/db.js'
import type { AuthScope } from '../types/security.js'
import type {
  AdminBuildingDocument,
  DocumentSignature,
  DocumentSignatureKind,
  ResidentBuildingDocument,
  SignDocumentInput,
} from '../types/documentSignatures.js'
import type { CreateDocumentInput } from '../types/administration.js'

function nextId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}`
}

function generateSignatureToken(): string {
  const d = new Date()
  const yy = String(d.getFullYear()).slice(-2)
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  const rand = randomBytes(4).toString('hex').toUpperCase()
  return `DSK-${yy}${mm}${dd}-${rand}`
}

const docSelect = `
  d.id, d.title, d.category, COALESCE(d.url, '') AS url,
  COALESCE(d.description, '') AS description,
  COALESCE(d.body_text, '') AS "bodyText",
  d.requires_signature AS "requiresSignature",
  d.signature_kind::text AS "signatureKind",
  d.created_at::text AS "createdAt"
`

async function countActiveResidents(buildingId: string): Promise<number> {
  const { rows } = await pool.query<{ count: string }>(
    `SELECT COUNT(*)::text AS count FROM users
     WHERE building_id = $1 AND role = 'resident' AND active = true`,
    [buildingId]
  )
  return Number(rows[0]?.count ?? 0)
}

export async function listDocumentsForAdmin(buildingId: string): Promise<AdminBuildingDocument[]> {
  const residentsTotal = await countActiveResidents(buildingId)
  const { rows } = await pool.query(
    `SELECT ${docSelect},
            (SELECT COUNT(*)::int FROM document_signatures s WHERE s.document_id = d.id) AS "signaturesCount"
     FROM building_documents d
     WHERE d.building_id = $1
     ORDER BY d.created_at DESC`,
    [buildingId]
  )
  return rows.map((r) => ({
    ...r,
    signatureKind: r.signatureKind as DocumentSignatureKind | null,
    residentsTotal,
  }))
}

export async function listDocumentsForResident(scope: AuthScope): Promise<ResidentBuildingDocument[]> {
  const { rows } = await pool.query(
    `SELECT ${docSelect},
            s.id AS "sigId", s.signer_name AS "signerName", s.signature_token AS "signatureToken",
            s.signature_kind::text AS "sigKind", s.signature_image AS "signatureImage",
            s.signed_at::text AS "signedAt"
     FROM building_documents d
     LEFT JOIN document_signatures s
       ON s.document_id = d.id AND s.resident_id = $2
     WHERE d.building_id = $1
     ORDER BY
       CASE WHEN d.requires_signature AND s.id IS NULL THEN 0 ELSE 1 END,
       d.created_at DESC`,
    [scope.buildingId, scope.userId]
  )

  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    category: r.category,
    url: r.url,
    description: r.description,
    bodyText: r.bodyText,
    requiresSignature: r.requiresSignature,
    signatureKind: r.signatureKind as DocumentSignatureKind | null,
    createdAt: r.createdAt,
    mySignature: r.sigId
      ? {
          id: r.sigId,
          documentId: r.id,
          residentId: scope.userId,
          residentName: scope.name,
          unitNumber: null,
          signerName: r.signerName,
          signatureToken: r.signatureToken,
          signatureKind: r.sigKind as DocumentSignatureKind,
          signatureImage: r.signatureImage,
          signedAt: r.signedAt,
        }
      : null,
  }))
}

export async function listDocumentSignatures(
  buildingId: string,
  documentId: string
): Promise<DocumentSignature[]> {
  const { rows } = await pool.query(
    `SELECT s.id, s.document_id AS "documentId", s.resident_id::text AS "residentId",
            u.name AS "residentName", un.number AS "unitNumber",
            s.signer_name AS "signerName", s.signature_token AS "signatureToken",
            s.signature_kind::text AS "signatureKind", s.signature_image AS "signatureImage",
            s.signed_at::text AS "signedAt"
     FROM document_signatures s
     JOIN users u ON u.id = s.resident_id
     LEFT JOIN units un ON un.id = s.unit_id
     WHERE s.building_id = $1 AND s.document_id = $2
     ORDER BY s.signed_at DESC`,
    [buildingId, documentId]
  )
  return rows.map((r) => ({
    ...r,
    signatureKind: r.signatureKind as DocumentSignatureKind,
  }))
}

export async function getSignatureByToken(
  buildingId: string,
  token: string
): Promise<DocumentSignature | null> {
  const { rows } = await pool.query(
    `SELECT s.id, s.document_id AS "documentId", s.resident_id::text AS "residentId",
            u.name AS "residentName", un.number AS "unitNumber",
            s.signer_name AS "signerName", s.signature_token AS "signatureToken",
            s.signature_kind::text AS "signatureKind", s.signature_image AS "signatureImage",
            s.signed_at::text AS "signedAt"
     FROM document_signatures s
     JOIN users u ON u.id = s.resident_id
     LEFT JOIN units un ON un.id = s.unit_id
     WHERE s.building_id = $1 AND s.signature_token = $2`,
    [buildingId, token.toUpperCase()]
  )
  const r = rows[0]
  if (!r) return null
  return { ...r, signatureKind: r.signatureKind as DocumentSignatureKind }
}

export async function createDocumentWithOptions(
  buildingId: string,
  input: CreateDocumentInput & {
    requiresSignature?: boolean
    signatureKind?: DocumentSignatureKind | null
    bodyText?: string
    description?: string
  }
) {
  const id = nextId('doc')
  const requiresSignature = !!input.requiresSignature
  const signatureKind = requiresSignature ? input.signatureKind ?? 'acknowledgment' : null

  await pool.query(
    `INSERT INTO building_documents
       (id, building_id, title, category, url, description, body_text, requires_signature, signature_kind)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
    [
      id,
      buildingId,
      input.title,
      input.category,
      input.url ?? '',
      input.description ?? '',
      input.bodyText ?? '',
      requiresSignature,
      signatureKind,
    ]
  )
  const docs = await listDocumentsForAdmin(buildingId)
  return docs.find((d) => d.id === id)!
}

export async function signDocument(
  scope: AuthScope,
  documentId: string,
  input: SignDocumentInput
): Promise<DocumentSignature> {
  if (scope.role !== 'resident') {
    throw new Error('Solo residentes pueden firmar documentos')
  }

  const name = input.signerName?.trim()
  if (!name) throw new Error('El nombre del firmante es requerido')

  const { rows: docRows } = await pool.query<{
    requires_signature: boolean
    signature_kind: DocumentSignatureKind | null
    title: string
  }>(
    `SELECT requires_signature, signature_kind::text AS signature_kind, title
     FROM building_documents WHERE id = $1 AND building_id = $2`,
    [documentId, scope.buildingId]
  )
  const doc = docRows[0]
  if (!doc) throw new Error('Documento no encontrado')
  if (!doc.requires_signature) throw new Error('Este documento no requiere firma')

  const kind = doc.signature_kind ?? 'acknowledgment'

  if (kind === 'acknowledgment' && !input.acknowledgmentAccepted) {
    throw new Error('Debe aceptar que ha leído y comprendido el documento')
  }

  if (kind === 'signature' && !input.signatureImage) {
    throw new Error('La firma manuscrita es requerida')
  }

  const existing = await pool.query(
    `SELECT 1 FROM document_signatures WHERE document_id = $1 AND resident_id = $2`,
    [documentId, scope.userId]
  )
  if ((existing.rowCount ?? 0) > 0) {
    throw new Error('Ya registró su firma o acuse para este documento')
  }

  const id = nextId('dsig')
  const token = generateSignatureToken()

  await pool.query(
    `INSERT INTO document_signatures
       (id, document_id, building_id, resident_id, unit_id, signer_name, signature_token, signature_kind, signature_image)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8::document_signature_kind, $9)`,
    [
      id,
      documentId,
      scope.buildingId,
      scope.userId,
      scope.unitId,
      name,
      token,
      kind,
      input.signatureImage ?? null,
    ]
  )

  await pool.query(
    `INSERT INTO resident_notifications (id, building_id, resident_id, kind, title, message, ref_id)
     VALUES ($1, $2, $3, 'document_signed', $4, $5, $6)`,
    [
      nextId('ntf'),
      scope.buildingId,
      scope.userId,
      'Acuse registrado',
      `Su firma del documento "${doc.title}" fue registrada. Token: ${token}`,
      documentId,
    ]
  )

  const sig = await getSignatureByToken(scope.buildingId, token)
  if (!sig) throw new Error('Error al registrar firma')
  return sig
}
