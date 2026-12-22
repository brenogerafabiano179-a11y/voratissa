import { supabase } from "./supabase"

// Funções de acesso ao back-end usadas pelas telas. Cada uma devolve { data, error } ou lança erro.

export type DadosCadastro = {
  nome: string
  email: string
  senha: string
  nomeEscritorio: string
  telefone?: string
  oabNumero?: string
  oabUf?: string
  porte?: "pequeno" | "medio" | "grande"
  nivel?: "start" | "escritorio" | "elite"
  aceitouPolitica: boolean
}

const mensagensCadastro: Record<string, string> = {
  invalido: "Confira os dados: nome, e-mail válido e senha com pelo menos 8 caracteres.",
  politica: "É preciso aceitar os termos de uso e a política de privacidade.",
  limite: "Muitas tentativas. Aguarde alguns minutos e tente de novo.",
  email_em_uso: "Este e-mail já tem uma conta. Entre com sua senha.",
  falhou: "Não foi possível criar sua conta agora. Tente novamente.",
}

/** Cria a conta do teste grátis (7 dias, sem cartão) e já entra no sistema. */
export async function cadastrarTesteGratis(dados: DadosCadastro) {
  const { data, error } = await supabase.functions.invoke("cadastro", { body: dados })
  if (error) {
    let codigo = "falhou"
    try {
      codigo = (await error.context?.json())?.erro ?? codigo
    } catch {
      /* resposta sem corpo */
    }
    throw new Error(mensagensCadastro[codigo] ?? mensagensCadastro.falhou)
  }
  const login = await supabase.auth.signInWithPassword({ email: dados.email, password: dados.senha })
  if (login.error) throw new Error("Conta criada. Entre com seu e-mail e senha.")
  return data as { ok: true; escritorioId: string }
}

export async function entrar(email: string, senha: string) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password: senha })
  if (error) throw new Error("E-mail ou senha incorretos.")
  await supabase.from("usuarios").update({ ultimo_acesso_em: new Date().toISOString() }).eq("id", data.user.id)
  return data
}

export const sair = () => supabase.auth.signOut()

export async function recuperarSenha(email: string) {
  const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/definir-senha` })
  if (error) throw new Error("Não foi possível enviar o e-mail de recuperação.")
}

export async function convidarMembro(email: string, nome: string, perfil: "socio" | "advogado" | "estagiario" | "financeiro" | "correspondente") {
  const { error } = await supabase.functions.invoke("convidar-membro", { body: { email, nome, perfil } })
  if (error) {
    const codigo = (await error.context?.json().catch(() => null))?.erro
    const msgs: Record<string, string> = {
      sem_permissao: "Só sócios podem convidar membros.",
      limite_plano: "Seu plano atingiu o limite de usuários. Faça upgrade para convidar mais pessoas.",
      email_em_outro_escritorio: "Este e-mail já pertence a outro escritório.",
      assinatura_inativa: "Sua assinatura está inativa.",
    }
    throw new Error(msgs[codigo] ?? "Não foi possível enviar o convite.")
  }
}

/** Usuário logado + escritório (perfil, plano, status). */
export async function meuPerfil() {
  const { data: sessao } = await supabase.auth.getUser()
  if (!sessao.user) return null
  const { data } = await supabase
    .from("usuarios")
    .select("*, escritorio:escritorios(*)")
    .eq("id", sessao.user.id)
    .single()
  return data
}

export const painelInicio = () => supabase.rpc("painel_inicio")
export const buscaGlobal = (termo: string) => supabase.rpc("busca_global", { p_termo: termo })
export const verificarConflito = (documento?: string, nome?: string) =>
  supabase.rpc("verificar_conflito", { p_documento: documento, p_nome: nome })

/** Calcula o vencimento de um prazo com feriados e suspensões do tribunal. */
export const calcularPrazo = (p: { inicio: string; dias: number; contagem?: "uteis" | "corridos"; uf?: string; tribunal?: string; municipio?: string; dobro?: boolean }) =>
  supabase.rpc("calcular_prazo", {
    p_inicio: p.inicio,
    p_dias: p.dias,
    p_contagem: p.contagem ?? "uteis",
    p_uf: p.uf,
    p_tribunal: p.tribunal,
    p_municipio: p.municipio,
    p_dobro: p.dobro ?? false,
  })

export const diasNaoUteis = (de: string, ate: string, uf?: string, tribunal?: string) =>
  supabase.rpc("dias_nao_uteis", { p_de: de, p_ate: ate, p_uf: uf, p_tribunal: tribunal })

export const registrarAcessoProcesso = (processoId: string) => supabase.rpc("registrar_acesso_processo", { p_processo_id: processoId })
