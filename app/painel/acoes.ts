
"use server";

import { updateTag } from "next/cache";
import { signOut } from "@/auth";
import { apagarPessoa, buscarCandidatura, apagarCandidatura } from "@/lib/api";
import { podeDesistir } from "@/lib/permissoes";
import { usuarioAtual } from "@/lib/sessao";
import type { Estado } from "@/lib/tipos";

export async function sair() {
  await signOut({ redirectTo: "/" });
}

/* (aula 10 · frente 3) Apagar a conta de QUEM ESTÁ NA SESSÃO. Não existe id
   no formulário, de propósito: não há o que trocar no DevTools. */
export async function apagarConta(estadoAnterior: Estado): Promise<Estado> {
  const quem = await usuarioAtual();
  if (!quem) {
    return {
      ok: false,
      erros: {},
      valores: {},
      mensagem: "Entre para apagar a sua conta.",
    };
  }

  // 409 para quem publicou vaga: a API explica, e a mensagem vai para a tela.
  const gravou = await apagarPessoa(quem.id);
  if (!gravou.ok) {
    return { ok: false, erros: {}, valores: {}, mensagem: gravou.mensagem };
  }

  updateTag("candidaturas");
  // O crachá ainda diz o id de quem não existe mais: sair é a última coisa.
  await signOut({ redirectTo: "/" });
  return { ok: true, erros: {}, valores: {} };
}

/* (aula 10 · frente 4) Desistir: só da PRÓPRIA candidatura. O id vem do .bind,
   e a ação pergunta à API de quem ela é antes de apagar. */
export async function desistir(id: string, estadoAnterior: Estado): Promise<Estado> {
  const [quem, candidatura] = await Promise.all([usuarioAtual(), buscarCandidatura(id)]);
  if (!candidatura || !podeDesistir(quem, candidatura)) {
    return { ok: false, erros: {}, valores: {}, mensagem: "Só quem se candidatou pode desistir." };
  }

  const gravou = await apagarCandidatura(candidatura.id);
  if (!gravou.ok) return { ok: false, erros: {}, valores: {}, mensagem: gravou.mensagem };

  updateTag("candidaturas");
  return { ok: true, erros: {}, valores: {} };
}
