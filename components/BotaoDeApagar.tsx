"use client";

import { useActionState } from "react";
import BotaoDeEnviar from "@/components/BotaoDeEnviar";
import { EstadoInicial } from "@/lib/tipos";
import type { Estado } from "@/lib/tipos";

type Props = {
  acao: (estadoAnterior: Estado) => Promise<Estado>;
  pergunta: string;
  enviando: string;
  children: React.ReactNode;
};

export default function BotaoDeApagar({ acao, pergunta, enviando, children }: Props) {
  const [estado, acaoDoForm] = useActionState(acao, EstadoInicial);

  return (
    <form
      action={acaoDoForm}
      className="apagar"
      onSubmit={(evento) => {
        // Conveniência: a proteção de verdade está na ação.
        if (!confirm(pergunta)) evento.preventDefault();
      }}
    >
      <BotaoDeEnviar variante="perigo" enviando={enviando}>
        {children}
      </BotaoDeEnviar>
      {estado.mensagem && (
        <p role="alert" className="m-0 mt-1 text-sm text-erro">
          {estado.mensagem}
        </p>
      )}
    </form>
  );
}