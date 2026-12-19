import { useEffect, useState } from 'react';
import { candidateApi, ApiError } from '../lib/api.js';
import OAuthButtons from '../components/OAuthButtons.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import StateBox from '../components/StateBox.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { formatDate } from '../lib/format.js';

// Painel do candidato: somente as candidaturas da sessão atual, vindas da API.
export default function CandidatePanelPage() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toCancel, setToCancel] = useState(null);
  const [notice, setNotice] = useState(null);

  function load() {
    setLoading(true);
    return candidateApi.applications()
      .then((res) => { setItems(res.applications); setError(null); })
      .catch((err) => setError(err instanceof ApiError ? err : new ApiError('Erro inesperado.')))
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  async function confirmCancel() {
    const protocol = toCancel;
    setToCancel(null);
    try {
      await candidateApi.cancel(protocol);
      setNotice({ type: 'ok', text: 'Candidatura cancelada. Você pode enviar uma nova quando quiser.' });
    } catch (err) {
      setNotice({ type: 'error', text: err instanceof ApiError ? err.message : 'Não foi possível cancelar.' });
    }
    load();
  }

  return (
    <section className="panel-page">
      <h1>Meu painel</h1>
      {notice && <p className={`notice ${notice.type === 'error' ? 'notice-error' : ''}`} role={notice.type === 'error' ? 'alert' : 'status'}>{notice.text}</p>}
      <StateBox loading={loading} error={error} empty={!loading && !error && items.length === 0} emptyText="Você ainda não tem candidaturas. Quando enviar uma, ela aparece aqui.">
        {items.length > 0 && (
          <div className="candidate-list">
            {items.map((item) => (
              <article className="candidate-card" key={item.protocolo}>
                <header className="candidate-head">
                  <div>
                    <p className="muted">Protocolo</p>
                    <p className="protocol protocol-small">{item.protocolo}</p>
                  </div>
                  <StatusBadge value={item.status} />
                </header>

                <dl className="kv">
                  <dt>Nome</dt><dd>{item.nome}</dd>
                  <dt>Personagem</dt><dd>{item.personagem}</dd>
                  <dt>Enviada em</dt><dd>{formatDate(item.enviada_em)}</dd>
                  <dt>Entrevista</dt>
                  <dd>
                    <StatusBadge value={item.entrevista.status} />
                    {item.entrevista.agendada_para && <span> · {formatDate(item.entrevista.agendada_para)}</span>}
                  </dd>
                  {item.entrevista.resultado && (<><dt>Resultado da entrevista</dt><dd><StatusBadge value={item.entrevista.resultado} /></dd></>)}
                  <dt>Acesso ao jogo</dt><dd><StatusBadge value={item.acesso} /></dd>
                  {item.motivo_reprovacao && (<><dt>Motivo da reprovação</dt><dd>{item.motivo_reprovacao}</dd></>)}
                  {item.nova_tentativa_em && (<><dt>Nova tentativa a partir de</dt><dd>{formatDate(item.nova_tentativa_em)}</dd></>)}
                </dl>

                {item.status === 'em_analise' && (
                  <div className="button-row">
                    <button type="button" className="btn btn-secondary" onClick={() => setToCancel(item.protocolo)}>Cancelar inscrição</button>
                  </div>
                )}

                <h3>Histórico</h3>
                <StateBox empty={item.historico.length === 0} emptyText="Sem movimentações públicas ainda.">
                  <ul className="activity-list">
                    {item.historico.map((h, i) => (
                      <li key={i}><span>{h.acao.replace(/_/g, ' ')}</span><span className="muted">{formatDate(h.em)}</span></li>
                    ))}
                  </ul>
                </StateBox>
              </article>
            ))}
          </div>
        )}
      </StateBox>

      <ConfirmDialog
        open={Boolean(toCancel)}
        title="Cancelar candidatura?"
        message="Ao cancelar, a candidatura deixa de ser analisada. O cancelamento não é uma reprovação e não impede um novo envio."
        confirmLabel="Sim, cancelar"
        danger
        onCancel={() => setToCancel(null)}
        onConfirm={confirmCancel}
      />

      {error?.status === 401 && (
        <div className="intro-login">
          <h2>Entrar</h2>
          <OAuthButtons />
        </div>
      )}
    </section>
  );
}
