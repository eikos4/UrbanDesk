export type DocumentSignatureKind = 'acknowledgment' | 'signature'

export interface DocumentSignature {
  id: string
  documentId: string
  residentId: string
  residentName: string | null
  unitNumber: string | null
  signerName: string
  signatureToken: string
  signatureKind: DocumentSignatureKind
  signatureImage: string | null
  signedAt: string
}

export interface ResidentBuildingDocument {
  id: string
  title: string
  category: string
  url: string
  description: string
  bodyText: string
  requiresSignature: boolean
  signatureKind: DocumentSignatureKind | null
  createdAt: string
  mySignature: DocumentSignature | null
}

export interface AdminBuildingDocument {
  id: string
  title: string
  category: string
  url: string
  description: string
  bodyText: string
  requiresSignature: boolean
  signatureKind: DocumentSignatureKind | null
  createdAt: string
  signaturesCount: number
  residentsTotal: number
}

export interface SignDocumentInput {
  signerName: string
  acknowledgmentAccepted?: boolean
  signatureImage?: string | null
}

export const signatureKindLabel: Record<DocumentSignatureKind, string> = {
  acknowledgment: 'Acuse de lectura',
  signature: 'Firma manuscrita',
}
