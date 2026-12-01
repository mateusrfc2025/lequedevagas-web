import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { buscarVagaPorId } from "@/lib/api";
import { usuarioAtual } from "@/lib/sessao";
import { podeEditarVaga } from "@/lib/permissoes";
import FormularioDeVaga from "@/components/FormularioDeVaga";
import BotaoDeApagar from "@/components/BotaoDeApagar";
import { apagar, editarVaga } from "./acoes";

export const metadata: Metadata = {
  title: "Editar vaga · Leque de Vagas",
};

export default async function EditarVaga({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [quem, vaga] = await Promise.all([usuarioAtual(), buscarVagaPorId(id)]);

  if (!quem) redirect("/entrar");
  if (!vaga) notFound();

  if (!podeEditarVaga(quem, vaga)) {
    return (
      <section>
        <h1>Editar vaga</h1>
        <p>Só quem publicou esta vaga pode editar.</p>
        <p>
          <Link href={`/vagas/${vaga.id}`}>← voltar para a vaga</Link>
        </p>
      </section>
    );
  }

  return (
    <section>
      <h1>Editar “{vaga.titulo}”</h1>

      <FormularioDeVaga
        acao={editarVaga.bind(null, vaga.id)}
        vaga={vaga}
        botao="Salvar alterações"
        enviando="Salvando…"
      />

      <div className="mt-8">
        <BotaoDeApagar
          acao={apagar.bind(null, vaga.id)}
          pergunta={`Apagar "${vaga.titulo}"? As candidaturas dela vão junto.`}
          enviando="Apagando…"
        >
          Apagar a vaga
        </BotaoDeApagar>
      </div>
    </section>
  );
}