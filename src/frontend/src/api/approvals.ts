import { request } from './shared'

export interface ApprovalRequest {
  id: number
  action_type: string
  payload: Record<string, unknown>
  requested_by: string
  approved_by?: string | null
  status: 'pending' | 'approved' | 'rejected'
  requested_at: string
  resolved_at?: string | null
  notes?: string | null
}

export const apiApprovals = {
  list: () => request<ApprovalRequest[]>('/api/approvals'),
  approve: (id: number, token: string) =>
    request<ApprovalRequest>(`/api/approvals/${id}/approve`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    }),
  reject: (id: number, token: string) =>
    request<ApprovalRequest>(`/api/approvals/${id}/reject`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    }),
}
