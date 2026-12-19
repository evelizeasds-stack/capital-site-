// Identifica claramente que a tela usa dados fictícios e não faz autenticação.
export default function DemoBanner() {
  return (
    <div className="demo-banner" role="note">
      <strong>DEMONSTRAÇÃO</strong> — dados fictícios, sem login e sem ações reais. A área administrativa verdadeira exige login oficial, que ainda não está disponível.
    </div>
  );
}
