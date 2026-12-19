import { QUESTIONS, STEPS } from '../config/questions.js';

// Mostra as 25 respostas com o texto das perguntas. Usa só as respostas recebidas da API.
export default function AnswersList({ answers }) {
  if (!answers) return <p className="state state-empty">Respostas indisponíveis.</p>;
  return (
    <div className="answers">
      {STEPS.map((step) => (
        <section key={step.id} className="answers-step">
          <h3>{step.title}</h3>
          <dl>
            {QUESTIONS.filter((q) => q.step === step.id).map((q) => {
              const raw = answers[q.id];
              let text;
              if (q.type === 'checkbox') text = raw === true ? 'Sim' : 'Não';
              else text = raw === null || raw === undefined || raw === '' ? '—' : String(raw);
              return (
                <div className="answers-item" key={q.id}>
                  <dt>{q.label}</dt>
                  <dd>{text}</dd>
                </div>
              );
            })}
          </dl>
        </section>
      ))}
    </div>
  );
}
