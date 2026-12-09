import { createClient } from "@supabase/supabase-js"
import type { Database } from "./database.types"

// Valores públicos do projeto "voratissa" no Supabase (região São Paulo).
// A chave publicável pode ficar no navegador: o acesso aos dados é protegido pelas políticas RLS.
const url = import.meta.env.VITE_SUPABASE_URL ?? "https://fsdtghmvblsezrdqexrl.supabase.co"
const chave = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? "sb_publishable_QYRlvfjRwU1OnLc9WUza-w_j3_paF_M"

export const supabase = createClient<Database>(url, chave, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
})

export type Tabela<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Row"]
