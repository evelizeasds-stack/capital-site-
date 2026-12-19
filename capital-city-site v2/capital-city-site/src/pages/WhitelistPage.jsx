import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { QUESTIONS, STEPS } from '../config/questions.js';
import { useApplicationForm } from '../hooks/useApplicationForm.js';
import { buildPayload } from '../lib/validation.js';
import { submitApplication, newIdempotencyKey } from '../lib/api.js';
import OAuthButtons from '../components/OAuthButtons.jsx';
import ProgressBar from '../components/ProgressBar.jsx';
import QuestionField from '../components/QuestionField.jsx';

// Fases: intro -> form -> review -> done
export default function WhitelistPage() {
  const form = useApplicationForm();
  const [phase, setPhase] = useState('intro');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [protocol, setProtocol] = useState('');
  // Quando true, a etapa foi aberta a partir da revisão e o atalho "Voltar à revisão" aparece.
  const [editingFromReview, setEditingFromReview] = useState(false);
  // Trava síncrona contra envios duplicados. Não depende do redesenho do React.
  // Fica true durante o envio e após sucesso; volta a false somente após falha.
  const submittingRef = useRef(false);
  // Chave de idempotência: a mesma nova tentativa reaproveita a chave; alterar respostas gera outra.
  const idempotencyKeyRef = useRef(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [phase, form.stepIndex]);

  function startForm() {
    setEditingFromReview(false);
    form.goToStep(0);
    setPhase('form');
  }

  function nextFromForm() {
    if (!form.validateCurrentStep()) return;
    if (form.stepIndex === STEPS.length - 1) {
      setPhase('review');
      return;
    }
    form.goToStep(form.stepIndex + 1);
  }

  function previousFromForm() {
    if (form.stepIndex > 0) form.goToStep(form.stepIndex - 1);
  }

  function editStep(index) {
    idempotencyKeyRef.current = null;
    setEditingFromReview(true);
    form.goToStep(index);
    setPhase('form');
  }

  // Atalho: valida a etapa atual e volta direto à revisão.
  function backToReview() {
    if (!form.validateCurrentStep()) return;
    setEditingFromReview(false);
    setPhase('review');
  }

  async function handleSubmit() {
    // Segunda chamada enquanto há envio em andamento (ou já concluído) é ignorada.
    if (submittingRef.current) return;

    const invalidStep = form.validateEverything();
    if (invalidStep !== null) {
      idempotencyKeyRef.current = null;
      setEditingFromReview(false);
      form.goToStep(invalidStep);
      setPhase('form');
      return;
    }

    // Trava ativada imediatamente antes da chamada à API.
    submittingRef.current = true;
    setSubmitting(true);
    setSubmitError('');
    try {
      if (!idempotencyKeyRef.current) idempotencyKeyRef.current = newIdempotencyKey();
      const result = await submitApplication(buildPayload(form.values), { idempotencyKey: idempotencyKeyRef.current });
      // Sucesso: a trava permanece ativa, impedindo um novo envio da mesma candidatura.
      setProtocol(result.protocol);
      setPhase('done');
    } catch (err) {
      // Falha: libera a trava para permitir nova tentativa. Os dados permanecem preenchidos.
      submittingRef.current = false;
      setSubmitError(err.message || 'Não foi possível enviar a candidatura.');
      setSubmitting(false);
    }
  }

  if (phase === 'intro') {
    return (
      <section className="whitelist">
        <h1>Whitelist CAPITAL CITY</h1>
        <p>
          O formulário tem 25 perguntas divididas em 5 etapas. Leve cerca de 20 minutos e responda
          com calma: a equipe lê cada resposta. Você pode voltar e editar qualquer etapa antes de enviar.
        </p>
        <button type="button" className="btn btn-primary btn-large" onClick={startForm}>
          Começar candidatura
        </button>
        <div className="intro-login">
          <h2>Login oficial</h2>
          <p>Em breve, a candidatura poderá ser vinculada à sua conta do Discord e do Roblox.</p>
          <OAuthButtons />
        </div>
      </section>
    );
  }

  if (phase === 'form') {
    const step = STEPS[form.stepIndex];
    const stepQuestions = QUESTIONS.filter((q) => q.step === step.id);
    const isLast = form.stepIndex === STEPS.length - 1;

    return (
      <section className="whitelist">
        <ProgressBar current={form.stepIndex} />
        <h1>{step.title}</h1>
        <p className="step-description">{step.description}</p>

        <form
          className="form"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            nextFromForm();
          }}
        >
          {stepQuestions.map((q) => (
            <QuestionField
              key={q.id}
              question={q}
              value={form.values[q.id]}
              error={form.errors[q.id]}
              onChange={form.setValue}
            />
          ))}

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={previousFromForm} disabled={form.stepIndex === 0}>
              Voltar
            </button>
            {editingFromReview && (
              <button type="button" className="btn btn-secondary" onClick={backToReview}>
                Voltar à revisão
              </button>
            )}
            <button type="submit" className="btn btn-primary">
              {isLast ? 'Revisar candidatura' : 'Próxima etapa'}
            </button>
          </div>
        </form>
      </section>
    );
  }

  if (phase === 'review') {
    return (
      <section className="whitelist">
        <h1>Revisão final</h1>
        <p>Confira suas respostas. Use “Editar” para corrigir qualquer etapa antes de enviar.</p>

        {STEPS.map((step, index) => (
          <div className="review-step" key={step.id}>
            <div className="review-step-head">
              <h2>{step.title}</h2>
              <button type="button" className="btn btn-link" onClick={() => editStep(index)}>
                Editar etapa
              </button>
            </div>
            <dl className="review-list">
              {QUESTIONS.filter((q) => q.step === step.id).map((q) => {
                const raw = form.values[q.id];
                let display;
                if (q.type === 'checkbox') display = raw ? 'Sim' : 'Não';
                else display = String(raw).trim() || '—';
                return (
                  <div className="review-item" key={q.id}>
                    <dt>{q.label}</dt>
                    <dd>{display}</dd>
                  </div>
                );
              })}
            </dl>
          </div>
        ))}

        {submitError && <p className="notice notice-error" role="alert">{submitError}</p>}

        <div className="form-actions">
          <button type="button" className="btn btn-secondary" onClick={() => { idempotencyKeyRef.current = null; setPhase('form'); }} disabled={submitting}>
            Voltar ao formulário
          </button>
          <button type="button" className="btn btn-primary" onClick={handleSubmit} disabled={submitting}>
            {submitting ? 'Enviando...' : 'Enviar candidatura'}
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="whitelist confirmation">
      <h1>Candidatura recebida</h1>
      <p>Seu protocolo é:</p>
      <p className="protocol" aria-label="Protocolo da candidatura">{protocol}</p>
      <p>
        Guarde este número. A equipe analisará sua candidatura manualmente. Não há aprovação
        automática, e o resultado será comunicado pelos canais oficiais.
      </p>
      <Link to="/" className="btn btn-secondary">Voltar ao início</Link>
    </section>
  );
}
