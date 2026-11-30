"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { EsquemaDaVaga } from "@/lib/esquemas";
import { porCampo, valoresDe } from "@/lib/formulario";
import { apagarVaga, buscarVagaPorId, trocarVaga } from "@/lib/api";
import { usuarioAtual } from "@/lib/sessao";
import { podeEditarVaga } from "@/lib/permissoes";
import type { Estado } from "@/lib/tipos";

// O id chega pelo .bind, mas a ação NÃO confia nele:
// busca a vaga na API e confere o dono a cada pedido.

export async function editarVaga(
  id: string,
  estadoAnterior: Estado,
  dados: FormData,
): Promise<Estado> {
  const valores = valoresDe(dados);

  const [quem, vaga] = await Promise.all([usuarioAtual(), buscarVagaPorId(id)]);

  if (!vaga) {
    return { ok: false, erros: {}, valores, mensagem: "Esta vaga não existe mais." };
  }
  if (!podeEditarVaga(quem, vaga)) {
    return { ok: false, erros: {}, valores, mensagem: "Só quem publicou esta vaga pode editar." };
  }

  const analise = EsquemaDaVaga.safeParse(Object.fromEntries(dados));
  if (!analise.success) {
    return { ok: false, erros: porCampo(analise.error), valores };
  }

  // A empresa vem da VAGA: editar nunca muda de quem ela é.
  const gravou = await trocarVaga(vaga.id, {
    ...analise.data,
    empresaSlug: vaga.empresaSlug,
  });

  if (!gravou.ok) {
    return { ok: false, erros: gravou.erros, valores, mensagem: gravou.mensagem };
  }

  updateTag("vagas");
  redirect(`/vagas/${vaga.id}`);
}

export async function apagar(id: string, estadoAnterior: Estado): Promise<Estado> {
  const [quem, vaga] = await Promise.all([usuarioAtual(), buscarVagaPorId(id)]);

  if (!vaga) {
    return { ok: false, erros: {}, valores: {}, mensagem: "Esta vaga não existe mais." };
  }
  if (!podeEditarVaga(quem, vaga)) {
    return { ok: false, erros: {}, valores: {}, mensagem: "Só quem publicou esta vaga pode apagar." };
  }

  const gravou = await apagarVaga(vaga.id);
  if (!gravou.ok) {
    return { ok: false, erros: {}, valores: {}, mensagem: gravou.mensagem };
  }

  // As candidaturas da vaga foram junto.
  updateTag("vagas");
  updateTag("candidaturas");
  redirect("/painel");
}