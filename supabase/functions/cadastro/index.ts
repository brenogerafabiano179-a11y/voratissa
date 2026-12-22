// Cadastro do teste grátis (7 dias, sem cartão), no mesmo fluxo do Veliora:
// cria o usuário no Auth, o escritório e o sócio; depois o navegador entra com a senha escolhida.
// A função do banco (criar_escritorio_teste) só aceita a service role, então
// a única forma de criar um escritório é passando por esta validação e pelo limite de requisições.
import { clienteServico, cors, dentroDoLimite, emailValido, ipDe, json, texto } from "../_shared/comum.ts";

const POLITICA_VERSAO = "2026-12-21"; // mesma data de VERSAO_DOCUMENTOS em src/legal/documentos.ts
const UFS = new Set("AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO".split(" "));

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ erro: "metodo" }, 405);

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return json({ erro: "invalido" }, 400);
  }

  // Armadilha para robôs: campo que pessoas reais não veem.
  if (texto(body.site)) return json({ erro: "invalido" }, 400);

  const nome = texto(body.nome, 120);
  const email = texto(body.email, 160).toLowerCase();
  const senha = typeof body.senha === "string" ? body.senha : "";
  const nomeEscritorio = texto(body.nomeEscritorio, 120);
  const telefone = texto(body.telefone, 30);
  const oabNumero = texto(body.oabNumero, 12).replace(/\D/g, "");
  const oabUf = texto(body.oabUf, 2).toUpperCase();
  const porte = ["pequeno", "medio", "grande"].includes(String(body.porte)) ? String(body.porte) : "pequeno";
  const nivel = ["start", "escritorio", "elite"].includes(String(body.nivel)) ? String(body.nivel) : "escritorio";

  if (nome.length < 3 || !emailValido(email) || senha.length < 8 || nomeEscritorio.length < 2) return json({ erro: "invalido" }, 400);
  if (oabUf && !UFS.has(oabUf)) return json({ erro: "invalido" }, 400);
  if (body.aceitouPolitica !== true) return json({ erro: "politica" }, 400);

  const ip = ipDe(req);
  const [ipOk, emailOk] = await Promise.all([
    dentroDoLimite(`cadastro:ip:${ip}`, 10, 3600),
    dentroDoLimite(`cadastro:email:${email}`, 5, 3600),
  ]);
  if (!ipOk || !emailOk) return json({ erro: "limite" }, 429);

  const supabase = clienteServico();
  const { data: criado, error: erroCriar } = await supabase.auth.admin.createUser({
    email,
    password: senha,
    email_confirm: true,
    user_metadata: { nome },
  });
  if (erroCriar || !criado.user) {
    const jaExiste = erroCriar?.code === "email_exists" || /already (been )?registered|already exists/i.test(erroCriar?.message ?? "");
    if (!jaExiste) console.error("[cadastro] falha ao criar usuário", erroCriar?.message);
    return json({ erro: jaExiste ? "email_em_uso" : "falhou" }, jaExiste ? 409 : 500);
  }

  const { data: escritorioId, error: erroRpc } = await supabase.rpc("criar_escritorio_teste", {
    p_user_id: criado.user.id,
    p_nome_escritorio: nomeEscritorio,
    p_nome: nome,
    p_email: email,
    p_telefone: telefone || null,
    p_oab_numero: oabNumero || null,
    p_oab_uf: oabUf || null,
    p_porte: porte,
    p_politica_versao: POLITICA_VERSAO,
    p_nivel: nivel,
  });
  if (erroRpc) {
    console.error("[cadastro] criar_escritorio_teste falhou", erroRpc.message);
    // Não deixa um login órfão para trás.
    await supabase.auth.admin.deleteUser(criado.user.id);
    return json({ erro: "falhou" }, 500);
  }

  return json({ ok: true, escritorioId });
});
