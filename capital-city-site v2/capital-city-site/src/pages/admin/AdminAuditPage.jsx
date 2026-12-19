import { useEffect, useState } from 'react';
import { adminApi, ApiError } from '../../lib/api.js';
import StateBox from '../../components/StateBox.jsx';
import { formatDate } from '../../lib/format.js';

const PAGE_SIZE = 50;

export default function AdminAuditPage() {
  const [offset, setOffset] = useState(0);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    adminApi.audit({ limit: PAGE_SIZE, offset })
      .then((res) => { if (active) { setResult(res.data); setError(null); } })
      .catch((err) => { if (active) setError(err instanceof ApiError ? err : new ApiError('Erro inesperado.')); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [offset]);

  return (
    <section className="admin-page">
      <h1>Histórico administrativo</h1>
      <p className="muted">Registro de quem fez cada ação e quando. O conteúdo das observações não aparece aqui.</p>
      <StateBox loading={loading} error={error} empty={!loading && !error && result && result.items.length === 0} emptyText="Nenhuma ação registrada ainda.">
        {result && result.items.length > 0 && (
          <>
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Quando</th><th>Responsável</th><th>Ação</th><th>Candidatura</th></tr></thead>
                <tbody>
                  {result.items.map((item, i) => (
                    <tr key={`${item.created_at}-${i}`}>
                      <td>{formatDate(item.created_at)}</td>
                      <td>{item.actor_discord_id}</td>
                      <td>{item.action.replace(/_/g, ' ')}</td>
                      <td>{item.target_id}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="pager">
              <button type="button" className="btn btn-secondary" disabled={offset === 0} onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))}>Anterior</button>
              <button type="button" className="btn btn-secondary" disabled={result.items.length < PAGE_SIZE} onClick={() => setOffset(offset + PAGE_SIZE)}>Próxima</button>
            </div>
          </>
        )}
      </StateBox>
    </section>
  );
}
