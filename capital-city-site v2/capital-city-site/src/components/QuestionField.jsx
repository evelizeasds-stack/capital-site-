export default function QuestionField({ question, value, error, onChange }) {
  const id = `q-${question.id}`;
  const errorId = `${id}-error`;
  const describedBy = error ? errorId : undefined;
  const label = question.required ? question.label : `${question.label}`;

  if (question.type === 'checkbox') {
    return (
      <div className={`field field-checkbox ${error ? 'has-error' : ''}`}>
        <label htmlFor={id}>
          <input
            id={id}
            type="checkbox"
            checked={value === true}
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy}
            onChange={(e) => onChange(question.id, e.target.checked)}
          />
          <span>{label}</span>
        </label>
        {error && <p id={errorId} className="field-error" role="alert">{error}</p>}
      </div>
    );
  }

  let control;
  if (question.type === 'select') {
    control = (
      <select
        id={id}
        value={value}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        onChange={(e) => onChange(question.id, e.target.value)}
      >
        <option value="">Selecione</option>
        {question.options.map((opt) => (
          <option key={opt} value={opt}>{opt}</option>
        ))}
      </select>
    );
  } else if (question.type === 'textarea') {
    control = (
      <textarea
        id={id}
        rows={5}
        value={value}
        maxLength={question.maxLength}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        onChange={(e) => onChange(question.id, e.target.value)}
      />
    );
  } else {
    control = (
      <input
        id={id}
        type={question.type === 'number' ? 'number' : 'text'}
        inputMode={question.type === 'number' ? 'numeric' : undefined}
        value={value}
        maxLength={question.maxLength}
        min={question.min}
        max={question.max}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        onChange={(e) => onChange(question.id, e.target.value)}
      />
    );
  }

  return (
    <div className={`field ${error ? 'has-error' : ''}`}>
      <label htmlFor={id}>
        {label}
        {!question.required && <span className="optional"> (opcional)</span>}
      </label>
      {control}
      <div className="field-footer">
        {question.hint && !error && <p className="field-hint">{question.hint}</p>}
        {error && <p id={errorId} className="field-error" role="alert">{error}</p>}
        {question.maxLength && question.type === 'textarea' && (
          <p className="field-counter">{String(value).length}/{question.maxLength}</p>
        )}
      </div>
    </div>
  );
}
