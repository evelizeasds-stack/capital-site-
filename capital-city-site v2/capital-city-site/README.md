# CAPITAL CITY | Site da Whitelist

Site em React da whitelist da CAPITAL CITY. Independente do Base44.

## Estado atual

Pronto:
- Página inicial com logo, apresentação e botão "Iniciar Whitelist"
- Formulário de 25 perguntas em 5 etapas, com barra de progresso
- Validação de obrigatórios por etapa
- Revisão final com edição por etapa
- Tela de confirmação que exibe **somente** o protocolo devolvido pela API

Pendente (depende do backend):
- Rota `POST /api/whitelist/applications` no bot. Enquanto ela não existir, o envio mostra
  a mensagem de indisponibilidade e os dados continuam preenchidos.
- Login oficial com Discord e Roblox (OAuth). Os botões exibem um aviso, sem simular login.
- Painel do candidato e painel administrativo (dependem do login).

## Rodar localmente

```bash
npm install
npm run dev
```

O Vite encaminha `/api` para `http://localhost:3000`, onde roda o bot.

## Variáveis de ambiente

| Variável | Uso |
|---|---|
| `VITE_API_URL` | URL pública da API no Railway, sem barra final. Vazio em desenvolvimento. |

Nunca coloque tokens ou senhas em variáveis `VITE_*`: elas ficam visíveis no navegador.

## Publicar na Vercel

1. Suba esta pasta para um repositório no GitHub (sem `.env`).
2. Na Vercel: **Add New Project** e selecione o repositório.
3. Framework: Vite. Comando de build: `npm run build`. Pasta de saída: `dist`.
4. Em **Environment Variables**, defina `VITE_API_URL` com a URL pública da API no Railway.
5. `vercel.json` já faz a reescrita para que as rotas `/whitelist` e `/painel` funcionem ao recarregar.

## Ligar o site à API no Railway

No serviço do bot, defina `ALLOWED_ORIGIN` com a URL final do site na Vercel
(exemplo: `https://capitalcity.vercel.app`). Sem isso, o navegador bloqueia as chamadas.

## Onde mudar as perguntas

Edite `src/config/questions.js`. Cada pergunta tem `id`, `step`, `label`, `type` e regras
(`required`, `minLength`, `maxLength`, `min`, `max`, `pattern`, `options`).
Os ids `full_name`, `age`, `character_name`, `roblox_id` e `discord_username` são obrigatórios
no contrato com a API.

## Estrutura

```
src/
├── App.jsx                 rotas
├── config/                 textos do site, perguntas e etapas
├── hooks/                  estado do formulário
├── lib/                    validação, montagem do payload e cliente da API
├── components/             layout, fundo, campos, barra de progresso e botões de login
├── pages/                  início, whitelist, painel do candidato e 404
└── styles/global.css       tema noturno
```

## Painéis (Fase 3)

- **Área administrativa** em `/admin`: resumo, candidaturas (lista, busca, filtros), detalhe com as 25 respostas, observações, histórico, decisões com confirmação, entrevista e acesso. Consome as rotas reais de `/api/admin/*`.
- **Painel do candidato** em `/painel`: dados da API de `/api/candidate/applications`. Sem sessão, mostra acesso restrito.
- **Demonstração** em `/demo/admin`: dados fictícios, sem login e sem ações. Está identificada na tela.

### Limitações conhecidas

- O login OAuth ainda não existe. Sem sessão, os painéis mostram acesso restrito.
- O backend não informa o nível do usuário logado. A interface mostra as ações e exibe o 403 que a API devolver.
- Não há nível "proprietário" no backend.
- Não há cancelamento de inscrição pelo candidato na API.
- Cookies entre domínios (Vercel e Railway) exigem `Access-Control-Allow-Credentials` no backend, que ainda não está configurado.

### Testes de interface

```bash
npm install --no-save jsdom@24 @testing-library/react@16 @testing-library/dom@10
npx esbuild tests/ui/panels-entry.jsx --bundle --platform=node --format=cjs --jsx=automatic --loader:.js=jsx --outfile=tests/ui/panels.cjs --external:jsdom
node tests/ui/panels.cjs
```
