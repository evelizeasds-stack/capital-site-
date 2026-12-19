import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <section className="panel-page">
      <h1>Página não encontrada</h1>
      <p>O endereço que você acessou não existe.</p>
      <Link to="/" className="btn btn-secondary">Voltar ao início</Link>
    </section>
  );
}
