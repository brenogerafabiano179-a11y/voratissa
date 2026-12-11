// Convite de membro da equipe. Só sócios convidam. O convidado recebe um e-mail
// do Supabase Auth para definir a senha e já entra vinculado ao escritório, com o perfil escolhido.
import { clienteServico, cors, dentroDoLimite, emailValido, json, texto } from "../_shared/comum.ts";

const PERFIS = new Set(["socio", "advogado", "estagiario", "financeiro", "correspondente"]);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ erro: "metodo" }, 405);

  const token = req.headers.get("Authorization")?.replace("Bearer ", "") ?? "";
  const supabase = clienteServico();
  const { data: auth } = await supabase.auth.getUser(token);
  if (!auth?.user) return json({ erro: "nao_autenticado" }, 401);

  const { data: quem } = await supabase.from("usuarios").select("id, escritorio_id, perfil, ativo").eq("id", auth.user.id).single();
  if (!quem?.ativo || quem.perfil !== "socio" || !quem.escritorio_id) return json({ erro: "sem_permissao" }, 403);

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return json({ erro: "invalido" }, 400);
  }
  const email = texto(body.email, 160).toLowerCase();
  const nome = texto(body.nome, 120);
  const perfil = String(body.perfil);
  if (!emailValido(email) || !PERFIS.has(perfil)) return json({ erro: "invalido" }, 400);

  if (!(await dentroDoLimite(`convite:${quem.escritorio_id}`, 30, 3600))) return json({ erro: "limite" }, 429);

  const { data: esc } = await supabase.from("escritorios").select("plano, status, usuarios_extras").eq("id", quem.escritorio_id).single();
  if (!esc || !["trialing", "active"].includes(esc.status)) return json({ erro: "assinatura_inativa" }, 402);
  // Limite de usuários do plano (correspondentes não contam). No teste grátis vale o Elite, sem limite.
  const { data: plano } = await supabase.from("planos").select("max_usuarios").eq("id", esc.status === "trialing" ? "elite" : esc.plano).single();
  const limite = plano?.max_usuarios == null ? null : plano.max_usuarios + (esc.usuarios_extras ?? 0);
  if (perfil !== "correspondente" && limite !== null) {
    const { count } = await supabase
      .from("usuarios")
      .select("id", { count: "exact", head: true })
      .eq("escritorio_id", quem.escritorio_id)
      .eq("ativo", true)
      .neq("perfil", "correspondente");
    if ((count ?? 0) >= limite) return json({ erro: "limite_plano" }, 402);
  }

  const { data: convite, error: erroConvite } = await supabase
    .from("convites")
    .upsert(
      { escritorio_id: quem.escritorio_id, email, nome, perfil, convidado_por: quem.id, status: "pendente", expira_em: new Date(Date.now() + 7 * 864e5).toISOString() },
      { onConflict: "escritorio_id,email" },
    )
    .select("id")
    .single();
  if (erroConvite || !convite) {
    console.error("[convite]", erroConvite?.message);
    return json({ erro: "falhou" }, 500);
  }

  const redirectTo = `${Deno.env.get("APP_URL") ?? "https://voratissa.vercel.app"}/definir-senha`;
  const { data: convidado, error: erroAuth } = await supabase.auth.admin.inviteUserByEmail(email, { redirectTo, data: { nome } });

  let userId = convidado?.user?.id;
  if (erroAuth) {
    // Já tem login (ex.: saiu de outro escritório): vincula sem novo e-mail, se não estiver em outro escritório.
    const { data: existente } = await supabase.from("usuarios").select("id, escritorio_id").eq("email", email).maybeSingle();
    if (!existente || (existente.escritorio_id && existente.escritorio_id !== quem.escritorio_id)) {
      return json({ erro: "email_em_outro_escritorio" }, 409);
    }
    userId = existente.id;
  }

  const { error: erroVinculo } = await supabase.rpc("vincular_convite", { p_user_id: userId, p_convite_id: convite.id });
  if (erroVinculo) {
    console.error("[convite] vincular", erroVinculo.message);
    return json({ erro: "falhou" }, 500);
  }

  await supabase.from("audit_logs").insert({
    escritorio_id: quem.escritorio_id,
    usuario_id: quem.id,
    acao: "membro.convidado",
    entidade: "usuario",
    entidade_id: userId,
    metadados: { email, perfil },
  });

  return json({ ok: true });
});
