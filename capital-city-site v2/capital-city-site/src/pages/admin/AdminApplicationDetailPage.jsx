import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { adminApi, ApiError } from '../../lib/api.js';
import StateBox from '../../components/StateBox.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import ConfirmDialog from '../../components/ConfirmDialog.jsx';
import AnswersList from '../../components/AnswersList.jsx';
import { formatDate, localInputToIso, nowLocalInputValue } from '../../lib/format.js';

// Mensagem exibida após uma ação. Erros vêm do backend ou dos códigos fixos (401/403/404/500).
function actionError(err) {
  return err instanceof ApiError ? err.message : 'Erro inesperado. Tente novamente.';
}

export default function AdminApplicationDetailPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(null); // { type: 'ok' | 'error', text }
  const [busy, setBusy] = useState(false);

  const [dialog, setDialog] = useState(null); // 'approve' | 'reject' | 'release' | 'revoke'
  const [reason, setReason] = useState('');
  const [noteText, setNoteText] = useState('');
  const [scheduleAt, setScheduleAt] = useState('');
  const [result, setResult] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    return adminApi.detail(id)
      .then((res) => { setData(res.data); setError(null); })
      .catch((err) => setError(err instanceof ApiError ? err : new ApiError('Erro inesperado.')))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => { load(); }, [load]);

  // Executa uma ação administrativa, mostra o resultado e recarrega os dados reais.
  async function run(action, successText) {
    setBusy(true);
    setNotice(null);
    try {
      await action();
      setNotice({ type: 'ok', text: successText });
      setDialog(null);
      setReason('');
      await load();
    } catch (err) {
      setNotice({ type: 'error', text: actionError(err) });
      setDialog(null);
    } finally {
      setBusy(false);
    }
  }

  const app = data?.application;
  const pending = app?.status === 'em_analise';
  const reasonValid = reason.trim().length >= 3 && reason.trim().length <= 500;

  return (
    <section className="admin-page">
      <StateBox loading={loading && !data} error={error}>
        {app && (
          <>
            <header className="page-head">
              <div>
                <h1>{app.full_name}</h1>
                <p className="muted">Protocolo {app.protocol} · enviada em {formatDate(app.submitted_at)}</p>
              </div>
              <div className="badges">
                <StatusBadge value={app.status} />
                <StatusBadge value={app.interview_status} />
                <StatusBadge value={app.access_status} />
              </div>
            </header>

            {notice && <p className={`notice ${notice.type === 'error' ? 'notice-error' : ''}`} role={notice.type === 'error' ? 'alert' : 'status'}>{notice.text}</p>}

            <div className="detail-grid">
              <div className="panel">
                <h2>Identificação</h2>
                <dl className="kv">
                  <dt>Personagem</dt><dd>{app.character_name}</dd>
                  <dt>Idade</dt><dd>{app.age}</dd>
                  <dt>Roblox</dt><dd>{app.roblox_id}</dd>
                  <dt>Discord</dt><dd>{app.discord_username}</dd>
                  {app.decided_at && (<><dt>Decisão em</dt><dd>{formatDate(app.decided_at)}</dd></>)}
                  {app.decided_by && (<><dt>Decidida por</dt><dd>{app.decided_by}</dd></>)}
                  {app.rejection_reason && (<><dt>Motivo</dt><dd>{app.rejection_reason}</dd></>)}
                </dl>
              </div>

              <div className="panel">
                <h2>Decisão</h2>
                {!pending && <p className="muted">Esta candidatura já foi decidida. Não é possível alterar a decisão.</p>}
                <div className="button-row">
                  <button type="button" className="btn btn-primary" disabled={!pending || busy} onClick={() => setDialog('approve')}>Aprovar</button>
                  <button type="button" className="btn btn-danger" disabled={!pending || busy} onClick={() => setDialog('reject')}>Reprovar</button>
                </div>
              </div>

              <div className="panel">
                <h2>Entrevista</h2>
                <p className="muted">Agendada para: {formatDate(app.interview_scheduled_at)} · reagendamentos usados: {app.interview_reschedules} de 1</p>
                {app.interview_result && <p>Resultado: <StatusBadge value={app.interview_result} /></p>}
                <InterviewControls app={app} disabled={!pending || busy} scheduleAt={scheduleAt} setScheduleAt={setScheduleAt} result={result} setResult={setResult} onAction={(payload, text) => run(() => adminApi.interview(app.id, payload), text)} />
              </div>

              <div className="panel">
                <h2>Acesso ao jogo</h2>
                <p className="muted">A aprovação não libera o acesso automaticamente. Liberar e revogar exigem nível superior.</p>
                <div className="button-row">
                  <button type="button" className="btn btn-primary" disabled={app.status !== 'aprovada' || app.access_status === 'liberado' || busy} onClick={() => setDialog('release')}>Liberar acesso</button>
                  <button type="button" className="btn btn-secondary" disabled={app.access_status !== 'liberado' || busy} onClick={() => setDialog('revoke')}>Revogar acesso</button>
                </div>
              </div>

              <div className="panel panel-wide">
                <h2>Observações internas</h2>
                <p className="muted">Visíveis somente à equipe. O candidato não tem acesso a elas.</p>
                <form className="note-form" onSubmit={(e) => { e.preventDefault(); run(() => adminApi.addNote(app.id, noteText.trim()), 'Observação registrada.').then(() => setNoteText('')); }}>
                  <textarea rows={3} maxLength={2000} value={noteText} onChange={(e) => setNoteText(e.target.value)} placeholder="Escreva uma observação interna" aria-label="Nova observação" />
                  <button type="submit" className="btn btn-primary" disabled={busy || noteText.trim().length === 0}>Adicionar observação</button>
                </form>
                <StateBox empty={data.notes.length === 0} emptyText="Nenhuma observação registrada.">
                  <ul className="note-list">
                    {data.notes.map((n) => (
                      <li key={n.id}><span className="muted">{formatDate(n.created_at)} · {n.author_discord_id}</span><p>{n.body}</p></li>
                    ))}
                  </ul>
                </StateBox>
              </div>

              <div className="panel panel-wide">
                <h2>Histórico</h2>
                <StateBox empty={data.events.length === 0} emptyText="Nenhum evento registrado.">
                  <ul className="activity-list">
                    {data.events.map((e, i) => (
                      <li key={i}>
                        <span>{e.action.replace(/_/g, ' ')}{e.to_value ? ` → ${e.to_value}` : ''}</span>
                        <span className="muted">{formatDate(e.created_at)} · {e.visibility === 'interno' ? 'interno' : 'público'}</span>
                      </li>
                    ))}
                  </ul>
                </StateBox>
              </div>

              <div className="panel panel-wide">
                <h2>Respostas do formulário</h2>
                <AnswersList answers={app.answers} />
              </div>
            </div>
          </>
        )}
      </StateBox>

      <ConfirmDialog
        open={dialog === 'approve'}
        title="Aprovar candidatura?"
        message="A candidatura será marcada como aprovada. O acesso ao jogo continua não liberado até uma ação separada."
        confirmLabel="Sim, aprovar"
        onCancel={() => setDialog(null)}
        onConfirm={() => run(() => adminApi.approve(app.id), 'Candidatura aprovada.')}
      />

      <ConfirmDialog
        open={dialog === 'reject'}
        title="Reprovar candidatura?"
        message="Informe o motivo. O candidato verá este motivo e só poderá enviar nova candidatura após 48 horas."
        confirmLabel="Reprovar"
        danger
        confirmDisabled={!reasonValid}
        onCancel={() => { setDialog(null); setReason(''); }}
        onConfirm={() => run(() => adminApi.reject(app.id, reason.trim()), 'Candidatura reprovada.')}
      >
        <textarea rows={4} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Motivo (3 a 500 caracteres)" aria-label="Motivo da reprovação" />
        {!reasonValid && reason.length > 0 && <p className="field-error">O motivo deve ter entre 3 e 500 caracteres.</p>}
      </ConfirmDialog>

      <ConfirmDialog
        open={dialog === 'release'}
        title="Liberar acesso ao jogo?"
        message="O jogador passará a ter acesso liberado. Esta ação fica registrada com o seu nome."
        confirmLabel="Sim, liberar"
        onCancel={() => setDialog(null)}
        onConfirm={() => run(() => adminApi.releaseAccess(app.id), 'Acesso liberado.')}
      />

      <ConfirmDialog
        open={dialog === 'revoke'}
        title="Revogar acesso?"
        message="Informe o motivo da revogação. Esta ação fica registrada."
        confirmLabel="Revogar"
        danger
        confirmDisabled={!reasonValid}
        onCancel={() => { setDialog(null); setReason(''); }}
        onConfirm={() => run(() => adminApi.revokeAccess(app.id, reason.trim()), 'Acesso revogado.')}
      >
        <textarea rows={3} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Motivo (3 a 500 caracteres)" aria-label="Motivo da revogação" />
      </ConfirmDialog>
    </section>
  );
}

