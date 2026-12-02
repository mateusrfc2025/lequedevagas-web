
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { usuarioAtual, type Quem } from "@/lib/sessao";
import {
  buscarEmpresa,
  listarArquivadasDoAutor,
  listarCandidaturasDe,
  listarVagasDoAutor,
} from "@/lib/api";
import BotaoDeEnviar from "@/components/BotaoDeEnviar";
import BotaoDeApagar from "@/components/BotaoDeApagar";
import { apagarConta, sair, desistir } from "./acoes";
import { arquivar, desarquivar } from "@/app/vagas/acoes";
import { apagar } from "@/app/vagas/[id]/editar/acoes";


export const metadata: Metadata = { title: "Minha área · Leque de Vagas" };

const CARTAO = "rounded-xl border border-borda transition-colors hover:border-borda-campo";
const LINK_DO_CARTAO = "block px-4 py-3.5 no-underline";

export default async function Painel() {
  const quem = await usuarioAtual();
  if (!quem) redirect("/entrar");

  return (
    <section>
      <h1>Olá, {quem.nome}</h1>

      {quem.papel === "empresa" ? (
        <PainelDaEmpresa quem={quem} />
      ) : (
        <PainelDaCandidata quem={quem} />
      )}

      <form action={sair} className="mt-8">
        <BotaoDeEnviar variante="secundario" enviando="Saindo...">
          Sair
        </BotaoDeEnviar>
      </form>

      {/* Frente 3 · aula 10 */}
      <h2>Apagar a conta</h2>
      <p>A conta some, e as suas candidaturas vão junto. Não tem volta.</p>
      <BotaoDeApagar
        acao={apagarConta}
        pergunta="Apagar a sua conta? As suas candidaturas vão junto."
        enviando="Apagando…"
      >
        Apagar a minha conta
      </BotaoDeApagar>
    </section>
  );
}

async function PainelDaEmpresa({ quem }: { quem: Quem }) {
  // GET /vagas?autor={id}: as abertas. Com &arquivada=true: as arquivadas.
  const [empresa, vagas, arquivadas] = await Promise.all([
    quem.empresaSlug ? buscarEmpresa(quem.empresaSlug) : undefined,
    listarVagasDoAutor(quem.id),
    listarArquivadasDoAutor(quem.id),
  ]);

  return (
    <>
      <p className="text-sm text-suave">
        Você publica pela {empresa?.nome ?? quem.empresaSlug} ·{" "}
        <Link href={`/empresas/${quem.empresaSlug}/editar`} className="text-principal">
          editar o perfil
        </Link>
      </p>

      <h2>Suas vagas</h2>
      {vagas.length === 0 ? (
        <p>
          Nenhuma vaga aberta publicada por você.{" "}
          <Link href="/vagas/nova">Publicar uma vaga</Link>
        </p>
      ) : (
        <ul className="grid gap-3">
          {vagas.map((vaga) => (
            <li
              key={vaga.id}
              className={`${CARTAO} flex flex-wrap items-center justify-between gap-2 pr-4`}
            >
              <Link href={`/vagas/${vaga.id}`} className={LINK_DO_CARTAO}>
                <span className="font-semibold">{vaga.titulo}</span>
                <span className="block text-sm text-suave">
                  {vaga.area} · {vaga.local}
                </span>
              </Link>

              <div className="flex flex-wrap items-start gap-2 pb-3.5 sm:pb-0">
                <Link
                  href={`/vagas/${vaga.id}/editar`}
                  className="editar self-center px-2 text-principal"
                >
                  Editar
                </Link>

                <form action={arquivar}>
                  <input type="hidden" name="id" value={vaga.id} />
                  <BotaoDeEnviar variante="secundario" enviando="Arquivando…">
                    Arquivar
                  </BotaoDeEnviar>
                </form>

                {/* Frente 2: a MESMA ação da página de editar. */}
                <BotaoDeApagar
                  acao={apagar.bind(null, vaga.id)}
                  pergunta={`Apagar "${vaga.titulo}"? As candidaturas dela vão junto.`}
                  enviando="Apagando…"
                >
                  Apagar
                </BotaoDeApagar>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* Frente 1: o caminho de volta do arquivar. */}
      {arquivadas.length > 0 && (
        <>
          <h2>Arquivadas</h2>
          <ul className="lista arquivadas">
            {arquivadas.map((vaga) => (
              <li
                key={vaga.id}
                className={`cartao ${CARTAO} flex flex-wrap items-center justify-between gap-2 px-4 py-3.5`}
              >
                <span>{vaga.titulo}</span>
                <form action={desarquivar}>
                  <input type="hidden" name="id" value={vaga.id} />
                  <BotaoDeEnviar variante="secundario" enviando="Desarquivando…">
                    Desarquivar
                  </BotaoDeEnviar>
                </form>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}

async function PainelDaCandidata({ quem }: { quem: Quem }) {
  const candidaturas = await listarCandidaturasDe(quem.id);

  return (
    <>
      <h2>Suas candidaturas</h2>
      {candidaturas.length === 0 ? (
        <p>
          Você ainda não se candidatou a nenhuma vaga.{" "}
          <Link href="/vagas">Ver as vagas</Link>
        </p>
      ) : (
        <ul className="grid gap-3">
          {candidaturas.map((c) => (
            <li key={c.id} className={CARTAO}>
              {c.vaga ? (
                <Link href={`/vagas/${c.vaga.id}`} className={LINK_DO_CARTAO}>
                  <span className="font-semibold">{c.vaga.titulo}</span>
                  <span className="block text-sm text-suave">
                    {c.vaga.empresa} · enviada em{" "}
                    {new Date(c.enviadaEm).toLocaleDateString("pt-BR")}
                  </span>
                </Link>
              ) : (
                <div className={LINK_DO_CARTAO}>
                  <span className="font-semibold">Vaga indisponível</span>
                  <span className="block text-sm text-suave">
                    enviada em {new Date(c.enviadaEm).toLocaleDateString("pt-BR")}
                  </span>
                </div>
              )}

              {/* Frente 4 · aula 10 */}
              <BotaoDeApagar
                acao={desistir.bind(null, c.id)}
                pergunta={`Desistir da candidatura${c.vaga ? ` a "${c.vaga.titulo}"` : ""}?`}
                enviando="Desistindo…"
              >
                Desistir
              </BotaoDeApagar>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
