import DemoBanner from '../components/DemoBanner.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import CityBackground from '../components/CityBackground.jsx';
import { DEMO_DASHBOARD, DEMO_APPLICATIONS } from '../demo/fixtures.js';
import { formatDate } from '../lib/format.js';

// Demonstração visual do painel. Sem chamadas à API, sem login e sem ações.
export default function DemoAdminPage() {
  const t = DEMO_DASHBOARD.totals;
  const cards = [
    ['Em análise', t.em_analise], ['Aprovadas', t.aprovadas], ['Reprovadas', t.reprovadas],
    ['Entrevistas agendadas', t.entrevistas_pendentes], ['Entrevistas realizadas', t.entrevistas_realizadas],
    ['Acesso aguardando', t.acesso_aguardando],
  ];
  return (
    <div className="app admin-app">
      <CityBackground />
      <header className="topbar">
        <span className="brand-name">CAPITAL CITY · Demonstração</span>
      </header>
      <main className="site-main admin-main">
        <DemoBanner />
        <section className="admin-page">
          <h1>Resumo (demonstração)</h1>
          <div className="stat-grid">
            {cards.map(([label, value]) => (
              <div className="stat-card" key={label}><span className="stat-value">{value}</span><span className="stat-label">{label}</span></div>
            ))}
          </div>
          <h2>Candidaturas (fictícias)</h2>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Protocolo</th><th>Nome</th><th>Enviada em</th><th>Situação</th><th>Entrevista</th><th>Acesso</th></tr></thead>
              <tbody>
                {DEMO_APPLICATIONS.map((a) => (
                  <tr key={a.id}>
                    <td>{a.protocol}</td><td>{a.full_name}</td><td>{formatDate(a.submitted_at)}</td>
                    <td><StatusBadge value={a.status} /></td><td><StatusBadge value={a.interview_status} /></td><td><StatusBadge value={a.access_status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
