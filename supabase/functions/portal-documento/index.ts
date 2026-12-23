// Portal do cliente: entrega um documento liberado ao cliente que tem o link do portal.
// Arquivo enviado → link de download temporário (2 minutos). Documento gerado no sistema → o texto.
import { clienteServico, cors, dentroDoLimite, ipDe, json } from "../_shared/comum.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ erro: "metodo" }, 405);

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return json({ erro: "invalido" }, 400);
  }
  const token = typeof body.token === "string" ? body.token : "";
  const documentoId = typeof body.documentoId === "string" ? body.documentoId : "";
  if (token.length < 32 || !/^[0-9a-f-]{36}$/i.test(documentoId)) return json({ erro: "invalido" }, 400);

  if (!(await dentroDoLimite(`portal-doc:${ipDe(req)}`, 60, 3600))) return json({ erro: "limite" }, 429);

  const supabase = clienteServico();
  const { data, error } = await supabase.rpc("portal_documento", { p_token: token, p_documento_id: documentoId });
  if (error) {
    console.error("[portal-documento]", error.message);
    return json({ erro: "falhou" }, 500);
  }
  const doc = data as { nome: string; storage_path: string | null; conteudo_html: string | null } | null;
  if (!doc) return json({ erro: "nao_encontrado" }, 404);

  if (doc.storage_path) {
    const { data: link, error: erroLink } = await supabase.storage.from("documentos").createSignedUrl(doc.storage_path, 120, { download: doc.nome });
    if (erroLink || !link) return json({ erro: "falhou" }, 500);
    return json({ nome: doc.nome, url: link.signedUrl });
  }
  return json({ nome: doc.nome, html: doc.conteudo_html ?? "" });
});
