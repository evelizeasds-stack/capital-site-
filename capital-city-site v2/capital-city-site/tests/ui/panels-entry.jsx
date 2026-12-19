import './setup-dom.js';
import React from 'react';
import { render, screen, fireEvent, waitFor, act, cleanup, within } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { apiRequest, ApiError, submitApplication, adminApi, candidateApi } from './src/lib/api.js';
import AdminApplicationDetailPage from './src/pages/admin/AdminApplicationDetailPage.jsx';
import AdminDashboardPage from './src/pages/admin/AdminDashboardPage.jsx';
import CandidatePanelPage from './src/pages/CandidatePanelPage.jsx';
import DemoAdminPage from './src/pages/DemoAdminPage.jsx';
import WhitelistPage from './src/pages/WhitelistPage.jsx';
import { QUESTIONS, STEPS } from './src/config/questions.js';

let fails = 0;
const ok = (c, m) => { console.log((c ? 'OK   ' : 'FALHA ') + m); if (!c) fails++; };

// fetch controlado: rota "MÉTODO caminho" -> { status, body } ou função
let routes = {};
let calls = [];
global.fetch = async (url, init = {}) => {
  const method = (init.method || 'GET').toUpperCase();
  const path = url.replace(/\?.*$/, '');
  calls.push({ method, url, init });
  const key = `${method} ${path}`;
  const templ = `${method} ${path.replace(/\/\d+(?=\/|$)/, '/:id')}`;
  const handler = routes[key] ?? routes[templ] ?? null;
  const r = typeof handler === 'function' ? handler(init) : handler;
  if (!r) return { ok: false, status: 404, json: async () => ({ error: 'nf' }) };
  return { ok: r.status >= 200 && r.status < 300, status: r.status, json: async () => r.body };
};
const reset = () => { routes = {}; calls = []; cleanup(); };
const flush = () => act(async () => { await new Promise((r) => setTimeout(r, 30)); });

const DETAIL = {
  application: {
    id: 9, protocol: 'CC-2026-ABCDEF', status: 'em_analise', full_name: 'Maria Teste', age: 20, character_name: 'Ana',
    roblox_id: '123456', discord_username: 'maria.t', submitted_at: '2026-12-10T12:00:00Z', interview_status: 'nao_agendada',
    interview_scheduled_at: null, interview_reschedules: 0, interview_result: null, access_status: 'nao_liberado',
    rejection_reason: null, answers: Object.fromEntries(QUESTIONS.map((q) => [q.id, q.type === 'checkbox' ? true : `resposta-${q.id}`])),
  },
  notes: [{ id: 1, author_discord_id: '800001', body: 'Nota interna de teste', created_at: '2026-12-10T13:00:00Z' }],
  events: [{ action: 'enviada', visibility: 'publico', to_value: 'em_analise', created_at: '2026-12-10T12:00:00Z' }],
};

const renderDetail = () => render(
  <MemoryRouter initialEntries={['/admin/candidaturas/9']}>
    <Routes><Route path="/admin/candidaturas/:id" element={<AdminApplicationDetailPage />} /></Routes>
  </MemoryRouter>
);

