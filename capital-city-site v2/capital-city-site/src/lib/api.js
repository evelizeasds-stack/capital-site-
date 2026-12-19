// Base da API. Vazio em desenvolvimento (o Vite faz o proxy de /api).
const API_BASE = (import.meta.env?.VITE_API_URL ?? '').replace(/\/$/, '');
const TIMEOUT_MS = 15000;
const ENDPOINT = '/api/whitelist/applications';

export class ApiError extends Error {
  constructor(message, status = null, fields = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fields = fields;
  }
}

// Mensagens fixas para os status que não devem mostrar texto vindo do servidor.
const FIXED_MESSAGES = {
  401: 'Acesso restrito. Entre com uma conta autorizada.',
  403: 'Sua conta não tem permissão para esta ação.',
  404: 'Registro não encontrado.',
  500: 'Erro no servidor. Tente novamente em instantes.',
};

// Gera a chave de idempotência do envio (16 a 64 caracteres seguros).
export function newIdempotencyKey() {
  const random = Math.random().toString(36).slice(2, 14);
  return `wl-${Date.now().toString(36)}-${random}${Math.random().toString(36).slice(2, 8)}`;
}

// Chamada genérica à API. Sempre envia cookies de sessão (credentials: 'include').
// Nenhum token é guardado ou enviado pelo navegador além da sessão HttpOnly.
export async function apiRequest(method, path, { body, headers = {}, baseUrl = API_BASE } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  const hasBody = body !== undefined;

  let response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      method,
      credentials: 'include',
      headers: {
        Accept: 'application/json',
        ...(hasBody ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
      },
      body: hasBody ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch (err) {
    if (err.name === 'AbortError') throw new ApiError('O servidor demorou para responder. Tente novamente.');
    throw new ApiError('Não foi possível conectar ao servidor. Verifique sua conexão.');
  } finally {
    clearTimeout(timer);
  }

  let json = null;
  try {
    json = await response.json();
  } catch {
    json = null;
  }

  if (!response.ok) {
    const serverMessage = typeof json?.error === 'string' ? json.error : null;
    const message = FIXED_MESSAGES[response.status] || serverMessage || 'Não foi possível concluir a ação.';
    throw new ApiError(message, response.status, json?.fields ?? null);
  }
  return json;
}

// Envio da candidatura. Sem protocolo na resposta, nunca mostra sucesso.
// Aceita (payload, baseUrl) por compatibilidade, ou (payload, { baseUrl, idempotencyKey }).
export async function submitApplication(payload, options = {}) {
  const opts = typeof options === 'string' ? { baseUrl: options } : options;
  const baseUrl = opts.baseUrl ?? API_BASE;
  const idempotencyKey = opts.idempotencyKey ?? newIdempotencyKey();

  let json;
  try {
    json = await apiRequest('POST', ENDPOINT, {
      body: payload,
      baseUrl,
      headers: { 'Idempotency-Key': idempotencyKey },
    });
  } catch (err) {
    if (err.status === 401) {
      throw new ApiError('Entre com sua conta Roblox e Discord para enviar a candidatura.', 401);
    }
    if (err.status === 404) {
      throw new ApiError(
        'O envio de candidaturas ainda não está disponível no servidor. Seus dados continuam preenchidos.',
        404
      );
    }
    throw err;
  }

  if (typeof json?.protocol !== 'string' || json.protocol.length === 0) {
    throw new ApiError('Resposta inesperada do servidor. Tente novamente mais tarde.');
  }
  return { protocol: json.protocol, replayed: json.replayed === true };
}

function toQuery(params = {}) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') search.set(key, String(value));
  }
  const text = search.toString();
  return text ? `?${text}` : '';
}

const enc = (id) => encodeURIComponent(String(id));

// Rotas administrativas reais. O backend decide as permissões em cada chamada.
export const adminApi = {
  dashboard: () => apiRequest('GET', '/api/admin/dashboard'),
  applications: (params) => apiRequest('GET', `/api/admin/applications${toQuery(params)}`),
  detail: (id) => apiRequest('GET', `/api/admin/applications/${enc(id)}`),
  approve: (id) => apiRequest('POST', `/api/admin/applications/${enc(id)}/approve`, { body: {} }),
  reject: (id, reason) => apiRequest('POST', `/api/admin/applications/${enc(id)}/reject`, { body: { reason } }),
  addNote: (id, body) => apiRequest('POST', `/api/admin/applications/${enc(id)}/notes`, { body: { body } }),
  interview: (id, payload) => apiRequest('POST', `/api/admin/applications/${enc(id)}/interview`, { body: payload }),
  releaseAccess: (id) => apiRequest('POST', `/api/admin/applications/${enc(id)}/access/release`, { body: {} }),
  revokeAccess: (id, reason) => apiRequest('POST', `/api/admin/applications/${enc(id)}/access/revoke`, { body: { reason } }),
  audit: (params) => apiRequest('GET', `/api/admin/audit${toQuery(params)}`),
};

// Painel do candidato: somente as próprias candidaturas, conforme a sessão.
export const candidateApi = {
  applications: () => apiRequest('GET', '/api/candidate/applications'),
  cancel: (protocol) => apiRequest('POST', `/api/candidate/applications/${encodeURIComponent(protocol)}/cancel`, { body: {} }),
};
