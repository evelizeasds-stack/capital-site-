import { Link } from 'react-router-dom';
import { SITE_NAME } from '../config/site.js';

export default function HomePage() {
  return (
    <section className="hero">
      <div className="hero-logo" aria-hidden="true">CC</div>
      <h1 className="hero-title">{SITE_NAME}</h1>
      <p className="hero-text">
        Uma cidade de roleplay em preparação para a inauguração. A entrada é feita por whitelist
        oficial: você preenche o formulário, a equipe analisa cada candidatura manualmente e
        nenhuma aprovação acontece de forma automática.
      </p>
      <Link to="/whitelist" className="btn btn-primary btn-large">Iniciar Whitelist</Link>
    </section>
  );
}
