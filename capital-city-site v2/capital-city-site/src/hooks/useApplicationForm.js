import { useCallback, useState } from 'react';
import { QUESTIONS, STEPS } from '../config/questions.js';
import { initialValues, validateAll, validateStep } from '../lib/validation.js';

// Só aceita um índice inteiro dentro do intervalo das etapas existentes.
export function isValidStepIndex(index) {
  return Number.isInteger(index) && index >= 0 && index < STEPS.length;
}

export function useApplicationForm() {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [stepIndex, setStepIndex] = useState(0);

  const setValue = useCallback((id, value) => {
    setValues((prev) => ({ ...prev, [id]: value }));
    setErrors((prev) => {
      if (!(id in prev)) return prev;
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }, []);

  // Valida só a etapa atual. Retorna true se puder avançar.
  const validateCurrentStep = useCallback(() => {
    const stepErrors = validateStep(STEPS[stepIndex].id, values);
    setErrors(stepErrors);
    return Object.keys(stepErrors).length === 0;
  }, [stepIndex, values]);

  // Valida o formulário inteiro. Retorna o índice da primeira etapa com erro, ou null.
  const validateEverything = useCallback(() => {
    const allErrors = validateAll(values);
    setErrors(allErrors);
    const firstInvalid = QUESTIONS.find((q) => allErrors[q.id]);
    if (!firstInvalid) return null;
    return STEPS.findIndex((step) => step.id === firstInvalid.step);
  }, [values]);

  const goToStep = useCallback((index) => {
    if (!isValidStepIndex(index)) return;
    setStepIndex(index);
    setErrors({});
  }, []);

  return {
    values,
    errors,
    stepIndex,
    setValue,
    validateCurrentStep,
    validateEverything,
    goToStep,
  };
}
