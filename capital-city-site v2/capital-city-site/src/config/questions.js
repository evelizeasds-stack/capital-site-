// Proposta de perguntas da whitelist: 25 perguntas em 5 etapas.
// Revise os textos antes de publicar. Para mudar uma pergunta, edite só este arquivo.
// Os ids de identificação (full_name, age, character_name, roblox_id, discord_username)
// são enviados também no nível principal do payload, para o backend.

export const STEPS = [
  { id: 'identificacao', title: 'Identificação', description: 'Seus dados para contato e confirmação.' },
  { id: 'personagem', title: 'Personagem', description: 'Conte quem é o seu personagem.' },
  { id: 'experiencia', title: 'Experiência', description: 'Sua vivência com roleplay e regras.' },
  { id: 'cenarios', title: 'Cenários de RP', description: 'Como você agiria em situações do dia a dia.' },
  { id: 'compromisso', title: 'Compromisso', description: 'Disponibilidade e acordos com a comunidade.' },
];

const DISCORD_PATTERN = /^[a-z0-9_.]{2,32}$/i;
const ROBLOX_ID_PATTERN = /^\d{1,20}$/;

export const QUESTIONS = [
  // Etapa 1: Identificação
  { id: 'full_name', step: 'identificacao', label: 'Nome completo', type: 'text', required: true, minLength: 3, maxLength: 80 },
  { id: 'age', step: 'identificacao', label: 'Sua idade (mínimo 14 anos)', type: 'number', required: true, min: 14, max: 99 },
  {
    id: 'roblox_id', step: 'identificacao', label: 'ID do seu usuário no Roblox (somente números)', type: 'text', required: true,
    pattern: ROBLOX_ID_PATTERN, patternMessage: 'Use apenas números, sem espaços.',
  },
  {
    id: 'discord_username', step: 'identificacao', label: 'Seu usuário no Discord', type: 'text', required: true,
    pattern: DISCORD_PATTERN, patternMessage: 'Use de 2 a 32 letras, números, pontos ou underscores.',
  },
  {
    id: 'timezone', step: 'identificacao', label: 'Seu fuso horário', type: 'select', required: true,
    options: ['Brasília (UTC-3)', 'Amazônia (UTC-4)', 'Fernando de Noronha (UTC-2)', 'Outro'],
  },

  // Etapa 2: Personagem
  { id: 'character_name', step: 'personagem', label: 'Nome do personagem', type: 'text', required: true, minLength: 3, maxLength: 60 },
  { id: 'character_age', step: 'personagem', label: 'Idade do personagem', type: 'number', required: true, min: 14, max: 99 },
  { id: 'character_job', step: 'personagem', label: 'Profissão ou função do personagem', type: 'text', required: true, minLength: 2, maxLength: 60 },
  {
    id: 'character_background', step: 'personagem', label: 'História resumida do personagem', type: 'textarea', required: true,
    minLength: 150, maxLength: 1500, hint: 'Entre 150 e 1500 caracteres.',
  },
  {
    id: 'character_motivation', step: 'personagem', label: 'Por que seu personagem está na cidade?', type: 'textarea', required: true,
    minLength: 50, maxLength: 600,
  },

  // Etapa 3: Experiência
  {
    id: 'rp_experience', step: 'experiencia', label: 'Você já jogou roleplay antes?', type: 'select', required: true,
    options: ['Não', 'Sim, menos de 1 ano', 'Sim, de 1 a 3 anos', 'Sim, mais de 3 anos'],
  },
  { id: 'rp_servers', step: 'experiencia', label: 'Em quais servidores ou comunidades você já participou? (opcional)', type: 'textarea', required: false, maxLength: 500 },
  {
    id: 'rdm_explanation', step: 'experiencia', label: 'Explique com suas palavras o que é RDM (Random Deathmatch).', type: 'textarea', required: true,
    minLength: 30, maxLength: 500,
  },
  {
    id: 'metagaming_explanation', step: 'experiencia', label: 'Explique o que é metagaming e por que ele não é permitido.', type: 'textarea', required: true,
    minLength: 30, maxLength: 500,
  },
  {
    id: 'how_found', step: 'experiencia', label: 'Como você conheceu a CAPITAL CITY?', type: 'select', required: true,
    options: ['Discord', 'Roblox', 'Indicação de amigo', 'Redes sociais', 'Outro'],
  },

  // Etapa 4: Cenários de RP
  {
    id: 'scenario_police', step: 'cenarios', label: 'Um policial aborda seu personagem por excesso de velocidade. Como ele reage?', type: 'textarea', required: true,
    minLength: 40, maxLength: 600,
  },
  {
    id: 'scenario_robbery', step: 'cenarios', label: 'Seu personagem presencia um assalto. O que ele faz?', type: 'textarea', required: true,
    minLength: 40, maxLength: 600,
  },
  {
    id: 'scenario_injury', step: 'cenarios', label: 'Seu personagem sofre um acidente grave. Como você interpreta a situação?', type: 'textarea', required: true,
    minLength: 40, maxLength: 600,
  },
  {
    id: 'scenario_conflict', step: 'cenarios', label: 'Você discorda de outro jogador numa situação. Como resolve sem sair do personagem?', type: 'textarea', required: true,
    minLength: 40, maxLength: 600,
  },
  {
    id: 'scenario_loss', step: 'cenarios', label: 'Como seu personagem lida com a perda de bens ou de um emprego dentro do jogo?', type: 'textarea', required: true,
    minLength: 40, maxLength: 600,
  },

  // Etapa 5: Compromisso
  {
    id: 'weekly_hours', step: 'compromisso', label: 'Quantas horas por semana você pode dedicar à cidade?', type: 'select', required: true,
    options: ['Menos de 5 horas', 'De 5 a 10 horas', 'De 10 a 20 horas', 'Mais de 20 horas'],
  },
  {
    id: 'has_microphone', step: 'compromisso', label: 'Você tem microfone funcional para a entrevista por voz?', type: 'select', required: true,
    options: ['Sim', 'Não'],
  },
  {
    id: 'accept_voice_interview', step: 'compromisso', label: 'Aceito participar de entrevista por voz no Discord. Se eu não puder comparecer no horário marcado, posso pedir reagendamento.', type: 'checkbox', required: true,
  },
  {
    id: 'accept_manual_review', step: 'compromisso', label: 'Entendo que nenhuma candidatura é aprovada automaticamente e que a decisão é manual.', type: 'checkbox', required: true,
  },
  { id: 'comments', step: 'compromisso', label: 'Algo mais que a equipe deveria saber? (opcional)', type: 'textarea', required: false, maxLength: 500 },
];
