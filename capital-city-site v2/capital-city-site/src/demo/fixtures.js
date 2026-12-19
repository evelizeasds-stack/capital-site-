// DADOS FICTÍCIOS para a demonstração visual. Nunca use estes valores como dados reais.
export const DEMO_DASHBOARD = {
  totals: { total: 12, em_analise: 5, aprovadas: 4, reprovadas: 3, entrevistas_pendentes: 2, entrevistas_realizadas: 3, acesso_aguardando: 2 },
};

export const DEMO_APPLICATIONS = [
  { id: 1, protocol: 'CC-2026-DEMO01', full_name: 'Exemplo Um', roblox_id: '100001', submitted_at: '2026-12-10T12:00:00Z', status: 'em_analise', interview_status: 'agendada', access_status: 'nao_liberado' },
  { id: 2, protocol: 'CC-2026-DEMO02', full_name: 'Exemplo Dois', roblox_id: '100002', submitted_at: '2026-12-11T12:00:00Z', status: 'aprovada', interview_status: 'realizada', access_status: 'nao_liberado' },
  { id: 3, protocol: 'CC-2026-DEMO03', full_name: 'Exemplo Três', roblox_id: '100003', submitted_at: '2026-12-12T12:00:00Z', status: 'reprovada', interview_status: 'nao_agendada', access_status: 'nao_liberado' },
];
