const LABELS = {
  em_analise: 'Em análise',
  aprovada: 'Aprovada',
  reprovada: 'Reprovada',
  nao_agendada: 'Não agendada',
  agendada: 'Agendada',
  realizada: 'Realizada',
  ausente: 'Ausente',
  nao_liberado: 'Não liberado',
  liberado: 'Liberado',
  revogado: 'Revogado',
  cancelada: 'Cancelada',
};

export function labelFor(value) {
  return LABELS[value] || value || '—';
}

export default function StatusBadge({ value }) {
  return <span className={`badge badge-${value || 'none'}`}>{labelFor(value)}</span>;
}
