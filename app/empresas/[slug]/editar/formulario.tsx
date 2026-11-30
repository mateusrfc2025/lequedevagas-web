"use client";

import { useActionState } from "react";
import { salvarEmpresa } from "./acoes";
import BotaoDeEnviar from "@/components/BotaoDeEnviar";
import Campo from "@/components/ui/Campo";
import AreaDeTexto from "@/components/ui/AreaDeTexto";
import { EstadoInicial } from "@/lib/tipos";
import type { Empresa } from "@/lib/tipos";

export default function FormularioDaEmpresa({ empresa }: { empresa: Empresa }) {
  const acaoComSlug = salvarEmpresa.bind(null, empresa.slug);
  const [estado, acaoDoForm] = useActionState(acaoComSlug, EstadoInicial);
  const { erros } = estado;

  // Antes do 1º envio: os dados da empresa. Depois: o que foi digitado.
  const v = estado === EstadoInicial ? empresa : { ...empresa, ...estado.valores };

  return (
    // key: os campos são recriados a cada resposta, então uma recusa
    // (ex.: 409) mostra de volta exatamente o que a pessoa digitou.
    <form
      key={JSON.stringify(v)}
      action={acaoDoForm}
      className="grid max-w-xl gap-4"
      noValidate
    >
      <Campo rotulo="Nome" name="nome" defaultValue={v.nome} erro={erros.nome} />
      <AreaDeTexto rotulo="Sobre" name="sobre" defaultValue={v.sobre} erro={erros.sobre} />
      <Campo rotulo="Site" name="site" type="url" defaultValue={v.site} erro={erros.site} />
      <div>
        <BotaoDeEnviar enviando="Salvando…">Salvar</BotaoDeEnviar>
      </div>
      {estado.mensagem && (
        <p
          role={estado.ok ? "status" : "alert"}
          className={`m-0 text-sm ${estado.ok ? "text-sucesso" : "text-erro"}`}
        >
          {estado.mensagem}
        </p>
      )}
    </form>
  );
}