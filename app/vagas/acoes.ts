"use server";

import { updateTag } from "next/cache";
import { EsquemaDeArquivar } from "@/lib/esquemas";
import { arquivarVaga, buscarVagaPorId, desarquivarVaga } from "@/lib/api";
import { podeArquivar } from "@/lib/permissoes";
import { usuarioAtual } from "@/lib/sessao";

// Sem useActionState: não tem erro para mostrar, então recebe só o FormData.
// O id vem de um campo escondido, que dá para trocar no DevTools.
// Por isso a ação busca a vaga NA API e confere o dono antes de gravar.

export async function arquivar(dados: FormData) {
  const analise = EsquemaDeArquivar.safeParse(Object.fromEntries(dados));
  if (!analise.success) return;

  const [quem, vaga] = await Promise.all([
    usuarioAtual(),
    buscarVagaPorId(analise.data.id),
  ]);
  if (!vaga || !podeArquivar(quem, vaga)) return;

  await arquivarVaga(vaga.id);
  updateTag("vagas");
}

/** Frente 1 (aula 10): o caminho de volta. Quem pode arquivar, pode desarquivar. */
export async function desarquivar(dados: FormData) {
  const analise = EsquemaDeArquivar.safeParse(Object.fromEntries(dados));
  if (!analise.success) return;

  const [quem, vaga] = await Promise.all([
    usuarioAtual(),
    buscarVagaPorId(analise.data.id),
  ]);
  if (!vaga || !podeArquivar(quem, vaga)) return;

  await desarquivarVaga(vaga.id);
  updateTag("vagas");
}