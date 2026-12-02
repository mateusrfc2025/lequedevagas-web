
import type { Quem } from "@/lib/sessao";

/** Publicar vaga: só quem fala por uma empresa. */
export function podePublicar(
  quem: Quem | null,
): quem is Quem & { empresaSlug: string } {
  return quem?.papel === "empresa" && typeof quem.empresaSlug === "string";
}

/** Editar o perfil de uma empresa: só quem fala por ELA. */
export function podeEditarEmpresa(quem: Quem | null, slug: string): boolean {
  return quem?.papel === "empresa" && quem.empresaSlug === slug;
}

/** Desistir de uma candidatura: só a pessoa que se candidatou. (aula 10 · frente 4) */
export function podeDesistir(quem: Quem | null, candidatura: { pessoaId: string | null }): boolean {
  return quem !== null && candidatura.pessoaId === quem.id;
}

/** Arquivar (e desarquivar) vaga: só quem publicou. */
export function podeArquivar(
  quem: Quem | null,
  vaga: { autorId: string | null } | null,
): boolean {
  return (
    quem?.papel === "empresa" &&
    vaga !== null &&
    vaga.autorId === quem.id
  );
}

/** Editar e apagar uma vaga: a MESMA regra do arquivar. (aula 10) */
export function podeEditarVaga(
  quem: Quem | null,
  vaga: { autorId: string | null } | null,
): boolean {
  return podeArquivar(quem, vaga);
}

export function podeCandidatar(quem: Quem | null): quem is Quem {
  return quem?.papel === "candidata";
}
