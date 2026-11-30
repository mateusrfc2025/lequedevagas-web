"use client";

import { useActionState } from "react";
import BotaoDeEnviar from "@/components/BotaoDeEnviar";
import Campo from "@/components/ui/Campo";
import Selecao from "@/components/ui/Selecao";
import AreaDeTexto from "@/components/ui/AreaDeTexto";
import { EstadoInicial } from "@/lib/tipos";
import type { Estado, Vaga } from "@/lib/tipos";

const AREAS = ["Front-end", "Back-end", "Mobile", "Dados", "Design", "QA"];
const SENIORIDADES = ["Estágio", "Júnior", "Pleno", "Sênior"];

type Props = {
  acao: (estadoAnterior: Estado, dados: FormData) => Promise<Estado>;
  vaga?: Vaga;
  botao: string;
  enviando: string;
};

/** Converte a vaga em textos, do jeito que o formulário manda. */
function valoresDa(vaga?: Vaga): Record<string, string> {
  if (!vaga) return {};
  return {
    titulo: vaga.titulo,
    area: vaga.area,
    senioridade: vaga.senioridade,
    local: vaga.local,
    descricao: vaga.descricao,
    ...(vaga.aceitaIniciante ? { aceitaIniciante: "on" } : {}),
  };
}

/** Garante que o valor atual aparece na lista, mesmo que não seja uma das opções. */
function opcoesCom(lista: string[], atual?: string) {
  return atual && !lista.includes(atual) ? [...lista, atual] : lista;
}

export default function FormularioDeVaga({ acao, vaga, botao, enviando }: Props) {
  const [estado, acaoDoForm] = useActionState(acao, EstadoInicial);

  // Antes do 1º envio: os dados da vaga. Depois de uma recusa: o que foi digitado.
  const v = estado === EstadoInicial ? valoresDa(vaga) : estado.valores;
  const { erros } = estado;

  return (
    // key: a cada resposta os campos são recriados com os valores certos
    // (sem isso, o React 19 volta o checkbox ao valor inicial).
    <form key={JSON.stringify(v)} action={acaoDoForm} className="grid max-w-xl gap-4" noValidate>
      <Campo rotulo="Título" name="titulo" defaultValue={v.titulo} erro={erros.titulo} />

      <Selecao rotulo="Área" name="area" defaultValue={v.area ?? ""} erro={erros.area}>
        <option value="">Selecione a área</option>
        {opcoesCom(AREAS, v.area).map((area) => (
          <option key={area} value={area}>
            {area}
          </option>
        ))}
      </Selecao>

      <Selecao
        rotulo="Senioridade"
        name="senioridade"
        defaultValue={v.senioridade ?? ""}
        erro={erros.senioridade}
      >
        <option value="">Selecione a senioridade</option>
        {opcoesCom(SENIORIDADES, v.senioridade).map((nivel) => (
          <option key={nivel} value={nivel}>
            {nivel}
          </option>
        ))}
      </Selecao>

      <Campo rotulo="Local" name="local" defaultValue={v.local} erro={erros.local} />

      <AreaDeTexto
        rotulo="Descrição da vaga"
        name="descricao"
        defaultValue={v.descricao}
        erro={erros.descricao}
      />

      <label className="flex w-fit items-center gap-2">
        <input
          type="checkbox"
          name="aceitaIniciante"
          defaultChecked={v.aceitaIniciante === "on"}
          className="size-4 accent-principal"
        />
        Aceita quem está começando
      </label>

      <div>
        <BotaoDeEnviar enviando={enviando}>{botao}</BotaoDeEnviar>
      </div>

      {estado.mensagem && (
        <p role="alert" className="m-0 text-sm text-erro">
          {estado.mensagem}
        </p>
      )}
    </form>
  );
}