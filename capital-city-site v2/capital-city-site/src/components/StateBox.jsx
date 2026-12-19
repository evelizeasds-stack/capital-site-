// Mostra carregamento, erro, vazio ou conteúdo. Erro 401 traz o aviso de acesso restrito.
export default function StateBox({ loading, error, empty, emptyText = 'Nada para mostrar por enquanto.', children }) {
  if (loading) {
    return <p className="state state-loading" role="status">Carregando...</p>;
  }
  if (error) {
    return (
      <div className="state state-error" role="alert">
        <p>{error.message}</p>
        {error.status === 401 && (
          <p className="state-hint">Entre com sua conta autorizada para continuar.</p>
        )}
      </div>
    );
  }
  if (empty) {
    return <p className="state state-empty">{emptyText}</p>;
  }
  return children;
}
