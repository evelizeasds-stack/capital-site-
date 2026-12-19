import { useEffect, useState } from 'react';
import { apiRequest } from '../lib/api.js';

const API_BASE = (import.meta.env?.VITE_API_URL ?? '').replace(/\/$/, '');

// Botões de login reais. O backend informa se cada provedor está configurado.
// Sem configuração, os botões ficam desabilitados e nada é simulado.
export default function OAuthButtons() {
  const [providers, setProviders] = useState(null);
  const [checkError, setCheckError] = useState(false);

  useEffect(() => {
    let active = true;
    apiRequest('GET', '/api/auth/providers')
      .then((res) => { if (active) setProviders(res.data); })
      .catch(() => { if (active) setCheckError(true); });
    return () => { active = false; };
  }, []);

  const go = (path) => {
    window.location.assign(`${API_BASE}${path}`);
  };

  const discordReady = Boolean(providers?.discord);
  const robloxReady = Boolean(providers?.roblox);

  return (
    <div className="oauth">
      <div className="oauth-buttons">
        <button type="button" className="btn btn-secondary" disabled={!discordReady} onClick={() => go('/api/auth/discord/start?purpose=candidate_login')}>
          Entrar com Discord
        </button>
        <button type="button" className="btn btn-secondary" disabled={!robloxReady} onClick={() => go('/api/auth/roblox/start')}>
          Vincular Roblox (após entrar com Discord)
        </button>
      </div>
      {checkError && <p className="notice notice-error" role="alert">Não foi possível verificar os logins agora.</p>}
      {providers && (!discordReady || !robloxReady) && (
        <p className="notice">Login ainda não configurado neste ambiente. Quando as credenciais oficiais estiverem definidas, os botões serão liberados.</p>
      )}
    </div>
  );
}