async function main() {
  // 1. Tratamento de erros da API
  for (const [status, body, expected] of [
    [401, { error: 'x' }, 'Acesso restrito. Entre com uma conta autorizada.'],
    [403, { error: 'x' }, 'Sua conta não tem permissão para esta ação.'],
    [404, { error: 'x' }, 'Registro não encontrado.'],
    [500, { error: 'detalhe interno' }, 'Erro no servidor. Tente novamente em instantes.'],
    [409, { error: 'Só é possível aprovar candidaturas em análise.' }, 'Só é possível aprovar candidaturas em análise.'],
  ]) {
    reset();
    routes['GET /api/admin/dashboard'] = { status, body };
    let err = null;
    try { await adminApi.dashboard(); } catch (e) { err = e; }
    ok(err instanceof ApiError && err.status === status && err.message === expected, `erro ${status}: mensagem correta (${err && err.message})`);
  }
  ok(calls[0].init.credentials === 'include', 'chamadas enviam cookies de sessão (credentials: include)');

  // 2. Envio com chave de idempotência, reaproveitada no retry
  reset();
  routes['POST /api/whitelist/applications'] = { status: 201, body: { ok: true, protocol: 'CC-2026-AAAAAA', replayed: false } };
  const key = 'chave-de-teste-123456';
  const sent = await submitApplication({ a: 1 }, { idempotencyKey: key });
  ok(sent.protocol === 'CC-2026-AAAAAA', 'envio devolve protocolo da API');
  ok(calls[0].init.headers['Idempotency-Key'] === key, 'envio carrega a Idempotency-Key');
  ok(calls[0].init.credentials === 'include', 'envio com cookies');
  routes['POST /api/whitelist/applications'] = { status: 201, body: { ok: true } };
  let noProto = null; try { await submitApplication({}, {}); } catch (e) { noProto = e; }
  ok(noProto && /inesperada/.test(noProto.message), 'resposta sem protocolo nunca mostra sucesso');

  // 3. Painel do candidato: 401 mostra acesso restrito, sem dados
  reset();
  routes['GET /api/candidate/applications'] = { status: 401, body: { error: 'x' } };
  const cp = render(<MemoryRouter><CandidatePanelPage /></MemoryRouter>);
  await flush();
  ok(screen.queryByText(/Acesso restrito/), 'candidato sem sessão vê acesso restrito');
  ok(screen.queryByText(/Vincular Roblox/), 'mostra o botão de vínculo Roblox (desabilitado sem configuração)');
  cp.unmount(); cleanup();

  // 4. Painel do candidato: isolamento (só o que a API devolve; sem respostas nem IDs internos)
  reset();
  routes['GET /api/candidate/applications'] = { status: 200, body: { ok: true, applications: [
    { protocolo: 'CC-2026-MINHA01', status: 'reprovada', nome: 'Eu', personagem: 'Meu Personagem', enviada_em: '2026-12-10T12:00:00Z',
      motivo_reprovacao: 'Documentação incompleta', nova_tentativa_em: '2026-12-12T12:00:00Z',
      entrevista: { status: 'nao_agendada', agendada_para: null, resultado: null }, acesso: 'nao_liberado', historico: [{ acao: 'reprovada', para: 'reprovada', em: '2026-12-10T13:00:00Z' }] },
  ] } };
  const cp2 = render(<MemoryRouter><CandidatePanelPage /></MemoryRouter>);
  await flush();
  ok(screen.queryByText('CC-2026-MINHA01'), 'mostra o protocolo da própria candidatura');
  ok(screen.queryByText('Documentação incompleta'), 'mostra o motivo da reprovação');
  ok(screen.queryByText(/Nova tentativa a partir de/), 'mostra o prazo para nova tentativa');
  ok(!document.body.textContent.includes('scenario_') && !document.body.textContent.includes('discord_user_id'), 'não mostra respostas nem IDs internos');
  ok(!document.body.textContent.includes('Nota interna'), 'não mostra observações internas');
  cp2.unmount(); cleanup();

  // 5. Dashboard: erro 500 não inventa números
  reset();
  routes['GET /api/admin/dashboard'] = { status: 500, body: { error: 'x' } };
  const dash = render(<MemoryRouter><AdminDashboardPage /></MemoryRouter>);
  await flush();
  ok(screen.queryByText('Erro no servidor. Tente novamente em instantes.'), 'dashboard mostra erro 500 sem dados falsos');
  ok(!screen.queryByText('Em análise'), 'nenhum cartão aparece sem dados reais');
  dash.unmount(); cleanup();

  // 6. Detalhe: 25 respostas, observações e histórico vindos da API
  reset();
  routes['GET /api/admin/applications/:id'] = { status: 200, body: { ok: true, data: DETAIL } };
  const d1 = renderDetail();
  await flush();
  ok(screen.queryByText('Maria Teste'), 'detalhe mostra o nome da candidatura');
  const answerItems = document.querySelectorAll('.answers-item');
  ok(answerItems.length === 25, `mostra as 25 respostas (mostra ${answerItems.length})`);
  ok(screen.queryByText('Nota interna de teste'), 'mostra observações internas à equipe');
  d1.unmount(); cleanup();

  // 7. Aprovar exige confirmação; sem confirmar não há POST
  reset();
  routes['GET /api/admin/applications/:id'] = { status: 200, body: { ok: true, data: DETAIL } };
  routes['POST /api/admin/applications/:id/approve'] = { status: 200, body: { ok: true, data: { status: 'aprovada' } } };
  const d2 = renderDetail();
  await flush();
  fireEvent.click(screen.getByRole('button', { name: 'Aprovar' }));
  ok(screen.queryByRole('dialog'), 'aprovar abre diálogo de confirmação');
  ok(!calls.some((c) => c.method === 'POST'), 'nenhuma chamada antes da confirmação');
  fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
  ok(!calls.some((c) => c.method === 'POST'), 'cancelar não envia nada');
  fireEvent.click(screen.getByRole('button', { name: 'Aprovar' }));
  fireEvent.click(screen.getByRole('button', { name: 'Sim, aprovar' }));
  await flush();
  ok(calls.some((c) => c.method === 'POST' && c.url.endsWith('/approve')), 'confirmar envia a aprovação à API');
  d2.unmount(); cleanup();

  // 8. Reprovar exige motivo válido antes de liberar o botão de confirmação
  reset();
  routes['GET /api/admin/applications/:id'] = { status: 200, body: { ok: true, data: DETAIL } };
  routes['POST /api/admin/applications/:id/reject'] = { status: 200, body: { ok: true, data: { status: 'reprovada' } } };
  const d3 = renderDetail();
  await flush();
  fireEvent.click(screen.getByRole('button', { name: 'Reprovar' }));
  const confirmBtn = () => within(screen.getByRole('dialog')).getByRole('button', { name: 'Reprovar' });
  ok(confirmBtn().disabled, 'sem motivo, o botão de reprovar fica desabilitado');
  fireEvent.change(screen.getByLabelText('Motivo da reprovação'), { target: { value: 'ab' } });
  ok(confirmBtn().disabled, 'motivo com 2 caracteres não é aceito');
  fireEvent.change(screen.getByLabelText('Motivo da reprovação'), { target: { value: 'Documentação incompleta' } });
  ok(!confirmBtn().disabled, 'motivo válido habilita a confirmação');
  fireEvent.click(confirmBtn());
  await flush();
  const rej = calls.find((c) => c.url.endsWith('/reject'));
  ok(rej && JSON.parse(rej.init.body).reason === 'Documentação incompleta', 'reprovação envia o motivo à API');
  d3.unmount(); cleanup();

  // 9. Moderador tenta liberar acesso: 403 da API aparece como mensagem, nada é liberado na tela
  reset();
  routes['GET /api/admin/applications/:id'] = { status: 200, body: { ok: true, data: { ...DETAIL, application: { ...DETAIL.application, status: 'aprovada' } } } };
  routes['POST /api/admin/applications/:id/access/release'] = { status: 403, body: { error: 'x' } };
  const d4 = renderDetail();
  await flush();
  fireEvent.click(screen.getByRole('button', { name: 'Liberar acesso' }));
  fireEvent.click(screen.getByRole('button', { name: 'Sim, liberar' }));
  await flush();
  ok(screen.queryByText('Sua conta não tem permissão para esta ação.'), 'liberação sem nível superior mostra 403 da API');
  ok(screen.queryAllByText('Não liberado').length > 0, 'o badge de acesso não muda sem confirmação do backend');
  d4.unmount(); cleanup();

  // 10. Listas: estado vazio real, não dados inventados
  reset();
  routes['GET /api/admin/audit'] = { status: 200, body: { ok: true, data: { items: [], limit: 50, offset: 0 } } };
  const { default: AdminAuditPage } = await import('./src/pages/admin/AdminAuditPage.jsx');
  const au = render(<MemoryRouter><AdminAuditPage /></MemoryRouter>);
  await flush();
  ok(screen.queryByText('Nenhuma ação registrada ainda.'), 'histórico vazio mostra estado vazio');
  au.unmount(); cleanup();

  // 11. Demonstração: identificada, sem API e sem ações
  reset();
  const demo = render(<MemoryRouter><DemoAdminPage /></MemoryRouter>);
  ok(screen.queryByText('DEMONSTRAÇÃO'), 'demonstração está identificada');
  ok(screen.queryByText(/dados fictícios/), 'demonstração avisa que os dados são fictícios');
  ok(calls.length === 0, 'demonstração não chama a API');
  ok(document.querySelectorAll('button').length === 0, 'demonstração não tem botões de ação');
  demo.unmount(); cleanup();

  // 12. Regressão do formulário: a trava de envio continua e a chave é usada uma vez
  reset();
  routes['POST /api/whitelist/applications'] = { status: 201, body: { ok: true, protocol: 'CC-2026-FORM01', replayed: false } };
  const wl = render(<MemoryRouter><WhitelistPage /></MemoryRouter>);
  fireEvent.click(screen.getByText('Começar candidatura'));
  for (let s = 0; s < STEPS.length; s++) {
    for (const q of QUESTIONS.filter((x) => x.step === STEPS[s].id)) {
      const el = document.getElementById(`q-${q.id}`);
      if (q.type === 'checkbox') { if (!el.checked) fireEvent.click(el); continue; }
      if (q.type === 'select') { fireEvent.change(el, { target: { value: q.options[0] } }); continue; }
      const v = { roblox_id: '123456', discord_username: 'teste.user', age: '20', character_age: '22', full_name: 'Teste Silva' }[q.id] ?? 'a'.repeat(Math.max(q.minLength || 20, 20));
      fireEvent.change(el, { target: { value: v } });
    }
    fireEvent.click(screen.getByRole('button', { name: s === STEPS.length - 1 ? 'Revisar candidatura' : 'Próxima etapa' }));
  }
  const send = screen.getByRole('button', { name: 'Enviar candidatura' });
  fireEvent.click(send); fireEvent.click(send); fireEvent.click(send);
  await flush();
  const posts = calls.filter((c) => c.method === 'POST' && c.url.includes('/api/whitelist'));
  ok(posts.length === 1, `envio múltiplo gera 1 chamada (gerou ${posts.length})`);
  ok(posts[0] && /^wl-/.test(posts[0].init.headers['Idempotency-Key']), 'formulário envia Idempotency-Key');
  ok(await screen.findByText('CC-2026-FORM01'), 'protocolo da API aparece após sucesso');
  wl.unmount(); cleanup();

  console.log(fails ? `\n${fails} FALHA(S)` : '\nPAINÉIS OK');
  process.exit(fails ? 1 : 0);
}
main().catch((e) => { console.log('ERRO:', e.stack || e.message); process.exit(1); });
