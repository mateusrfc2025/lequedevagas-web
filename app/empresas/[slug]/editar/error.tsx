"use client"; // obrigatório: telas de erro rodam no navegador

export default function ErroDoPerfil({
  reset,
  retry,
}: {
  error: Error & { digest?: string };
  reset?: () => void;
  retry?: () => void;
}) {
  return (
    <div className="aviso">
      <h2>Não foi possível salvar o perfil</h2>
      <p>O servidor da API está instável. Tente de novo em instantes.</p>
      <button type="button" onClick={() => (retry ?? reset)?.()}>
        Tentar de novo
      </button>
    </div>
  );
}