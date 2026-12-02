
import type {
  Vaga,
  VagaNova,
  Empresa,
  Pessoa,
  Candidatura,
  CandidaturaComVaga,
  Numeros,
} from "./tipos";

// Não é segredo e é igual em todo ambiente: por isso não vai pro .env.
const API =
  "https://aulas.umlequedetecnologia.com.br/api/leque-de-vagas/equipe/lequedevagas-web";

// ─── AJUDANTES ───

/** GET. 404 → undefined. Outro erro → exceção (vai pro error.tsx). */
async function ler<T>(
  caminho: string,
  etiqueta: string | null,
): Promise<T | undefined> {
  const resposta = await fetch(
    `${API}${caminho}`,
    etiqueta
      ? { next: { revalidate: 60, tags: [etiqueta] } }
      : { cache: "no-store" },
  );

  if (resposta.status === 404) return undefined;
  if (!resposta.ok) {
    throw new Error(`API respondeu ${resposta.status} em GET ${caminho}`);
  }

  return (await resposta.json()) as T;
}

export type Gravou<T> =
  | { ok: true; dado: T }
  | {
      ok: false;
      status: number;
      erros: Record<string, string>;
      mensagem: string;
    };

/** POST/PUT/PATCH/DELETE. 4xx volta pro formulário; 5xx vira exceção. */
async function gravar<T>(
  metodo: "POST" | "PUT" | "PATCH" | "DELETE",
  caminho: string,
  corpo?: unknown,
): Promise<Gravou<T>> {
  const resposta = await fetch(`${API}${caminho}`, {
    method: metodo,
    headers: { "Content-Type": "application/json" },
    body: corpo === undefined ? undefined : JSON.stringify(corpo),
  });

  if (resposta.status >= 500) {
    throw new Error(`API respondeu ${resposta.status} em ${metodo} ${caminho}`);
  }

  if (resposta.status === 204) return { ok: true, dado: null as T };
  if (resposta.ok) return { ok: true, dado: (await resposta.json()) as T };

  const erro = await resposta.json().catch(() => ({}));

  return {
    ok: false,
    status: resposta.status,
    erros: erro.campos ?? {},
    mensagem: erro.erro ?? "Não foi possível gravar.",
  };
}

// ─── VAGAS ───

export async function listarVagas(): Promise<Vaga[]> {
  return (await ler<Vaga[]>("/vagas", "vagas")) ?? [];
}

export async function buscarNumeros(): Promise<Numeros> {
  const numeros = await ler<Numeros>("/numeros", "vagas");

  if (!numeros) throw new Error("GET /numeros respondeu 404");

  return numeros;
}

export async function buscarVagaPorId(id: string): Promise<Vaga | undefined> {
  return ler<Vaga>(`/vagas/${encodeURIComponent(id)}`, "vagas");
}

export async function guardarVaga(vaga: VagaNova, autorId: string) {
  return gravar<Vaga>("POST", "/vagas", { ...vaga, autorId });
}

/** Aula 10 · PUT: manda a vaga inteira (o formulário de editar tem todos os campos). */
export async function trocarVaga(id: string, vaga: VagaNova) {
  return gravar<Vaga>("PUT", `/vagas/${encodeURIComponent(id)}`, vaga);
}

/** Aula 10 · DELETE: apaga a vaga e as candidaturas dela. Responde 204, sem corpo. */
export async function apagarVaga(id: string) {
  return gravar<null>("DELETE", `/vagas/${encodeURIComponent(id)}`);
}

// As vagas ABERTAS de uma pessoa (painel da empresa).
export async function listarVagasDoAutor(autorId: string): Promise<Vaga[]> {
  return (await ler<Vaga[]>(`/vagas?autor=${encodeURIComponent(autorId)}`, "vagas")) ?? [];
}

// ─── ARQUIVAR (PATCH) ───

export async function arquivarVaga(id: string) {
  return gravar<Vaga>("PATCH", `/vagas/${encodeURIComponent(id)}`, { arquivada: true });
}

/** Aula 10 · Frente 1: o caminho de volta do arquivar. */
export async function desarquivarVaga(id: string) {
  return gravar<Vaga>("PATCH", `/vagas/${encodeURIComponent(id)}`, { arquivada: false });
}

/** Aula 10 · Frente 1: as ARQUIVADAS de uma pessoa. Sem arquivada=true, a API só devolve as abertas. */
export async function listarArquivadasDoAutor(autorId: string): Promise<Vaga[]> {
  return (
    (await ler<Vaga[]>(`/vagas?autor=${encodeURIComponent(autorId)}&arquivada=true`, "vagas")) ?? []
  );
}

// ─── EMPRESAS ───

export async function listarEmpresas(): Promise<Empresa[]> {
  return (await ler<Empresa[]>("/empresas", "empresas")) ?? [];
}

export async function buscarEmpresa(slug: string): Promise<Empresa | undefined> {
  return ler<Empresa>(`/empresas/${encodeURIComponent(slug)}`, "empresas");
}

export async function guardarEmpresa(
  slug: string,
  dados: Pick<Empresa, "nome" | "sobre" | "site">,
) {
  return gravar<Empresa>("PUT", `/empresas/${encodeURIComponent(slug)}`, dados);
}

// ─── LOGIN ───

export async function conferirLogin(email: string, senha: string) {
  return gravar<Pessoa>("POST", "/sessoes", { email, senha });
}

// Sem cache: os dados da conta são lidos a cada pedido.
export async function buscarPessoa(id: string): Promise<Pessoa | undefined> {
  return ler<Pessoa>(`/pessoas/${encodeURIComponent(id)}`, null);
}

// ─── PESSOAS E CANDIDATURAS (frente 3) ───

/** A senha vai em texto, por HTTPS, e quem faz o hash é a API. */
export async function guardarPessoa(pessoa: {
  nome: string;
  email: string;
  senha: string;
}) {
  return gravar<Pessoa>("POST", "/pessoas", pessoa);
}

export async function guardarCandidatura(
  vagaId: string,
  candidatura: {
    nome: string;
    email: string;
    habilidades: string[];
    pessoaId: string;
  },
) {
  return gravar<Candidatura>(
    "POST",
    `/vagas/${encodeURIComponent(vagaId)}/candidaturas`,
    candidatura,
  );
}

/** As candidaturas de UMA pessoa, cada uma com o título e a empresa da vaga. */
export async function listarCandidaturasDe(
  pessoaId: string,
): Promise<CandidaturaComVaga[]> {
  return (
    (await ler<CandidaturaComVaga[]>(
      `/pessoas/${encodeURIComponent(pessoaId)}/candidaturas`,
      "candidaturas",
    )) ?? []
  );
}

/** Quantas candidaturas uma vaga tem. */
export async function contarCandidaturas(vagaId: string): Promise<number> {
  const lista = await ler<Candidatura[]>(
    `/vagas/${encodeURIComponent(vagaId)}/candidaturas`,
    "candidaturas",
  );

  return lista?.length ?? 0;
}

export async function apagarPessoa(id: string) {
  return gravar<null>("DELETE", `/pessoas/${encodeURIComponent(id)}`);
}

/** (aula 10 · frente 4) Uma candidatura: a ação de desistir pergunta de quem ela é. */
export async function buscarCandidatura(id: string): Promise<Candidatura | undefined> {
  return ler<Candidatura>(`/candidaturas/${encodeURIComponent(id)}`, "candidaturas");
}

/** (aula 10 · frente 4) Desistir. */
export async function apagarCandidatura(id: string) {
  return gravar<null>("DELETE", `/candidaturas/${encodeURIComponent(id)}`);
}
