import { QUESTIONS, STEPS } from '../config/questions.js';

export function initialValues() {
  const values = {};
  for (const q of QUESTIONS) {
    values[q.id] = q.type === 'checkbox' ? false : '';
  }
  return values;
}

// Retorna a mensagem de erro de um campo, ou null se estiver válido.
export function validateQuestion(question, value) {
  if (question.type === 'checkbox') {
    return question.required && value !== true ? 'Marque esta opção para continuar.' : null;
  }

  const text = typeof value === 'string' ? value.trim() : '';
  if (!text) {
    return question.required ? 'Campo obrigatório.' : null;
  }

  if (question.type === 'number') {
    const n = Number(text);
    if (!Number.isInteger(n)) return 'Informe um número inteiro.';
    if (n < question.min) return `O valor mínimo é ${question.min}.`;
    if (n > question.max) return `O valor máximo é ${question.max}.`;
    return null;
  }

  if (question.type === 'select') {
    return question.options.includes(text) ? null : 'Escolha uma opção válida.';
  }

  if (question.minLength && text.length < question.minLength) {
    return `Escreva pelo menos ${question.minLength} caracteres.`;
  }
  if (question.maxLength && text.length > question.maxLength) {
    return `Use no máximo ${question.maxLength} caracteres.`;
  }
  if (question.pattern && !question.pattern.test(text)) {
    return question.patternMessage;
  }
  return null;
}

export function validateStep(stepId, values) {
  const errors = {};
  for (const q of QUESTIONS.filter((item) => item.step === stepId)) {
    const message = validateQuestion(q, values[q.id]);
    if (message) errors[q.id] = message;
  }
  return errors;
}

export function validateAll(values) {
  const errors = {};
  for (const step of STEPS) {
    Object.assign(errors, validateStep(step.id, values));
  }
  return errors;
}

// Monta o corpo enviado à API. Números são convertidos; textos são aparados.
// Os campos de identificação aparecem no nível principal e também em answers.
export function buildPayload(values) {
  const answers = {};
  for (const q of QUESTIONS) {
    const raw = values[q.id];
    if (q.type === 'checkbox') answers[q.id] = raw === true;
    else if (q.type === 'number') {
      const text = String(raw ?? '').trim();
      answers[q.id] = text === '' ? null : Number(text);
    }
    else answers[q.id] = String(raw ?? '').trim();
  }

  return {
    full_name: answers.full_name,
    age: answers.age,
    character_name: answers.character_name,
    roblox_id: answers.roblox_id,
    discord_username: answers.discord_username,
    answers,
  };
}
