import { STEPS } from '../config/questions.js';

export default function ProgressBar({ current }) {
  const total = STEPS.length;
  const percent = Math.round(((current + 1) / total) * 100);

  return (
    <div className="progress">
      <div className="progress-meta">
        <span>Etapa {current + 1} de {total}: {STEPS[current].title}</span>
        <span>{percent}%</span>
      </div>
      <div
        className="progress-track"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={current + 1}
        aria-label="Progresso da candidatura"
      >
        <div className="progress-fill" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
