const LABELS = { overdue: 'Overdue', soon: 'Due soon', ok: 'OK', none: 'Not set' }

export default function StatusChip({ level }) {
  return <span className={`status-chip status-${level}`}>{LABELS[level]}</span>
}

// Ionic colour for each level (progress bars, icons)
export const LEVEL_COLOR = { overdue: 'danger', soon: 'warning', ok: 'success', none: 'medium' }
