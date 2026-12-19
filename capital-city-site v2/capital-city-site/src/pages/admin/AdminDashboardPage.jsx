import { useEffect, useState } from 'react';
import { adminApi, ApiError } from '../../lib/api.js';
import StateBox from '../../components/StateBox.jsx';
import { formatDate } from '../../lib/format.js';

const CARDS = [
  { key: 'em_analise', label: 'Em análise' },
  { key: 'aprovadas', label: 'Aprovadas' },
  { key: 'reprovadas', label: 'Reprovadas' },
  { key: 'entrevistas_pendentes', label: 'Entrevistas agendadas' },
  { key: 'entrevistas_realizadas', label: 'Entrevistas realizadas' },
  { key: 'acesso_aguardando', label: 'Acesso aguardando liberação' },
];

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    adminApi.dashboard()
      .then((res) => { if (active) setData(res.data); })
      .catch((err) => { if (active) setError(err instanceof ApiError ? err : new ApiError('Erro inesperado.')); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return (
    <section className="admin-page">
      <h1>Resumo</h1>
      <StateBox loading={loading} error={error}>
        {data && (
          <>
            <p className="admin-total">Total de candidaturas: <strong>{data.totals.total}</strong></p>
            <div className="stat-grid">
              {CARDS.map((card) => (
                <div className="stat-card" key={card.key}>
                  <span className="stat-value">{data.totals[card.key] ?? 0}</span>
                  <span className="stat-label">{card.label}</span>
                </div>
              ))}
            </div>
            <h2>Últimas atividades</h2>
            <StateBox empty={data.recent.length === 0} emptyText="Nenhuma atividade administrativa registrada.">
              <ul className="activity-list">
                {data.recent.map((item, i) => (
                  <li key={`${item.created_at}-${i}`}>
                    <span>{item.action.replace(/_/g, ' ')}</span>
                    <span className="muted">{formatDate(item.created_at)}</span>
                  </li>
                ))}
              </ul>
            </StateBox>
          </>
        )}
      </StateBox>
    </section>
  );
}