function InterviewControls({ app, disabled, scheduleAt, setScheduleAt, result, setResult, onAction }) {
  const state = app.interview_status;
  const minValue = nowLocalInputValue();
  const scheduleIso = localInputToIso(scheduleAt);
  const canSchedule = Boolean(scheduleIso) && new Date(scheduleIso) > new Date();

  if (state === 'nao_agendada') {
    return (
      <div className="interview-controls">
        <label>Data e horário<input type="datetime-local" min={minValue} value={scheduleAt} onChange={(e) => setScheduleAt(e.target.value)} /></label>
        <button type="button" className="btn btn-primary" disabled={disabled || !canSchedule} onClick={() => onAction({ action: 'agendar', scheduledAt: scheduleIso }, 'Entrevista agendada.')}>Agendar entrevista</button>
      </div>
    );
  }
  if (state === 'agendada') {
    return (
      <div className="interview-controls">
        <button type="button" className="btn btn-secondary" disabled={disabled} onClick={() => onAction({ action: 'ausencia' }, 'Ausência registrada.')}>Registrar ausência</button>
        <label>Resultado
          <select value={result} onChange={(e) => setResult(e.target.value)}>
            <option value="">Sem resultado</option>
            <option value="aprovado">Aprovado</option>
            <option value="reprovado">Reprovado</option>
          </select>
        </label>
        <button type="button" className="btn btn-primary" disabled={disabled} onClick={() => onAction({ action: 'realizada', result: result || undefined }, 'Entrevista marcada como realizada.')}>Marcar como realizada</button>
      </div>
    );
  }
  if (state === 'ausente') {
    const allowed = app.interview_reschedules < 1;
    return (
      <div className="interview-controls">
        {allowed ? (
          <>
            <label>Novo horário<input type="datetime-local" min={minValue} value={scheduleAt} onChange={(e) => setScheduleAt(e.target.value)} /></label>
            <button type="button" className="btn btn-primary" disabled={disabled || !canSchedule} onClick={() => onAction({ action: 'reagendar', scheduledAt: scheduleIso }, 'Entrevista reagendada.')}>Reagendar (único)</button>
          </>
        ) : (
          <p className="muted">O limite de reagendamento já foi usado.</p>
        )}
      </div>
    );
  }
  return <p className="muted">Entrevista realizada.</p>;
}
