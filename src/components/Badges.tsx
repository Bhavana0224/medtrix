import type { Priority } from '../types'

export function PriorityBadge({ priority }: { priority: Priority }) {
  const key = priority.toLowerCase().replaceAll(' ', '-')
  return <span className={`badge priority-${key}`}><i />{priority}</span>
}

export function StatusBadge({ status }: { status: 'New' | 'Acknowledged' | 'Escalated' | 'Resolved' }) {
  const key = status.toLowerCase()
  return <span className={`badge status-${key}`}>{status}</span>
}
