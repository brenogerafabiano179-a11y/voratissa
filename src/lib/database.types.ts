export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      andamentos: {
        Row: {
          avisado_cliente_em: string | null
          created_at: string
          data: string
          descricao: string
          escritorio_id: string
          fonte: string
          hash: string | null
          id: string
          processo_id: string
          relevante: boolean
          texto_simples: string | null
        }
        ComputedFields: never
        Insert: {
          avisado_cliente_em?: string | null
          created_at?: string
          data: string
          descricao: string
          escritorio_id: string
          fonte?: string
          hash?: string | null
          id?: string
          processo_id: string
          relevante?: boolean
          texto_simples?: string | null
        }
        Update: {
          avisado_cliente_em?: string | null
          created_at?: string
          data?: string
          descricao?: string
          escritorio_id?: string
          fonte?: string
          hash?: string | null
          id?: string
          processo_id?: string
          relevante?: boolean
          texto_simples?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "andamentos_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "andamentos_processo_id_fkey"
            columns: ["processo_id"]
            isOneToOne: false
            referencedRelation: "processos"
            referencedColumns: ["id"]
          },
        ]
      }
      assinaturas: {
        Row: {
          cancelada_em: string | null
          cancelar_no_fim_do_periodo: boolean
          created_at: string
          escritorio_id: string
          id: string
          motivo_cancelamento: string | null
          periodo_atual_fim: string | null
          plano_nivel: string
          plano_porte: string
          provedor: string | null
          provedor_assinatura_id: string | null
          provedor_cliente_id: string | null
          status: string
          updated_at: string
          valor_mensal: number | null
        }
        ComputedFields: never
        Insert: {
          cancelada_em?: string | null
          cancelar_no_fim_do_periodo?: boolean
          created_at?: string
          escritorio_id: string
          id?: string
          motivo_cancelamento?: string | null
          periodo_atual_fim?: string | null
          plano_nivel?: string
          plano_porte?: string
          provedor?: string | null
          provedor_assinatura_id?: string | null
          provedor_cliente_id?: string | null
          status?: string
          updated_at?: string
          valor_mensal?: number | null
        }
        Update: {
          cancelada_em?: string | null
          cancelar_no_fim_do_periodo?: boolean
          created_at?: string
          escritorio_id?: string
          id?: string
          motivo_cancelamento?: string | null
          periodo_atual_fim?: string | null
          plano_nivel?: string
          plano_porte?: string
          provedor?: string | null
          provedor_assinatura_id?: string | null
          provedor_cliente_id?: string | null
          status?: string
          updated_at?: string
          valor_mensal?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "assinaturas_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: true
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
        ]
      }
      assinaturas_documento: {
        Row: {
          assinado_em: string | null
          created_at: string
          documento_id: string
          escritorio_id: string
          expira_em: string
          hash_documento: string | null
          id: string
          ip: string | null
          processo_id: string | null
          signatario_documento: string | null
          signatario_email: string | null
          signatario_nome: string
          status: string
          token: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          assinado_em?: string | null
          created_at?: string
          documento_id: string
          escritorio_id: string
          expira_em?: string
          hash_documento?: string | null
          id?: string
          ip?: string | null
          processo_id?: string | null
          signatario_documento?: string | null
          signatario_email?: string | null
          signatario_nome: string
          status?: string
          token?: string
          user_agent?: string | null
        }
        Update: {
          assinado_em?: string | null
          created_at?: string
          documento_id?: string
          escritorio_id?: string
          expira_em?: string
          hash_documento?: string | null
          id?: string
          ip?: string | null
          processo_id?: string | null
          signatario_documento?: string | null
          signatario_email?: string | null
          signatario_nome?: string
          status?: string
          token?: string
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "assinaturas_documento_documento_id_fkey"
            columns: ["documento_id"]
            isOneToOne: false
            referencedRelation: "documentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assinaturas_documento_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assinaturas_documento_processo_id_fkey"
            columns: ["processo_id"]
            isOneToOne: false
            referencedRelation: "processos"
            referencedColumns: ["id"]
          },
        ]
      }
      audiencias: {
        Row: {
          ata: string | null
          created_at: string
          data_hora: string
          escritorio_id: string
          evento_id: string | null
          gravacao_path: string | null
          id: string
          link: string | null
          local: string | null
          modalidade: string
          preparacao: NonNullable<Json>
          processo_id: string
          resultado: string | null
          roteiro: NonNullable<Json>
          status: string
          testemunhas: NonNullable<Json>
          tipo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ata?: string | null
          created_at?: string
          data_hora: string
          escritorio_id: string
          evento_id?: string | null
          gravacao_path?: string | null
          id?: string
          link?: string | null
          local?: string | null
          modalidade?: string
          preparacao?: NonNullable<Json>
          processo_id: string
          resultado?: string | null
          roteiro?: NonNullable<Json>
          status?: string
          testemunhas?: NonNullable<Json>
          tipo: string
          updated_at?: string
        }
        Update: {
          ata?: string | null
          created_at?: string
          data_hora?: string
          escritorio_id?: string
          evento_id?: string | null
          gravacao_path?: string | null
          id?: string
          link?: string | null
          local?: string | null
          modalidade?: string
          preparacao?: NonNullable<Json>
          processo_id?: string
          resultado?: string | null
          roteiro?: NonNullable<Json>
          status?: string
          testemunhas?: NonNullable<Json>
          tipo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "audiencias_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "audiencias_evento_id_fkey"
            columns: ["evento_id"]
            isOneToOne: false
            referencedRelation: "eventos_agenda"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "audiencias_processo_id_fkey"
            columns: ["processo_id"]
            isOneToOne: false
            referencedRelation: "processos"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          acao: string
          created_at: string
          entidade: string | null
          entidade_id: string | null
          escritorio_id: string | null
          id: string
          ip: string | null
          metadados: NonNullable<Json>
          usuario_id: string | null
        }
        ComputedFields: never
        Insert: {
          acao: string
          created_at?: string
          entidade?: string | null
          entidade_id?: string | null
          escritorio_id?: string | null
          id?: string
          ip?: string | null
          metadados?: NonNullable<Json>
          usuario_id?: string | null
        }
        Update: {
          acao?: string
          created_at?: string
          entidade?: string | null
          entidade_id?: string | null
          escritorio_id?: string | null
          id?: string
          ip?: string | null
          metadados?: NonNullable<Json>
          usuario_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "audit_logs_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      campos_personalizados: {
        Row: {
          area: string | null
          chave: string
          entidade: string
          escritorio_id: string
          id: string
          obrigatorio: boolean
          opcoes: string[]
          posicao: number
          rotulo: string
          tipo: string
        }
        ComputedFields: never
        Insert: {
          area?: string | null
          chave: string
          entidade: string
          escritorio_id: string
          id?: string
          obrigatorio?: boolean
          opcoes?: string[]
          posicao?: number
          rotulo: string
          tipo: string
        }
        Update: {
          area?: string | null
          chave?: string
          entidade?: string
          escritorio_id?: string
          id?: string
          obrigatorio?: boolean
          opcoes?: string[]
          posicao?: number
          rotulo?: string
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "campos_personalizados_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
        ]
      }
      clientes: {
        Row: {
          anonimizado_em: string | null
          campos_extras: NonNullable<Json>
          contatos: NonNullable<Json>
          created_at: string
          data_nascimento: string | null
          documento: string | null
          documento_digitos: string | null
          email: string | null
          endereco: NonNullable<Json>
          escritorio_id: string
          estado_civil: string | null
          id: string
          nome: string
          observacoes: string | null
          origem: string | null
          portal_ativo: boolean
          portal_usuario_id: string | null
          profissao: string | null
          responsavel_id: string | null
          rg: string | null
          status: string
          telefone: string | null
          tipo: string
          updated_at: string
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          anonimizado_em?: string | null
          campos_extras?: NonNullable<Json>
          contatos?: NonNullable<Json>
          created_at?: string
          data_nascimento?: string | null
          documento?: string | null
          documento_digitos?: never
          email?: string | null
          endereco?: NonNullable<Json>
          escritorio_id: string
          estado_civil?: string | null
          id?: string
          nome: string
          observacoes?: string | null
          origem?: string | null
          portal_ativo?: boolean
          portal_usuario_id?: string | null
          profissao?: string | null
          responsavel_id?: string | null
          rg?: string | null
          status?: string
          telefone?: string | null
          tipo?: string
          updated_at?: string
          whatsapp?: string | null
        }
        Update: {
          anonimizado_em?: string | null
          campos_extras?: NonNullable<Json>
          contatos?: NonNullable<Json>
          created_at?: string
          data_nascimento?: string | null
          documento?: string | null
          documento_digitos?: never
          email?: string | null
          endereco?: NonNullable<Json>
          escritorio_id?: string
          estado_civil?: string | null
          id?: string
          nome?: string
          observacoes?: string | null
          origem?: string | null
          portal_ativo?: boolean
          portal_usuario_id?: string | null
          profissao?: string | null
          responsavel_id?: string | null
          rg?: string | null
          status?: string
          telefone?: string | null
          tipo?: string
          updated_at?: string
          whatsapp?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "clientes_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clientes_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      cobrancas: {
        Row: {
          boleto_linha_digitavel: string | null
          created_at: string
          escritorio_id: string
          etapa_regua: number
          id: string
          lancamento_id: string
          link: string | null
          metodo: string | null
          pix_copia_cola: string | null
          processo_id: string | null
          provedor: string
          provedor_id: string | null
          status: string
          ultimo_lembrete_em: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          boleto_linha_digitavel?: string | null
          created_at?: string
          escritorio_id: string
          etapa_regua?: number
          id?: string
          lancamento_id: string
          link?: string | null
          metodo?: string | null
          pix_copia_cola?: string | null
          processo_id?: string | null
          provedor?: string
          provedor_id?: string | null
          status?: string
          ultimo_lembrete_em?: string | null
          updated_at?: string
        }
        Update: {
          boleto_linha_digitavel?: string | null
          created_at?: string
          escritorio_id?: string
          etapa_regua?: number
          id?: string
          lancamento_id?: string
          link?: string | null
          metodo?: string | null
          pix_copia_cola?: string | null
          processo_id?: string | null
          provedor?: string
          provedor_id?: string | null
          status?: string
          ultimo_lembrete_em?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cobrancas_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cobrancas_lancamento_id_fkey"
            columns: ["lancamento_id"]
            isOneToOne: false
            referencedRelation: "lancamentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cobrancas_processo_id_fkey"
            columns: ["processo_id"]
            isOneToOne: false
            referencedRelation: "processos"
            referencedColumns: ["id"]
          },
        ]
      }
      comentarios: {
        Row: {
          autor_id: string
          created_at: string
          editado_em: string | null
          entidade: string
          entidade_id: string
          escritorio_id: string
          id: string
          mencoes: string[]
          processo_id: string | null
          texto: string
        }
        ComputedFields: never
        Insert: {
          autor_id?: string
          created_at?: string
          editado_em?: string | null
          entidade: string
          entidade_id: string
          escritorio_id: string
          id?: string
          mencoes?: string[]
          processo_id?: string | null
          texto: string
        }
        Update: {
          autor_id?: string
          created_at?: string
          editado_em?: string | null
          entidade?: string
          entidade_id?: string
          escritorio_id?: string
          id?: string
          mencoes?: string[]
          processo_id?: string | null
          texto?: string
        }
        Relationships: [
          {
            foreignKeyName: "comentarios_autor_id_fkey"
            columns: ["autor_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comentarios_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comentarios_processo_id_fkey"
            columns: ["processo_id"]
            isOneToOne: false
            referencedRelation: "processos"
            referencedColumns: ["id"]
          },
        ]
      }
      contratos_honorarios: {
        Row: {
          cliente_id: string
          created_at: string
          descricao: string
          dia_vencimento: number | null
          documento_id: string | null
          escritorio_id: string
          fim: string | null
          id: string
          inicio: string
          observacoes: string | null
          parcelas: number | null
          percentual_exito: number | null
          processo_id: string | null
          status: string
          tipo: string
          updated_at: string
          valor_fixo: number | null
          valor_hora: number | null
          valor_mensal: number | null
        }
        ComputedFields: never
        Insert: {
          cliente_id: string
          created_at?: string
          descricao: string
          dia_vencimento?: number | null
          documento_id?: string | null
          escritorio_id: string
          fim?: string | null
          id?: string
          inicio?: string
          observacoes?: string | null
          parcelas?: number | null
          percentual_exito?: number | null
          processo_id?: string | null
          status?: string
          tipo: string
          updated_at?: string
          valor_fixo?: number | null
          valor_hora?: number | null
          valor_mensal?: number | null
        }
        Update: {
          cliente_id?: string
          created_at?: string
          descricao?: string
          dia_vencimento?: number | null
          documento_id?: string | null
          escritorio_id?: string
          fim?: string | null
          id?: string
          inicio?: string
          observacoes?: string | null
          parcelas?: number | null
          percentual_exito?: number | null
          processo_id?: string | null
          status?: string
          tipo?: string
          updated_at?: string
          valor_fixo?: number | null
          valor_hora?: number | null
          valor_mensal?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "contratos_honorarios_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contratos_honorarios_documento_id_fkey"
            columns: ["documento_id"]
            isOneToOne: false
            referencedRelation: "documentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contratos_honorarios_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contratos_honorarios_processo_id_fkey"
            columns: ["processo_id"]
            isOneToOne: false
            referencedRelation: "processos"
            referencedColumns: ["id"]
          },
        ]
      }
      conversas: {
        Row: {
          assunto: string | null
          atribuida_a: string | null
          canal: string
          cliente_id: string | null
          contato_endereco: string
          contato_nome: string | null
          created_at: string
          escritorio_id: string
          id: string
          lead_id: string | null
          nao_lidas: number
          processo_id: string | null
          status: string
          ultima_mensagem: string | null
          ultima_mensagem_em: string | null
        }
        ComputedFields: never
        Insert: {
          assunto?: string | null
          atribuida_a?: string | null
          canal: string
          cliente_id?: string | null
          contato_endereco: string
          contato_nome?: string | null
          created_at?: string
          escritorio_id: string
          id?: string
          lead_id?: string | null
          nao_lidas?: number
          processo_id?: string | null
          status?: string
          ultima_mensagem?: string | null
          ultima_mensagem_em?: string | null
        }
        Update: {
          assunto?: string | null
          atribuida_a?: string | null
          canal?: string
          cliente_id?: string | null
          contato_endereco?: string
          contato_nome?: string | null
          created_at?: string
          escritorio_id?: string
          id?: string
          lead_id?: string | null
          nao_lidas?: number
          processo_id?: string | null
          status?: string
          ultima_mensagem?: string | null
          ultima_mensagem_em?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "conversas_atribuida_a_fkey"
            columns: ["atribuida_a"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversas_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversas_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversas_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversas_processo_id_fkey"
            columns: ["processo_id"]
            isOneToOne: false
            referencedRelation: "processos"
            referencedColumns: ["id"]
          },
        ]
      }
      convites: {
        Row: {
          convidado_por: string | null
          created_at: string
          email: string
          escritorio_id: string
          expira_em: string
          id: string
          nome: string | null
          perfil: string
          status: string
        }
        ComputedFields: never
        Insert: {
          convidado_por?: string | null
          created_at?: string
          email: string
          escritorio_id: string
          expira_em?: string
          id?: string
          nome?: string | null
          perfil: string
          status?: string
        }
        Update: {
          convidado_por?: string | null
          created_at?: string
          email?: string
          escritorio_id?: string
          expira_em?: string
          id?: string
          nome?: string | null
          perfil?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "convites_convidado_por_fkey"
            columns: ["convidado_por"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "convites_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
        ]
      }
      correspondentes: {
        Row: {
          avaliacao: number | null
          created_at: string
          diligencias_concluidas: number
          email: string | null
          escritorio_id: string
          favorito: boolean
          id: string
          nome: string
          oab: string | null
          regioes: string[]
          telefone: string | null
          usuario_id: string | null
        }
        ComputedFields: never
        Insert: {
          avaliacao?: number | null
          created_at?: string
          diligencias_concluidas?: number
          email?: string | null
          escritorio_id: string
          favorito?: boolean
          id?: string
          nome: string
          oab?: string | null
          regioes?: string[]
          telefone?: string | null
          usuario_id?: string | null
        }
        Update: {
          avaliacao?: number | null
          created_at?: string
          diligencias_concluidas?: number
          email?: string | null
          escritorio_id?: string
          favorito?: boolean
          id?: string
          nome?: string
          oab?: string | null
          regioes?: string[]
          telefone?: string | null
          usuario_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "correspondentes_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "correspondentes_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      diligencias: {
        Row: {
          avaliacao: number | null
          comarca: string
          comprovante_documento_id: string | null
          correspondente_id: string | null
          created_at: string
          data_hora: string | null
          escritorio_id: string
          id: string
          instrucoes: string | null
          lancamento_id: string | null
          processo_id: string | null
          reembolsavel: boolean
          status: string
          tipo: string
          uf: string | null
          updated_at: string
          valor: number | null
        }
        ComputedFields: never
        Insert: {
          avaliacao?: number | null
          comarca: string
          comprovante_documento_id?: string | null
          correspondente_id?: string | null
          created_at?: string
          data_hora?: string | null
          escritorio_id: string
          id?: string
          instrucoes?: string | null
          lancamento_id?: string | null
          processo_id?: string | null
          reembolsavel?: boolean
          status?: string
          tipo: string
          uf?: string | null
          updated_at?: string
          valor?: number | null
        }
        Update: {
          avaliacao?: number | null
          comarca?: string
          comprovante_documento_id?: string | null
          correspondente_id?: string | null
          created_at?: string
          data_hora?: string | null
          escritorio_id?: string
          id?: string
          instrucoes?: string | null
          lancamento_id?: string | null
          processo_id?: string | null
          reembolsavel?: boolean
          status?: string
          tipo?: string
          uf?: string | null
          updated_at?: string
          valor?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "diligencias_comprovante_documento_id_fkey"
            columns: ["comprovante_documento_id"]
            isOneToOne: false
            referencedRelation: "documentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "diligencias_correspondente_id_fkey"
            columns: ["correspondente_id"]
            isOneToOne: false
            referencedRelation: "correspondentes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "diligencias_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "diligencias_lancamento_id_fkey"
            columns: ["lancamento_id"]
            isOneToOne: false
            referencedRelation: "lancamentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "diligencias_processo_id_fkey"
            columns: ["processo_id"]
            isOneToOne: false
            referencedRelation: "processos"
            referencedColumns: ["id"]
          },
        ]
      }
      documento_trechos: {
        Row: {
          conteudo: string
          created_at: string
          documento_id: string
          embedding: string | null
          escritorio_id: string
          id: string
          pagina_fim: number | null
          pagina_inicio: number | null
          processo_id: string | null
        }
        ComputedFields: never
        Insert: {
          conteudo: string
          created_at?: string
          documento_id: string
          embedding?: string | null
          escritorio_id: string
          id?: string
          pagina_fim?: number | null
          pagina_inicio?: number | null
          processo_id?: string | null
        }
        Update: {
          conteudo?: string
          created_at?: string
          documento_id?: string
          embedding?: string | null
          escritorio_id?: string
          id?: string
          pagina_fim?: number | null
          pagina_inicio?: number | null
          processo_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "documento_trechos_documento_id_fkey"
            columns: ["documento_id"]
            isOneToOne: false
            referencedRelation: "documentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documento_trechos_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documento_trechos_processo_id_fkey"
            columns: ["processo_id"]
            isOneToOne: false
            referencedRelation: "processos"
            referencedColumns: ["id"]
          },
        ]
      }
      documentos: {
        Row: {
          busca: unknown
          cliente_id: string | null
          conteudo_html: string | null
          created_at: string
          criado_por: string | null
          documento_original_id: string | null
          escritorio_id: string
          id: string
          mime: string | null
          nome: string
          ocr_status: string
          pasta: string | null
          processo_id: string | null
          status_revisao: string
          storage_path: string | null
          tamanho_bytes: number | null
          texto_extraido: string | null
          tipo: string
          updated_at: string
          versao: number
          visivel_cliente: boolean
        }
        ComputedFields: never
        Insert: {
          busca?: never
          cliente_id?: string | null
          conteudo_html?: string | null
          created_at?: string
          criado_por?: string | null
          documento_original_id?: string | null
          escritorio_id: string
          id?: string
          mime?: string | null
          nome: string
          ocr_status?: string
          pasta?: string | null
          processo_id?: string | null
          status_revisao?: string
          storage_path?: string | null
          tamanho_bytes?: number | null
          texto_extraido?: string | null
          tipo?: string
          updated_at?: string
          versao?: number
          visivel_cliente?: boolean
        }
        Update: {
          busca?: never
          cliente_id?: string | null
          conteudo_html?: string | null
          created_at?: string
          criado_por?: string | null
          documento_original_id?: string | null
          escritorio_id?: string
          id?: string
          mime?: string | null
          nome?: string
          ocr_status?: string
          pasta?: string | null
          processo_id?: string | null
          status_revisao?: string
          storage_path?: string | null
          tamanho_bytes?: number | null
          texto_extraido?: string | null
          tipo?: string
          updated_at?: string
          versao?: number
          visivel_cliente?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "documentos_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documentos_criado_por_fkey"
            columns: ["criado_por"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documentos_documento_original_id_fkey"
            columns: ["documento_original_id"]
            isOneToOne: false
            referencedRelation: "documentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documentos_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documentos_processo_id_fkey"
            columns: ["processo_id"]
            isOneToOne: false
            referencedRelation: "processos"
            referencedColumns: ["id"]
          },
        ]
      }
      escritorios: {
        Row: {
          cidade: string | null
          cnpj: string | null
          configuracoes: NonNullable<Json>
          cor_destaque: string | null
          cor_primaria: string | null
          created_at: string
          deleted_at: string | null
          dominio_portal: string | null
          email: string | null
          id: string
          logo_path: string | null
          nome: string
          onboarding: NonNullable<Json>
          plano_nivel: string
          plano_porte: string
          slug: string
          status: string
          telefone: string | null
          timezone: string
          trial_ends_at: string | null
          uf: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cidade?: string | null
          cnpj?: string | null
          configuracoes?: NonNullable<Json>
          cor_destaque?: string | null
          cor_primaria?: string | null
          created_at?: string
          deleted_at?: string | null
          dominio_portal?: string | null
          email?: string | null
          id?: string
          logo_path?: string | null
          nome: string
          onboarding?: NonNullable<Json>
          plano_nivel?: string
          plano_porte?: string
          slug: string
          status?: string
          telefone?: string | null
          timezone?: string
          trial_ends_at?: string | null
          uf?: string | null
          updated_at?: string
        }
        Update: {
          cidade?: string | null
          cnpj?: string | null
          configuracoes?: NonNullable<Json>
          cor_destaque?: string | null
          cor_primaria?: string | null
          created_at?: string
          deleted_at?: string | null
          dominio_portal?: string | null
          email?: string | null
          id?: string
          logo_path?: string | null
          nome?: string
          onboarding?: NonNullable<Json>
          plano_nivel?: string
          plano_porte?: string
          slug?: string
          status?: string
          telefone?: string | null
          timezone?: string
          trial_ends_at?: string | null
          uf?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      eventos_agenda: {
        Row: {
          cliente_id: string | null
          created_at: string
          descricao: string | null
          dia_inteiro: boolean
          escritorio_id: string
          fim: string | null
          google_event_id: string | null
          id: string
          inicio: string
          link: string | null
          local: string | null
          origem: string
          participantes: string[]
          processo_id: string | null
          responsavel_id: string | null
          status: string
          tipo: string
          titulo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cliente_id?: string | null
          created_at?: string
          descricao?: string | null
          dia_inteiro?: boolean
          escritorio_id: string
          fim?: string | null
          google_event_id?: string | null
          id?: string
          inicio: string
          link?: string | null
          local?: string | null
          origem?: string
          participantes?: string[]
          processo_id?: string | null
          responsavel_id?: string | null
          status?: string
          tipo?: string
          titulo: string
          updated_at?: string
        }
        Update: {
          cliente_id?: string | null
          created_at?: string
          descricao?: string | null
          dia_inteiro?: boolean
          escritorio_id?: string
          fim?: string | null
          google_event_id?: string | null
          id?: string
          inicio?: string
          link?: string | null
          local?: string | null
          origem?: string
          participantes?: string[]
          processo_id?: string | null
          responsavel_id?: string | null
          status?: string
          tipo?: string
          titulo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "eventos_agenda_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "eventos_agenda_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "eventos_agenda_processo_id_fkey"
            columns: ["processo_id"]
            isOneToOne: false
            referencedRelation: "processos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "eventos_agenda_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      faturas: {
        Row: {
          created_at: string
          escritorio_id: string
          id: string
          pago_em: string | null
          provedor: string | null
          provedor_fatura_id: string | null
          status: string
          url: string | null
          valor: number
          vencimento: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          escritorio_id: string
          id?: string
          pago_em?: string | null
          provedor?: string | null
          provedor_fatura_id?: string | null
          status: string
          url?: string | null
          valor: number
          vencimento?: string | null
        }
        Update: {
          created_at?: string
          escritorio_id?: string
          id?: string
          pago_em?: string | null
          provedor?: string | null
          provedor_fatura_id?: string | null
          status?: string
          url?: string | null
          valor?: number
          vencimento?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "faturas_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
        ]
      }
      feriados: {
        Row: {
          created_at: string
          data: string
          descricao: string
          escopo: string
          escritorio_id: string | null
          id: string
          municipio: string | null
          tribunal: string | null
          uf: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data: string
          descricao: string
          escopo: string
          escritorio_id?: string | null
          id?: string
          municipio?: string | null
          tribunal?: string | null
          uf?: string | null
        }
        Update: {
          created_at?: string
          data?: string
          descricao?: string
          escopo?: string
          escritorio_id?: string | null
          id?: string
          municipio?: string | null
          tribunal?: string | null
          uf?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "feriados_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
        ]
      }
      fluxos_automaticos: {
        Row: {
          acoes: NonNullable<Json>
          ativo: boolean
          condicoes: NonNullable<Json>
          created_at: string
          escritorio_id: string
          execucoes: number
          gatilho: string
          id: string
          nome: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          acoes?: NonNullable<Json>
          ativo?: boolean
          condicoes?: NonNullable<Json>
          created_at?: string
          escritorio_id: string
          execucoes?: number
          gatilho: string
          id?: string
          nome: string
          updated_at?: string
        }
        Update: {
          acoes?: NonNullable<Json>
          ativo?: boolean
          condicoes?: NonNullable<Json>
          created_at?: string
          escritorio_id?: string
          execucoes?: number
          gatilho?: string
          id?: string
          nome?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fluxos_automaticos_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
        ]
      }
      funil_etapas: {
        Row: {
          cor: string | null
          escritorio_id: string
          funil_id: string
          ganho: boolean
          id: string
          nome: string
          perdido: boolean
          posicao: number
        }
        ComputedFields: never
        Insert: {
          cor?: string | null
          escritorio_id: string
          funil_id: string
          ganho?: boolean
          id?: string
          nome: string
          perdido?: boolean
          posicao?: number
        }
        Update: {
          cor?: string | null
          escritorio_id?: string
          funil_id?: string
          ganho?: boolean
          id?: string
          nome?: string
          perdido?: boolean
          posicao?: number
        }
        Relationships: [
          {
            foreignKeyName: "funil_etapas_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "funil_etapas_funil_id_fkey"
            columns: ["funil_id"]
            isOneToOne: false
            referencedRelation: "funis"
            referencedColumns: ["id"]
          },
        ]
      }
      funis: {
        Row: {
          created_at: string
          escritorio_id: string
          id: string
          nome: string
          padrao: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          escritorio_id: string
          id?: string
          nome: string
          padrao?: boolean
        }
        Update: {
          created_at?: string
          escritorio_id?: string
          id?: string
          nome?: string
          padrao?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "funis_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
        ]
      }
      guias_custas: {
        Row: {
          codigo_barras: string | null
          created_at: string
          documento_id: string | null
          escritorio_id: string
          id: string
          lancamento_id: string | null
          processo_id: string
          reembolsavel: boolean
          status: string
          tipo: string
          tribunal: string | null
          valor: number
          vencimento: string | null
        }
        ComputedFields: never
        Insert: {
          codigo_barras?: string | null
          created_at?: string
          documento_id?: string | null
          escritorio_id: string
          id?: string
          lancamento_id?: string | null
          processo_id: string
          reembolsavel?: boolean
          status?: string
          tipo: string
          tribunal?: string | null
          valor: number
          vencimento?: string | null
        }
        Update: {
          codigo_barras?: string | null
          created_at?: string
          documento_id?: string | null
          escritorio_id?: string
          id?: string
          lancamento_id?: string | null
          processo_id?: string
          reembolsavel?: boolean
          status?: string
          tipo?: string
          tribunal?: string | null
          valor?: number
          vencimento?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "guias_custas_documento_id_fkey"
            columns: ["documento_id"]
            isOneToOne: false
            referencedRelation: "documentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "guias_custas_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "guias_custas_lancamento_id_fkey"
            columns: ["lancamento_id"]
            isOneToOne: false
            referencedRelation: "lancamentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "guias_custas_processo_id_fkey"
            columns: ["processo_id"]
            isOneToOne: false
            referencedRelation: "processos"
            referencedColumns: ["id"]
          },
        ]
      }
      ia_acoes: {
        Row: {
          conversa_id: string | null
          created_at: string
          descricao: string
          desfazer: Json | null
          desfeita_em: string | null
          entrada: NonNullable<Json>
          escritorio_id: string
          ferramenta: string
          id: string
          status: string
          usuario_id: string
        }
        ComputedFields: never
        Insert: {
          conversa_id?: string | null
          created_at?: string
          descricao: string
          desfazer?: Json | null
          desfeita_em?: string | null
          entrada?: NonNullable<Json>
          escritorio_id: string
          ferramenta: string
          id?: string
          status?: string
          usuario_id?: string
        }
        Update: {
          conversa_id?: string | null
          created_at?: string
          descricao?: string
          desfazer?: Json | null
          desfeita_em?: string | null
          entrada?: NonNullable<Json>
          escritorio_id?: string
          ferramenta?: string
          id?: string
          status?: string
          usuario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ia_acoes_conversa_id_fkey"
            columns: ["conversa_id"]
            isOneToOne: false
            referencedRelation: "ia_conversas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ia_acoes_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ia_acoes_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      ia_conversas: {
        Row: {
          created_at: string
          escritorio_id: string
          id: string
          mensagens: NonNullable<Json>
          modo: string
          processo_id: string | null
          titulo: string | null
          updated_at: string
          usuario_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          escritorio_id: string
          id?: string
          mensagens?: NonNullable<Json>
          modo: string
          processo_id?: string | null
          titulo?: string | null
          updated_at?: string
          usuario_id?: string
        }
        Update: {
          created_at?: string
          escritorio_id?: string
          id?: string
          mensagens?: NonNullable<Json>
          modo?: string
          processo_id?: string | null
          titulo?: string | null
          updated_at?: string
          usuario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ia_conversas_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ia_conversas_processo_id_fkey"
            columns: ["processo_id"]
            isOneToOne: false
            referencedRelation: "processos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ia_conversas_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      integracoes: {
        Row: {
          conectado_por: string | null
          config: NonNullable<Json>
          created_at: string
          escritorio_id: string
          id: string
          segredo_id: string | null
          status: string
          tipo: string
          ultimo_erro: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          conectado_por?: string | null
          config?: NonNullable<Json>
          created_at?: string
          escritorio_id: string
          id?: string
          segredo_id?: string | null
          status?: string
          tipo: string
          ultimo_erro?: string | null
          updated_at?: string
        }
        Update: {
          conectado_por?: string | null
          config?: NonNullable<Json>
          created_at?: string
          escritorio_id?: string
          id?: string
          segredo_id?: string | null
          status?: string
          tipo?: string
          ultimo_erro?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "integracoes_conectado_por_fkey"
            columns: ["conectado_por"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "integracoes_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
        ]
      }
      jurisprudencias: {
        Row: {
          created_at: string
          ementa: string
          escritorio_id: string
          id: string
          link: string | null
          referencia: string
          salva_por: string | null
          tese_id: string | null
          tribunal: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          ementa: string
          escritorio_id: string
          id?: string
          link?: string | null
          referencia: string
          salva_por?: string | null
          tese_id?: string | null
          tribunal: string
        }
        Update: {
          created_at?: string
          ementa?: string
          escritorio_id?: string
          id?: string
          link?: string | null
          referencia?: string
          salva_por?: string | null
          tese_id?: string | null
          tribunal?: string
        }
        Relationships: [
          {
            foreignKeyName: "jurisprudencias_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "jurisprudencias_salva_por_fkey"
            columns: ["salva_por"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "jurisprudencias_tese_id_fkey"
            columns: ["tese_id"]
            isOneToOne: false
            referencedRelation: "teses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "jurisprudencias_tese_id_fkey"
            columns: ["tese_id"]
            isOneToOne: false
            referencedRelation: "teses_resumo"
            referencedColumns: ["id"]
          },
        ]
      }
      lancamentos: {
        Row: {
          categoria: string
          cliente_id: string | null
          competencia: string | null
          conciliado: boolean
          contrato_id: string | null
          created_at: string
          criado_por: string | null
          descricao: string
          escritorio_id: string
          extrato_ref: string | null
          forma_pagamento: string | null
          id: string
          nfse_numero: string | null
          nfse_url: string | null
          pago_em: string | null
          parcela: number | null
          processo_id: string | null
          recorrencia_origem_id: string | null
          recorrente: boolean
          reembolsado_em: string | null
          reembolsavel: boolean
          socio_rateio: Json | null
          status: string
          tipo: string
          total_parcelas: number | null
          updated_at: string
          valor: number
          valor_pago: number | null
          vencimento: string
        }
        ComputedFields: never
        Insert: {
          categoria: string
          cliente_id?: string | null
          competencia?: string | null
          conciliado?: boolean
          contrato_id?: string | null
          created_at?: string
          criado_por?: string | null
          descricao: string
          escritorio_id: string
          extrato_ref?: string | null
          forma_pagamento?: string | null
          id?: string
          nfse_numero?: string | null
          nfse_url?: string | null
          pago_em?: string | null
          parcela?: number | null
          processo_id?: string | null
          recorrencia_origem_id?: string | null
          recorrente?: boolean
          reembolsado_em?: string | null
          reembolsavel?: boolean
          socio_rateio?: Json | null
          status?: string
          tipo: string
          total_parcelas?: number | null
          updated_at?: string
          valor: number
          valor_pago?: number | null
          vencimento: string
        }
        Update: {
          categoria?: string
          cliente_id?: string | null
          competencia?: string | null
          conciliado?: boolean
          contrato_id?: string | null
          created_at?: string
          criado_por?: string | null
          descricao?: string
          escritorio_id?: string
          extrato_ref?: string | null
          forma_pagamento?: string | null
          id?: string
          nfse_numero?: string | null
          nfse_url?: string | null
          pago_em?: string | null
          parcela?: number | null
          processo_id?: string | null
          recorrencia_origem_id?: string | null
          recorrente?: boolean
          reembolsado_em?: string | null
          reembolsavel?: boolean
          socio_rateio?: Json | null
          status?: string
          tipo?: string
          total_parcelas?: number | null
          updated_at?: string
          valor?: number
          valor_pago?: number | null
          vencimento?: string
        }
        Relationships: [
          {
            foreignKeyName: "lancamentos_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lancamentos_contrato_id_fkey"
            columns: ["contrato_id"]
            isOneToOne: false
            referencedRelation: "contratos_honorarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lancamentos_criado_por_fkey"
            columns: ["criado_por"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lancamentos_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lancamentos_processo_id_fkey"
            columns: ["processo_id"]
            isOneToOne: false
            referencedRelation: "processos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lancamentos_recorrencia_origem_id_fkey"
            columns: ["recorrencia_origem_id"]
            isOneToOne: false
            referencedRelation: "lancamentos"
            referencedColumns: ["id"]
          },
        ]
      }
      leads: {
        Row: {
          area: string | null
          assunto: string | null
          cliente_id: string | null
          created_at: string
          email: string | null
          escritorio_id: string
          etapa_id: string | null
          funil_id: string | null
          id: string
          nome: string
          origem: string | null
          perdido_motivo: string | null
          posicao: number
          responsavel_id: string | null
          respostas_triagem: Json | null
          telefone: string | null
          updated_at: string
          urgencia: string | null
          valor_estimado: number | null
        }
        ComputedFields: never
        Insert: {
          area?: string | null
          assunto?: string | null
          cliente_id?: string | null
          created_at?: string
          email?: string | null
          escritorio_id: string
          etapa_id?: string | null
          funil_id?: string | null
          id?: string
          nome: string
          origem?: string | null
          perdido_motivo?: string | null
          posicao?: number
          responsavel_id?: string | null
          respostas_triagem?: Json | null
          telefone?: string | null
          updated_at?: string
          urgencia?: string | null
          valor_estimado?: number | null
        }
        Update: {
          area?: string | null
          assunto?: string | null
          cliente_id?: string | null
          created_at?: string
          email?: string | null
          escritorio_id?: string
          etapa_id?: string | null
          funil_id?: string | null
          id?: string
          nome?: string
          origem?: string | null
          perdido_motivo?: string | null
          posicao?: number
          responsavel_id?: string | null
          respostas_triagem?: Json | null
          telefone?: string | null
          updated_at?: string
          urgencia?: string | null
          valor_estimado?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "leads_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leads_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leads_etapa_id_fkey"
            columns: ["etapa_id"]
            isOneToOne: false
            referencedRelation: "funil_etapas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leads_funil_id_fkey"
            columns: ["funil_id"]
            isOneToOne: false
            referencedRelation: "funis"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leads_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      mensagens: {
        Row: {
          anexos: NonNullable<Json>
          automatica: boolean
          autor_id: string | null
          conteudo: string | null
          conversa_id: string
          created_at: string
          direcao: string
          escritorio_id: string
          externo_id: string | null
          id: string
          processo_id: string | null
          responde_a: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          anexos?: NonNullable<Json>
          automatica?: boolean
          autor_id?: string | null
          conteudo?: string | null
          conversa_id: string
          created_at?: string
          direcao: string
          escritorio_id: string
          externo_id?: string | null
          id?: string
          processo_id?: string | null
          responde_a?: string | null
          status?: string
        }
        Update: {
          anexos?: NonNullable<Json>
          automatica?: boolean
          autor_id?: string | null
          conteudo?: string | null
          conversa_id?: string
          created_at?: string
          direcao?: string
          escritorio_id?: string
          externo_id?: string | null
          id?: string
          processo_id?: string | null
          responde_a?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "mensagens_autor_id_fkey"
            columns: ["autor_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mensagens_conversa_id_fkey"
            columns: ["conversa_id"]
            isOneToOne: false
            referencedRelation: "conversas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mensagens_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mensagens_processo_id_fkey"
            columns: ["processo_id"]
            isOneToOne: false
            referencedRelation: "processos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mensagens_responde_a_fkey"
            columns: ["responde_a"]
            isOneToOne: false
            referencedRelation: "mensagens"
            referencedColumns: ["id"]
          },
        ]
      }
      metas: {
        Row: {
          alvo: number
          created_at: string
          descricao: string | null
          escritorio_id: string
          id: string
          indicador: string
          periodo_fim: string
          periodo_inicio: string
          usuario_id: string | null
        }
        ComputedFields: never
        Insert: {
          alvo: number
          created_at?: string
          descricao?: string | null
          escritorio_id: string
          id?: string
          indicador: string
          periodo_fim: string
          periodo_inicio: string
          usuario_id?: string | null
        }
        Update: {
          alvo?: number
          created_at?: string
          descricao?: string | null
          escritorio_id?: string
          id?: string
          indicador?: string
          periodo_fim?: string
          periodo_inicio?: string
          usuario_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "metas_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "metas_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      modelos_documento: {
        Row: {
          area: string | null
          categoria: string
          conteudo_html: string
          created_at: string
          escritorio_id: string | null
          id: string
          nome: string
          updated_at: string
          usos: number
          variaveis: string[]
        }
        ComputedFields: never
        Insert: {
          area?: string | null
          categoria: string
          conteudo_html: string
          created_at?: string
          escritorio_id?: string | null
          id?: string
          nome: string
          updated_at?: string
          usos?: number
          variaveis?: string[]
        }
        Update: {
          area?: string | null
          categoria?: string
          conteudo_html?: string
          created_at?: string
          escritorio_id?: string | null
          id?: string
          nome?: string
          updated_at?: string
          usos?: number
          variaveis?: string[]
        }
        Relationships: [
          {
            foreignKeyName: "modelos_documento_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
        ]
      }
      monitoramentos: {
        Row: {
          ativo: boolean
          cliente_id: string | null
          created_at: string
          descricao: string | null
          escritorio_id: string
          id: string
          tipo: string
          uf: string | null
          ultima_execucao: string | null
          usuario_id: string | null
          valor: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          cliente_id?: string | null
          created_at?: string
          descricao?: string | null
          escritorio_id: string
          id?: string
          tipo: string
          uf?: string | null
          ultima_execucao?: string | null
          usuario_id?: string | null
          valor: string
        }
        Update: {
          ativo?: boolean
          cliente_id?: string | null
          created_at?: string
          descricao?: string | null
          escritorio_id?: string
          id?: string
          tipo?: string
          uf?: string | null
          ultima_execucao?: string | null
          usuario_id?: string | null
          valor?: string
        }
        Relationships: [
          {
            foreignKeyName: "monitoramentos_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "monitoramentos_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "monitoramentos_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      notificacoes: {
        Row: {
          corpo: string | null
          created_at: string
          escritorio_id: string
          id: string
          lida: boolean
          link: string | null
          metadados: NonNullable<Json>
          tipo: string
          titulo: string
          usuario_id: string | null
        }
        ComputedFields: never
        Insert: {
          corpo?: string | null
          created_at?: string
          escritorio_id: string
          id?: string
          lida?: boolean
          link?: string | null
          metadados?: NonNullable<Json>
          tipo: string
          titulo: string
          usuario_id?: string | null
        }
        Update: {
          corpo?: string | null
          created_at?: string
          escritorio_id?: string
          id?: string
          lida?: boolean
          link?: string | null
          metadados?: NonNullable<Json>
          tipo?: string
          titulo?: string
          usuario_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "notificacoes_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notificacoes_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      paginas_publicas: {
        Row: {
          ativa: boolean
          config: NonNullable<Json>
          created_at: string
          escritorio_id: string
          id: string
          slug: string
          tipo: string
          titulo: string
          usuario_id: string | null
        }
        ComputedFields: never
        Insert: {
          ativa?: boolean
          config?: NonNullable<Json>
          created_at?: string
          escritorio_id: string
          id?: string
          slug: string
          tipo: string
          titulo: string
          usuario_id?: string | null
        }
        Update: {
          ativa?: boolean
          config?: NonNullable<Json>
          created_at?: string
          escritorio_id?: string
          id?: string
          slug?: string
          tipo?: string
          titulo?: string
          usuario_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "paginas_publicas_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paginas_publicas_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      prazos: {
        Row: {
          alertas_enviados: NonNullable<Json>
          calculado_automaticamente: boolean
          concluido_em: string | null
          concluido_por: string | null
          contagem: string
          created_at: string
          criado_por: string | null
          data_fim: string | null
          data_inicio: string | null
          data_interna: string | null
          descricao: string | null
          dias: number | null
          dobro: boolean
          escalonar_dias_antes: number
          escritorio_id: string
          fundamento: string | null
          id: string
          processo_id: string | null
          publicacao_id: string | null
          responsavel_id: string | null
          status: string
          tipo: string
          titulo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          alertas_enviados?: NonNullable<Json>
          calculado_automaticamente?: boolean
          concluido_em?: string | null
          concluido_por?: string | null
          contagem?: string
          created_at?: string
          criado_por?: string | null
          data_fim?: string | null
          data_inicio?: string | null
          data_interna?: string | null
          descricao?: string | null
          dias?: number | null
          dobro?: boolean
          escalonar_dias_antes?: number
          escritorio_id: string
          fundamento?: string | null
          id?: string
          processo_id?: string | null
          publicacao_id?: string | null
          responsavel_id?: string | null
          status?: string
          tipo?: string
          titulo: string
          updated_at?: string
        }
        Update: {
          alertas_enviados?: NonNullable<Json>
          calculado_automaticamente?: boolean
          concluido_em?: string | null
          concluido_por?: string | null
          contagem?: string
          created_at?: string
          criado_por?: string | null
          data_fim?: string | null
          data_inicio?: string | null
          data_interna?: string | null
          descricao?: string | null
          dias?: number | null
          dobro?: boolean
          escalonar_dias_antes?: number
          escritorio_id?: string
          fundamento?: string | null
          id?: string
          processo_id?: string | null
          publicacao_id?: string | null
          responsavel_id?: string | null
          status?: string
          tipo?: string
          titulo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "prazos_concluido_por_fkey"
            columns: ["concluido_por"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prazos_criado_por_fkey"
            columns: ["criado_por"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prazos_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prazos_processo_id_fkey"
            columns: ["processo_id"]
            isOneToOne: false
            referencedRelation: "processos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prazos_publicacao_id_fkey"
            columns: ["publicacao_id"]
            isOneToOne: false
            referencedRelation: "publicacoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prazos_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      processo_membros: {
        Row: {
          created_at: string
          escritorio_id: string
          papel: string
          processo_id: string
          usuario_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          escritorio_id: string
          papel?: string
          processo_id: string
          usuario_id: string
        }
        Update: {
          created_at?: string
          escritorio_id?: string
          papel?: string
          processo_id?: string
          usuario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "processo_membros_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "processo_membros_processo_id_fkey"
            columns: ["processo_id"]
            isOneToOne: false
            referencedRelation: "processos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "processo_membros_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      processo_partes: {
        Row: {
          advogados: NonNullable<Json>
          cliente_id: string | null
          created_at: string
          documento: string | null
          documento_digitos: string | null
          e_cliente: boolean
          escritorio_id: string
          id: string
          nome: string
          polo: string
          processo_id: string
        }
        ComputedFields: never
        Insert: {
          advogados?: NonNullable<Json>
          cliente_id?: string | null
          created_at?: string
          documento?: string | null
          documento_digitos?: never
          e_cliente?: boolean
          escritorio_id: string
          id?: string
          nome: string
          polo: string
          processo_id: string
        }
        Update: {
          advogados?: NonNullable<Json>
          cliente_id?: string | null
          created_at?: string
          documento?: string | null
          documento_digitos?: never
          e_cliente?: boolean
          escritorio_id?: string
          id?: string
          nome?: string
          polo?: string
          processo_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "processo_partes_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "processo_partes_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "processo_partes_processo_id_fkey"
            columns: ["processo_id"]
            isOneToOne: false
            referencedRelation: "processos"
            referencedColumns: ["id"]
          },
        ]
      }
      processos: {
        Row: {
          area: string | null
          assunto: string | null
          campos_extras: NonNullable<Json>
          classe: string | null
          cliente_id: string | null
          comarca: string | null
          created_at: string
          data_distribuicao: string | null
          escritorio_id: string
          etiquetas: string[]
          fase: string | null
          id: string
          instancia: string | null
          monitorado: boolean
          numero_cnj: string | null
          numero_digitos: string | null
          orgao: string | null
          parte_contraria: string | null
          polo_cliente: string | null
          processo_pai_id: string | null
          protocolo: string | null
          relacao_pai: string | null
          responsavel_id: string | null
          resultado: string | null
          resumo_ia: string | null
          resumo_ia_em: string | null
          risco: string | null
          segredo_justica: boolean
          sigiloso: boolean
          sistema: string | null
          status: string
          tipo: string
          titulo: string | null
          tribunal: string | null
          uf: string | null
          ultima_movimentacao_em: string | null
          ultima_sincronizacao: string | null
          updated_at: string
          valor_causa: number | null
          valor_provisao: number | null
          vara: string | null
        }
        ComputedFields: never
        Insert: {
          area?: string | null
          assunto?: string | null
          campos_extras?: NonNullable<Json>
          classe?: string | null
          cliente_id?: string | null
          comarca?: string | null
          created_at?: string
          data_distribuicao?: string | null
          escritorio_id: string
          etiquetas?: string[]
          fase?: string | null
          id?: string
          instancia?: string | null
          monitorado?: boolean
          numero_cnj?: string | null
          numero_digitos?: never
          orgao?: string | null
          parte_contraria?: string | null
          polo_cliente?: string | null
          processo_pai_id?: string | null
          protocolo?: string | null
          relacao_pai?: string | null
          responsavel_id?: string | null
          resultado?: string | null
          resumo_ia?: string | null
          resumo_ia_em?: string | null
          risco?: string | null
          segredo_justica?: boolean
          sigiloso?: boolean
          sistema?: string | null
          status?: string
          tipo?: string
          titulo?: string | null
          tribunal?: string | null
          uf?: string | null
          ultima_movimentacao_em?: string | null
          ultima_sincronizacao?: string | null
          updated_at?: string
          valor_causa?: number | null
          valor_provisao?: number | null
          vara?: string | null
        }
        Update: {
          area?: string | null
          assunto?: string | null
          campos_extras?: NonNullable<Json>
          classe?: string | null
          cliente_id?: string | null
          comarca?: string | null
          created_at?: string
          data_distribuicao?: string | null
          escritorio_id?: string
          etiquetas?: string[]
          fase?: string | null
          id?: string
          instancia?: string | null
          monitorado?: boolean
          numero_cnj?: string | null
          numero_digitos?: never
          orgao?: string | null
          parte_contraria?: string | null
          polo_cliente?: string | null
          processo_pai_id?: string | null
          protocolo?: string | null
          relacao_pai?: string | null
          responsavel_id?: string | null
          resultado?: string | null
          resumo_ia?: string | null
          resumo_ia_em?: string | null
          risco?: string | null
          segredo_justica?: boolean
          sigiloso?: boolean
          sistema?: string | null
          status?: string
          tipo?: string
          titulo?: string | null
          tribunal?: string | null
          uf?: string | null
          ultima_movimentacao_em?: string | null
          ultima_sincronizacao?: string | null
          updated_at?: string
          valor_causa?: number | null
          valor_provisao?: number | null
          vara?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "processos_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "processos_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "processos_processo_pai_id_fkey"
            columns: ["processo_pai_id"]
            isOneToOne: false
            referencedRelation: "processos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "processos_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      publicacoes: {
        Row: {
          atribuida_a: string | null
          created_at: string
          data_disponibilizacao: string | null
          data_publicacao: string | null
          diario: string | null
          escritorio_id: string
          hash: string | null
          id: string
          monitoramento_id: string | null
          numero_cnj: string | null
          prazo_sugerido: Json | null
          processo_id: string | null
          status: string
          texto: string
          texto_simples: string | null
          tipo: string
          tratada_em: string | null
          tratada_por: string | null
          tribunal: string | null
          urgencia: string | null
        }
        ComputedFields: never
        Insert: {
          atribuida_a?: string | null
          created_at?: string
          data_disponibilizacao?: string | null
          data_publicacao?: string | null
          diario?: string | null
          escritorio_id: string
          hash?: string | null
          id?: string
          monitoramento_id?: string | null
          numero_cnj?: string | null
          prazo_sugerido?: Json | null
          processo_id?: string | null
          status?: string
          texto: string
          texto_simples?: string | null
          tipo?: string
          tratada_em?: string | null
          tratada_por?: string | null
          tribunal?: string | null
          urgencia?: string | null
        }
        Update: {
          atribuida_a?: string | null
          created_at?: string
          data_disponibilizacao?: string | null
          data_publicacao?: string | null
          diario?: string | null
          escritorio_id?: string
          hash?: string | null
          id?: string
          monitoramento_id?: string | null
          numero_cnj?: string | null
          prazo_sugerido?: Json | null
          processo_id?: string | null
          status?: string
          texto?: string
          texto_simples?: string | null
          tipo?: string
          tratada_em?: string | null
          tratada_por?: string | null
          tribunal?: string | null
          urgencia?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "publicacoes_atribuida_a_fkey"
            columns: ["atribuida_a"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "publicacoes_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "publicacoes_monitoramento_id_fkey"
            columns: ["monitoramento_id"]
            isOneToOne: false
            referencedRelation: "monitoramentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "publicacoes_processo_id_fkey"
            columns: ["processo_id"]
            isOneToOne: false
            referencedRelation: "processos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "publicacoes_tratada_por_fkey"
            columns: ["tratada_por"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      rate_limits: {
        Row: {
          chave: string
          contador: number
          janela_inicio: string
        }
        ComputedFields: never
        Insert: {
          chave: string
          contador?: number
          janela_inicio?: string
        }
        Update: {
          chave?: string
          contador?: number
          janela_inicio?: string
        }
        Relationships: []
      }
      regua_cobranca: {
        Row: {
          ativo: boolean
          canal: string
          dias_relativos: number
          escritorio_id: string
          id: string
          mensagem: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          canal?: string
          dias_relativos: number
          escritorio_id: string
          id?: string
          mensagem: string
        }
        Update: {
          ativo?: boolean
          canal?: string
          dias_relativos?: number
          escritorio_id?: string
          id?: string
          mensagem?: string
        }
        Relationships: [
          {
            foreignKeyName: "regua_cobranca_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
        ]
      }
      reunioes: {
        Row: {
          ata: string | null
          audiencia_id: string | null
          cliente_id: string | null
          created_at: string
          criado_por: string | null
          data: string
          duracao_segundos: number | null
          escritorio_id: string
          gravacao_path: string | null
          id: string
          participantes: NonNullable<Json>
          processo_id: string | null
          status: string
          tarefas_sugeridas: NonNullable<Json>
          titulo: string
          transcricao: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ata?: string | null
          audiencia_id?: string | null
          cliente_id?: string | null
          created_at?: string
          criado_por?: string | null
          data?: string
          duracao_segundos?: number | null
          escritorio_id: string
          gravacao_path?: string | null
          id?: string
          participantes?: NonNullable<Json>
          processo_id?: string | null
          status?: string
          tarefas_sugeridas?: NonNullable<Json>
          titulo: string
          transcricao?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          ata?: string | null
          audiencia_id?: string | null
          cliente_id?: string | null
          created_at?: string
          criado_por?: string | null
          data?: string
          duracao_segundos?: number | null
          escritorio_id?: string
          gravacao_path?: string | null
          id?: string
          participantes?: NonNullable<Json>
          processo_id?: string | null
          status?: string
          tarefas_sugeridas?: NonNullable<Json>
          titulo?: string
          transcricao?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "reunioes_audiencia_id_fkey"
            columns: ["audiencia_id"]
            isOneToOne: false
            referencedRelation: "audiencias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reunioes_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reunioes_criado_por_fkey"
            columns: ["criado_por"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reunioes_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reunioes_processo_id_fkey"
            columns: ["processo_id"]
            isOneToOne: false
            referencedRelation: "processos"
            referencedColumns: ["id"]
          },
        ]
      }
      revisoes_documento: {
        Row: {
          comentario: string | null
          created_at: string
          decidido_em: string | null
          documento_id: string
          escritorio_id: string
          etapa: number
          id: string
          processo_id: string | null
          revisor_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          comentario?: string | null
          created_at?: string
          decidido_em?: string | null
          documento_id: string
          escritorio_id: string
          etapa: number
          id?: string
          processo_id?: string | null
          revisor_id: string
          status?: string
        }
        Update: {
          comentario?: string | null
          created_at?: string
          decidido_em?: string | null
          documento_id?: string
          escritorio_id?: string
          etapa?: number
          id?: string
          processo_id?: string | null
          revisor_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "revisoes_documento_documento_id_fkey"
            columns: ["documento_id"]
            isOneToOne: false
            referencedRelation: "documentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "revisoes_documento_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "revisoes_documento_processo_id_fkey"
            columns: ["processo_id"]
            isOneToOne: false
            referencedRelation: "processos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "revisoes_documento_revisor_id_fkey"
            columns: ["revisor_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      suspensoes_prazo: {
        Row: {
          created_at: string
          escritorio_id: string | null
          fim: string
          id: string
          inicio: string
          motivo: string
          tribunal: string | null
          uf: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          escritorio_id?: string | null
          fim: string
          id?: string
          inicio: string
          motivo: string
          tribunal?: string | null
          uf?: string | null
        }
        Update: {
          created_at?: string
          escritorio_id?: string | null
          fim?: string
          id?: string
          inicio?: string
          motivo?: string
          tribunal?: string | null
          uf?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "suspensoes_prazo_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
        ]
      }
      tarefas: {
        Row: {
          checklist: NonNullable<Json>
          cliente_id: string | null
          concluida_em: string | null
          created_at: string
          criado_por: string | null
          descricao: string | null
          escritorio_id: string
          id: string
          origem: string
          posicao: number
          prazo: string | null
          prazo_id: string | null
          prioridade: string
          processo_id: string | null
          recorrencia: string | null
          responsavel_id: string | null
          status: string
          titulo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          checklist?: NonNullable<Json>
          cliente_id?: string | null
          concluida_em?: string | null
          created_at?: string
          criado_por?: string | null
          descricao?: string | null
          escritorio_id: string
          id?: string
          origem?: string
          posicao?: number
          prazo?: string | null
          prazo_id?: string | null
          prioridade?: string
          processo_id?: string | null
          recorrencia?: string | null
          responsavel_id?: string | null
          status?: string
          titulo: string
          updated_at?: string
        }
        Update: {
          checklist?: NonNullable<Json>
          cliente_id?: string | null
          concluida_em?: string | null
          created_at?: string
          criado_por?: string | null
          descricao?: string | null
          escritorio_id?: string
          id?: string
          origem?: string
          posicao?: number
          prazo?: string | null
          prazo_id?: string | null
          prioridade?: string
          processo_id?: string | null
          recorrencia?: string | null
          responsavel_id?: string | null
          status?: string
          titulo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tarefas_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tarefas_criado_por_fkey"
            columns: ["criado_por"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tarefas_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tarefas_prazo_id_fkey"
            columns: ["prazo_id"]
            isOneToOne: false
            referencedRelation: "prazos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tarefas_processo_id_fkey"
            columns: ["processo_id"]
            isOneToOne: false
            referencedRelation: "processos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tarefas_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      tese_usos: {
        Row: {
          created_at: string
          documento_id: string | null
          escritorio_id: string
          id: string
          peca_vencedora: boolean
          processo_id: string | null
          resultado: string | null
          tese_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          documento_id?: string | null
          escritorio_id: string
          id?: string
          peca_vencedora?: boolean
          processo_id?: string | null
          resultado?: string | null
          tese_id: string
        }
        Update: {
          created_at?: string
          documento_id?: string | null
          escritorio_id?: string
          id?: string
          peca_vencedora?: boolean
          processo_id?: string | null
          resultado?: string | null
          tese_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tese_usos_documento_id_fkey"
            columns: ["documento_id"]
            isOneToOne: false
            referencedRelation: "documentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tese_usos_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tese_usos_processo_id_fkey"
            columns: ["processo_id"]
            isOneToOne: false
            referencedRelation: "processos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tese_usos_tese_id_fkey"
            columns: ["tese_id"]
            isOneToOne: false
            referencedRelation: "teses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tese_usos_tese_id_fkey"
            columns: ["tese_id"]
            isOneToOne: false
            referencedRelation: "teses_resumo"
            referencedColumns: ["id"]
          },
        ]
      }
      teses: {
        Row: {
          area: string | null
          autor_id: string | null
          created_at: string
          descricao: string | null
          escritorio_id: string
          fundamento: string | null
          id: string
          titulo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          area?: string | null
          autor_id?: string | null
          created_at?: string
          descricao?: string | null
          escritorio_id: string
          fundamento?: string | null
          id?: string
          titulo: string
          updated_at?: string
        }
        Update: {
          area?: string | null
          autor_id?: string | null
          created_at?: string
          descricao?: string | null
          escritorio_id?: string
          fundamento?: string | null
          id?: string
          titulo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "teses_autor_id_fkey"
            columns: ["autor_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teses_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
        ]
      }
      timesheet: {
        Row: {
          cliente_id: string | null
          created_at: string
          descricao: string
          escritorio_id: string
          faturavel: boolean
          fim: string | null
          id: string
          inicio: string
          lancamento_id: string | null
          minutos: number | null
          processo_id: string | null
          usuario_id: string
          valor_hora: number | null
        }
        ComputedFields: never
        Insert: {
          cliente_id?: string | null
          created_at?: string
          descricao: string
          escritorio_id: string
          faturavel?: boolean
          fim?: string | null
          id?: string
          inicio: string
          lancamento_id?: string | null
          minutos?: never
          processo_id?: string | null
          usuario_id?: string
          valor_hora?: number | null
        }
        Update: {
          cliente_id?: string | null
          created_at?: string
          descricao?: string
          escritorio_id?: string
          faturavel?: boolean
          fim?: string | null
          id?: string
          inicio?: string
          lancamento_id?: string | null
          minutos?: never
          processo_id?: string | null
          usuario_id?: string
          valor_hora?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "timesheet_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "timesheet_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "timesheet_lancamento_id_fkey"
            columns: ["lancamento_id"]
            isOneToOne: false
            referencedRelation: "lancamentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "timesheet_processo_id_fkey"
            columns: ["processo_id"]
            isOneToOne: false
            referencedRelation: "processos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "timesheet_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      uso_ia: {
        Row: {
          created_at: string
          custo_usd: number
          escritorio_id: string
          id: string
          modelo: string | null
          recurso: string
          tokens_entrada: number
          tokens_saida: number
          usuario_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          custo_usd?: number
          escritorio_id: string
          id?: string
          modelo?: string | null
          recurso: string
          tokens_entrada?: number
          tokens_saida?: number
          usuario_id?: string | null
        }
        Update: {
          created_at?: string
          custo_usd?: number
          escritorio_id?: string
          id?: string
          modelo?: string | null
          recurso?: string
          tokens_entrada?: number
          tokens_saida?: number
          usuario_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "uso_ia_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "uso_ia_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      usuarios: {
        Row: {
          ativo: boolean
          avatar_path: string | null
          created_at: string
          email: string
          escritorio_id: string | null
          id: string
          is_platform_staff: boolean
          nome: string
          oab_numero: string | null
          oab_uf: string | null
          perfil: string
          preferencias: NonNullable<Json>
          privacidade_aceita_em: string | null
          privacidade_versao: string | null
          telefone: string | null
          ultimo_acesso_em: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          avatar_path?: string | null
          created_at?: string
          email: string
          escritorio_id?: string | null
          id: string
          is_platform_staff?: boolean
          nome?: string
          oab_numero?: string | null
          oab_uf?: string | null
          perfil?: string
          preferencias?: NonNullable<Json>
          privacidade_aceita_em?: string | null
          privacidade_versao?: string | null
          telefone?: string | null
          ultimo_acesso_em?: string | null
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          avatar_path?: string | null
          created_at?: string
          email?: string
          escritorio_id?: string | null
          id?: string
          is_platform_staff?: boolean
          nome?: string
          oab_numero?: string | null
          oab_uf?: string | null
          perfil?: string
          preferencias?: NonNullable<Json>
          privacidade_aceita_em?: string | null
          privacidade_versao?: string | null
          telefone?: string | null
          ultimo_acesso_em?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "usuarios_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
        ]
      }
      valores_judiciais: {
        Row: {
          ano_orcamento: number | null
          cliente_id: string | null
          created_at: string
          custas_descontadas: number
          data_deposito: string | null
          data_levantamento: string | null
          ente_devedor: string | null
          escritorio_id: string
          etapa: string
          honorarios_valor: number | null
          id: string
          lancamento_honorarios_id: string | null
          observacoes: string | null
          percentual_honorarios: number | null
          posicao_fila: string | null
          prestacao_publicada_em: string | null
          previsao_pagamento: string | null
          processo_id: string
          repassado_em: string | null
          tipo: string
          updated_at: string
          valor: number
          valor_liquido_cliente: number | null
        }
        ComputedFields: never
        Insert: {
          ano_orcamento?: number | null
          cliente_id?: string | null
          created_at?: string
          custas_descontadas?: number
          data_deposito?: string | null
          data_levantamento?: string | null
          ente_devedor?: string | null
          escritorio_id: string
          etapa?: string
          honorarios_valor?: number | null
          id?: string
          lancamento_honorarios_id?: string | null
          observacoes?: string | null
          percentual_honorarios?: number | null
          posicao_fila?: string | null
          prestacao_publicada_em?: string | null
          previsao_pagamento?: string | null
          processo_id: string
          repassado_em?: string | null
          tipo: string
          updated_at?: string
          valor: number
          valor_liquido_cliente?: never
        }
        Update: {
          ano_orcamento?: number | null
          cliente_id?: string | null
          created_at?: string
          custas_descontadas?: number
          data_deposito?: string | null
          data_levantamento?: string | null
          ente_devedor?: string | null
          escritorio_id?: string
          etapa?: string
          honorarios_valor?: number | null
          id?: string
          lancamento_honorarios_id?: string | null
          observacoes?: string | null
          percentual_honorarios?: number | null
          posicao_fila?: string | null
          prestacao_publicada_em?: string | null
          previsao_pagamento?: string | null
          processo_id?: string
          repassado_em?: string | null
          tipo?: string
          updated_at?: string
          valor?: number
          valor_liquido_cliente?: never
        }
        Relationships: [
          {
            foreignKeyName: "valores_judiciais_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "valores_judiciais_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "valores_judiciais_lancamento_honorarios_id_fkey"
            columns: ["lancamento_honorarios_id"]
            isOneToOne: false
            referencedRelation: "lancamentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "valores_judiciais_processo_id_fkey"
            columns: ["processo_id"]
            isOneToOne: false
            referencedRelation: "processos"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      teses_resumo: {
        Row: {
          area: string | null
          casos_decididos: number | null
          escritorio_id: string | null
          fundamento: string | null
          id: string | null
          pecas_vencedoras: number | null
          taxa_exito: number | null
          titulo: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "teses_escritorio_id_fkey"
            columns: ["escritorio_id"]
            isOneToOne: false
            referencedRelation: "escritorios"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      agendar_publico: {
        Args: {
          p_email: string
          p_inicio: string
          p_nome: string
          p_slug: string
          p_telefone: string
          p_tipo: string
        }
        Returns: string
      }
      anonimizar_cliente: { Args: { p_cliente_id: string }; Returns: undefined }
      assinar_por_token: {
        Args: { p_ip?: string; p_token: string; p_user_agent?: string }
        Returns: boolean
      }
      assinatura_por_token: { Args: { p_token: string }; Returns: Json }
      busca_global: {
        Args: { p_limite?: number; p_termo: string }
        Returns: {
          id: string
          subtitulo: string
          tipo: string
          titulo: string
        }[]
      }
      buscar_trechos: {
        Args: { p_embedding: string; p_limite?: number; p_processo_id: string }
        Returns: {
          conteudo: string
          documento_id: string
          id: string
          pagina_fim: number
          pagina_inicio: number
          similaridade: number
        }[]
      }
      calcular_prazo: {
        Args: {
          p_contagem?: string
          p_dias: number
          p_dobro?: boolean
          p_escritorio_id?: string
          p_inicio: string
          p_municipio?: string
          p_tribunal?: string
          p_uf?: string
        }
        Returns: string
      }
      consumir_rate_limit: {
        Args: { p_chave: string; p_janela_segundos: number; p_limite: number }
        Returns: boolean
      }
      criar_escritorio_teste: {
        Args: {
          p_email: string
          p_nome: string
          p_nome_escritorio: string
          p_oab_numero?: string
          p_oab_uf?: string
          p_politica_versao?: string
          p_porte?: string
          p_telefone?: string
          p_user_id: string
        }
        Returns: string
      }
      current_escritorio_id: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      current_perfil: { Args: Record<PropertyKey, never>; Returns: string }
      data_publicacao: {
        Args: {
          p_disponibilizacao: string
          p_escritorio_id?: string
          p_municipio?: string
          p_tribunal?: string
          p_uf?: string
        }
        Returns: string
      }
      dias_nao_uteis: {
        Args: {
          p_ate: string
          p_de: string
          p_municipio?: string
          p_tribunal?: string
          p_uf?: string
        }
        Returns: {
          data: string
          motivo: string
        }[]
      }
      eh_dia_util: {
        Args: {
          p_data: string
          p_escritorio_id?: string
          p_municipio?: string
          p_tribunal?: string
          p_uf?: string
        }
        Returns: boolean
      }
      enviar_triagem: {
        Args: {
          p_email: string
          p_nome: string
          p_respostas: Json
          p_slug: string
          p_telefone: string
        }
        Returns: string
      }
      ingerir_andamentos: {
        Args: { p_itens: Json; p_processo_id: string }
        Returns: number
      }
      ingerir_publicacao: {
        Args: { p_dados: Json; p_escritorio_id: string }
        Returns: string
      }
      is_platform_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      normalizar: { Args: { p_texto: string }; Returns: string }
      pagina_publica: { Args: { p_slug: string }; Returns: Json }
      painel_growthfy: { Args: Record<PropertyKey, never>; Returns: Json }
      painel_inicio: { Args: Record<PropertyKey, never>; Returns: Json }
      pascoa: { Args: { p_ano: number }; Returns: string }
      pode_ver_processo: { Args: { p_processo_id: string }; Returns: boolean }
      proximo_dia_util: {
        Args: {
          p_data: string
          p_escritorio_id?: string
          p_municipio?: string
          p_tribunal?: string
          p_uf?: string
        }
        Returns: string
      }
      registrar_acesso_processo: {
        Args: { p_processo_id: string }
        Returns: undefined
      }
      so_digitos: { Args: { p_texto: string }; Returns: string }
      tem_perfil: { Args: { p_perfis: string[] }; Returns: boolean }
      verificar_conflito: {
        Args: { p_documento?: string; p_nome?: string }
        Returns: {
          nome: string
          numero_cnj: string
          origem: string
          polo: string
          processo_id: string
        }[]
      }
      vincular_convite: {
        Args: { p_convite_id: string; p_user_id: string }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
