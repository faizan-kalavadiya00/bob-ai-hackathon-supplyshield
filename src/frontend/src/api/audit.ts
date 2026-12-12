import { request } from './shared'

export interface AuditLogEntry {
  id: number
  timestamp: string
  actor: string
  action: string
  entity_type: string
  entity_id: string
  before_state?: Record<string, unknown> | null
  after_state?: Record<string, unknown> | null
}

export interface AuditLogResponse {
  items: AuditLogEntry[]
  total: number
  page: number
  size: number
}

export const apiAudit = {
  list: (params?: { page?: number; size?: number }) => {
    const qs = new URLSearchParams()
    if (params?.page) qs.append('page', params.page.toString())
    if (params?.size) qs.append('size', params.size.toString())
    const qStr = qs.toString() ? `?${qs.toString()}` : ''
    return request<AuditLogResponse>(`/api/audit${qStr}`)
  }
}
