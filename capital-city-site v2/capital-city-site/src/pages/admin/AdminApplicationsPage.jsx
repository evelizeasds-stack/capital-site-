import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi, ApiError } from '../../lib/api.js';
import StateBox from '../../components/StateBox.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import { formatDate } from '../../lib/format.js';

const PAGE_SIZE = 25;

export default function AdminApplicationsPage() {
  const [filters, setFilters] = useState({ q: '', status: '', interview: '', access: '' });
  const [applied, setApplied] = useState(filters);
  const [offset, setOffset] = useState(0);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    adminApi.applications({ ...applied, limit: PAGE_SIZE, offset })
      .then((res) => { if (active) { setResult(res.data); setError(null); } })
      .catch((err) => { if (active) setError(err instanceof ApiError ? err : new ApiError('Erro inesperado.')); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [applied, offset]);

  function submit(e) {
    e.preventDefault();
    setOffset(0);
    setApplied({ ...filters });
  }

  const set = (key) => (e) => setFilters((f) => ({ ...f, [key]: e.target.value }));

  return (
    <section className="admin-page">
      <h1>Candidaturas</h1>
      <form className="filters" onSubmit={submit} role="search">
        <label>
          Pesquisar
          <input type="search" value={filters.q} onChange={set('q')} placeholder="Nome, protocolo, Roblox ou Discord" maxLength={80} />
        </label>
        <label>
          Situação
          <select value={filters.status} onChange={set('status')}>
            <option value="">Todas</option>
            <option value="em_analise">Em análise</option>
            <option value="aprovada">Aprovada</option>
            <option value="reprovada">Reprovada</option>
          </select>
        </label>
        <label>
          Entrevista
          <select value={filters.interview} onChange={set('interview')}>
            <option value="">Todas</option>
            <option value="nao_agendada">Não agendada</option>
            <option value="agendada">Agendada</option>
            <option value="realizada">Realizada</option>
            <option value="ausente">Ausente</option>
          </select>
        </label>
        <label>
          Acesso
          <select value={filters.access} onChange={set('access')}>
            <option value="">Todos</option>
            <option value="nao_liberado">Não liberado</option>
            <option value="liberado">Liberado</option>
            <option value="revogado">Revogado</option>
          </select>
        </label>
        <button type="submit" className="btn btn-primary">Filtrar</button>
      </form>

      <StateBox loading={loading} error={error} empty={!loading && !error && result && result.items.length === 0} emptyText="Nenhuma candidatura encontrada com estes filtros.">
        {result && result.items.length > 0 && (
          <>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Protocolo</th><th>Nome</th><th>Roblox</th><th>Enviada em</th><th>Situação</th><th>Entrevista</th><th>Acesso</th>
                  </tr>
                </thead>
                <tbody>
                  {result.items.map((item) => (
                    <tr key={item.id}>
                      <td><Link to={`/admin/candidaturas/${item.id}`}>{item.protocol}</Link></td>
                      <td>{item.full_name}</td>
                      <td>{item.roblox_id}</td>
                      <td>{formatDate(item.submitted_at)}</td>
                      <td><StatusBadge value={item.status} /></td>
                      <td><StatusBadge value={item.interview_status} /></td>
                      <td><StatusBadge value={item.access_status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="pager">
              <button type="button" className="btn btn-secondary" disabled={offset === 0} onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))}>Anterior</button>
              <span className="muted">{offset + 1}–{offset + result.items.length} de {result.total}</span>
              <button type="button" className="btn btn-secondary" disabled={offset + PAGE_SIZE >= result.total} onClick={() => setOffset(offset + PAGE_SIZE)}>Próxima</button>
            </div>
          </>
        )}
      </StateBox>
    </section>
  );
}
