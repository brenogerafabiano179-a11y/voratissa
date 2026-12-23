// Artigos da Central de Ajuda. Cada artigo descreve o que existe hoje no sistema.
// "rota" abre a tela do assunto; recursos ainda em ativação estão marcados como tal no texto.

export type Artigo = { id: string; categoria: string; titulo: string; texto: string[]; passos?: string[]; rota?: string; rotuloRota?: string }

export const CATEGORIAS: [string, string][] = [
  ["primeiros", "Primeiros passos"],
  ["processos", "Processos"],
  ["prazos", "Prazos, agenda e audiências"],
  ["tarefas", "Tarefas e diligências"],
  ["clientes", "Clientes e atendimento"],
  ["documentos", "Documentos e modelos"],
  ["financeiro", "Financeiro"],
  ["ferramentas", "Cálculos, relatórios e conhecimento"],
  ["equipe", "Equipe e permissões"],
  ["conta", "Plano, segurança e conta"],
]

export const ARTIGOS: Artigo[] = [
  // Primeiros passos
  {
    id: "configurar", categoria: "primeiros", titulo: "Configurar o escritório",
    texto: ["Os dados do escritório aparecem nos documentos gerados e a UF entra no cálculo de prazos, porque define os feriados estaduais."],
    passos: ["Abra Configurações → Escritório.", "Preencha nome, CNPJ, cidade, UF, telefone e e-mail.", "Em Meu perfil, confira seu nome, OAB e telefone.", "Clique em Salvar."],
    rota: "configuracoes", rotuloRota: "Abrir Configurações",
  },
  {
    id: "comecar", categoria: "primeiros", titulo: "Por onde começar nos primeiros dias",
    texto: ["A tela Início mostra uma lista de primeiros passos que vai sendo marcada sozinha conforme você usa o sistema."],
    passos: ["Configure os dados do escritório.", "Traga seus clientes e processos por planilha (Clientes ou Processos → Importar planilha) ou cadastre os principais.", "Cadastre os prazos que estão correndo.", "Convide a equipe em Equipe.", "Registre os honorários a receber em Financeiro."],
    rota: "inicio", rotuloRota: "Ir para o Início",
  },
  {
    id: "importar", categoria: "primeiros", titulo: "Importar clientes e processos de uma planilha",
    texto: ["Aceita arquivos .xlsx e .csv, inclusive exportados de outros sistemas. O DireitoGest reconhece as colunas pelo nome, mostra uma prévia e pula os registros que já estão cadastrados.", "Na importação de processos, clientes que ainda não existem podem ser criados na hora."],
    passos: ["Abra Clientes ou Processos e clique em Importar planilha.", "Se quiser, baixe o modelo de planilha e preencha.", "Envie o arquivo e confira se cada coluna foi ligada ao campo certo.", "Veja a prévia e confirme a importação."],
    rota: "importar", rotuloRota: "Abrir importação",
  },
  {
    id: "atalhos", categoria: "primeiros", titulo: "Busca rápida, botão Novo e atalhos",
    texto: ["A busca no topo encontra processos, clientes e ações; use Ctrl + K (⌘ + K no Mac) para abrir de qualquer tela.", "O botão Novo cria processo, cliente, prazo, tarefa e outros itens sem sair da tela atual.", "Atalhos: N cria um item novo, T alterna entre tema claro e escuro, ? mostra todos os atalhos e Esc fecha janelas."],
  },

  // Processos
  {
    id: "novo-processo", categoria: "processos", titulo: "Cadastrar um processo",
    texto: ["Antes de salvar, o sistema procura o nome da parte contrária entre clientes e partes já cadastrados. Se encontrar, mostra o possível conflito de interesses e pede para você salvar de novo para confirmar."],
    passos: ["Abra Processos → Novo processo (ou use o botão Novo).", "Informe o número CNJ, o título ou ação, o cliente e a posição dele, a parte contrária, a área e a fase.", "Complete tribunal, comarca, vara, valor da causa, risco e responsável, se quiser.", "Salve. O processo ganha uma ficha com abas."],
    rota: "novo-processo", rotuloRota: "Cadastrar processo",
  },
  {
    id: "ficha-processo", categoria: "processos", titulo: "A ficha do processo",
    texto: ["Cada processo tem as abas Resumo, Andamentos, Prazos, Tarefas, Partes, Documentos, Comentários e Financeiro. Tudo o que você cadastra dentro da ficha já fica vinculado ao processo.", "Os comentários são internos: servem para a equipe registrar combinados e recados sobre o caso."],
    rota: "processos", rotuloRota: "Abrir Processos",
  },
  {
    id: "sigiloso", categoria: "processos", titulo: "Processos sigilosos",
    texto: ["Marque \"Processo sigiloso\" no cadastro. Ele passa a aparecer só para os sócios e para as pessoas vinculadas ao processo.", "Disponível nos planos Escritório e Elite."],
  },
  {
    id: "empresarial", categoria: "processos", titulo: "Casos consultivos (Jurídico Empresarial)",
    texto: ["Contratos, pareceres, societário e compliance que não são processos judiciais ficam em Jurídico Empresarial, com a mesma ficha, prazos, tarefas e documentos."],
    rota: "empresarial", rotuloRota: "Abrir Jurídico Empresarial",
  },
  {
    id: "publicacoes", categoria: "processos", titulo: "Publicações e intimações",
    texto: ["A captura automática de publicações pela OAB está em ativação. Por enquanto, registre a publicação em Publicações, com a data, o diário e o texto, e vincule ao processo.", "Marque como tratada quando já tiver criado o prazo ou a tarefa correspondente. A tela separa não lidas, lidas e tratadas."],
    rota: "publicacoes", rotuloRota: "Abrir Publicações",
  },

  // Prazos
  {
    id: "prazo", categoria: "prazos", titulo: "Como o prazo é calculado",
    texto: ["Informe a data da intimação ou publicação e a quantidade de dias. O DireitoGest começa a contar no primeiro dia útil seguinte, pula sábados, domingos, feriados nacionais, estaduais (pela UF) e o recesso forense de 20/12 a 20/01, e marca um prazo interno 2 dias úteis antes do vencimento.", "Marque \"Prazo em dobro\" para Fazenda Pública, Defensoria ou litisconsortes com advogados diferentes. Se preferir, informe o vencimento direto.", "O cálculo ajuda, mas a conferência final é do advogado: feriados municipais e suspensões de expediente de cada tribunal podem não estar no sistema."],
    passos: ["Abra Prazos e Agenda (ou a aba Prazos da ficha do processo).", "Clique em Novo prazo e escolha o processo.", "Informe a data, a quantidade de dias e a contagem.", "Escolha o responsável e salve."],
    rota: "agenda", rotuloRota: "Abrir Prazos e Agenda",
  },
  {
    id: "compromissos", categoria: "prazos", titulo: "Compromissos e agenda",
    texto: ["Na aba Compromissos de Prazos e Agenda ficam reuniões, atendimentos e qualquer outro evento do escritório, com local ou link de videochamada, processo e cliente vinculados."],
    rota: "agenda", rotuloRota: "Abrir agenda",
  },
  {
    id: "audiencias", categoria: "prazos", titulo: "Audiências",
    texto: ["Cadastre a audiência com data e hora, tipo, local ou link da sala virtual e o processo. Depois, registre o resultado e as anotações. A tela separa as agendadas das realizadas."],
    rota: "audiencias", rotuloRota: "Abrir Audiências",
  },

  // Tarefas
  {
    id: "tarefas", categoria: "tarefas", titulo: "Quadro de tarefas",
    texto: ["As tarefas ficam em quatro etapas: a fazer, em andamento, revisão e concluída. Arraste o cartão de uma etapa para outra.", "Cada tarefa tem responsável, prioridade, prazo e, se quiser, o processo. Use \"Só as minhas\" para ver apenas o que é seu."],
    rota: "tarefas", rotuloRota: "Abrir Tarefas",
  },
  {
    id: "diligencias", categoria: "tarefas", titulo: "Diligências e correspondentes",
    texto: ["Em Diligências, registre atos em outras comarcas (cópias, protocolos, audiências) com instruções, data e valor. Na aba Correspondentes, mantenha sua rede de parceiros com comarca, OAB e contato."],
    rota: "diligencias", rotuloRota: "Abrir Diligências",
  },

  // Clientes
  {
    id: "clientes", categoria: "clientes", titulo: "Cadastrar clientes",
    texto: ["Cadastre pessoa física ou jurídica com documento, contatos, endereço e origem (indicação, site, Instagram...). A ficha do cliente reúne dados, processos, financeiro e documentos."],
    rota: "clientes", rotuloRota: "Abrir Clientes",
  },
  {
    id: "funil", categoria: "clientes", titulo: "Funil de captação",
    texto: ["Na aba Funil de captação de Clientes, acompanhe cada novo contato pelas etapas: novo contato, atendimento, proposta, contrato assinado e perdido. Assim nenhum interessado fica sem retorno."],
    rota: "clientes", rotuloRota: "Abrir Clientes",
  },
  {
    id: "reunioes", categoria: "clientes", titulo: "Reuniões e atas",
    texto: ["Registre reuniões com clientes e a ata do que foi combinado, vinculadas ao cliente e ao processo. A transcrição automática por IA está em ativação."],
    rota: "reunioes", rotuloRota: "Abrir Reuniões",
  },
  {
    id: "portal", categoria: "clientes", titulo: "Portal do cliente",
    texto: ["Cada cliente pode ganhar um link pessoal para acompanhar o caso pelo celular, sem senha: processos, andamentos, próximas audiências, documentos marcados como \"Visível no portal do cliente\" e pagamentos em aberto. Processos sigilosos não aparecem.", "Trocar o link faz o anterior parar de funcionar; desativar tira o acesso. Disponível nos planos Escritório e Elite."],
    passos: ["Abra Portal do Cliente.", "Ache o cliente e clique em Criar link do portal.", "Envie pelo WhatsApp ou copie o link.", "Nos documentos que o cliente pode ver, marque \"Visível no portal do cliente\"."],
    rota: "portal", rotuloRota: "Abrir Portal do Cliente",
  },

  {
    id: "atendimento", categoria: "clientes", titulo: "Atendimento por WhatsApp e e-mail",
    texto: ["A central de conversas reúne WhatsApp e e-mail do escritório. A conexão desses canais está em ativação; quando estiver pronta, as conversas passam a chegar no Atendimento.", "Disponível nos planos Escritório e Elite."],
    rota: "atendimento", rotuloRota: "Abrir Atendimento",
  },

  // Documentos
  {
    id: "arquivos", categoria: "documentos", titulo: "Guardar arquivos",
    texto: ["Envie PDFs, contratos e outros arquivos em Documentos ou na aba Documentos do processo ou do cliente. Organize por pasta e categoria. O espaço disponível depende do plano e aparece na tela Plano."],
    rota: "documentos", rotuloRota: "Abrir Documentos",
  },
  {
    id: "gerar", categoria: "documentos", titulo: "Gerar procuração, contrato e outras peças",
    texto: ["O sistema já vem com modelos de procuração ad judicia et extra, declaração de hipossuficiência e contrato de prestação de serviços advocatícios. Ao gerar, os dados do cliente, do processo, do advogado e do escritório entram sozinhos."],
    passos: ["Abra Documentos → Modelos e clique em Gerar documento (ou use o botão na ficha do cliente ou do processo).", "Escolha o modelo, o cliente e, se houver, o processo.", "Revise e ajuste o texto.", "Salve em Documentos, imprima ou salve em PDF, ou baixe em Word."],
    rota: "documentos", rotuloRota: "Abrir Documentos",
  },
  {
    id: "assinatura", categoria: "documentos", titulo: "Enviar documento para assinatura eletrônica",
    texto: ["Documentos gerados no sistema (procuração, contrato, declaração) podem ser assinados pelo cliente no celular, com nome e CPF. Ficam registrados data, hora, IP e um código (hash) que prova que o texto não mudou. É assinatura eletrônica simples, nos termos da Lei 14.063/2020.", "Se você informar o CPF ao enviar, só quem digitar o mesmo CPF consegue assinar. Disponível nos planos Escritório e Elite."],
    passos: ["Em Documentos → Arquivos, clique em Enviar para assinatura no documento.", "Confira o nome e o CPF de quem vai assinar e o prazo do link.", "Envie o link pelo WhatsApp ou copie.", "Acompanhe em Documentos → Assinaturas. Quando assinar, você recebe um aviso no sino e pode abrir o documento assinado com o registro."],
    rota: "documentos", rotuloRota: "Abrir Documentos",
  },
  {
    id: "modelos", categoria: "documentos", titulo: "Criar seus próprios modelos",
    texto: ["Em Documentos → Modelos, crie um modelo e escreva o texto usando variáveis entre chaves duplas. Alguns exemplos: {{cliente.nome}}, {{cliente.documento}}, {{processo.numero}}, {{advogado.nome}}, {{advogado.oab}}, {{escritorio.nome}} e {{data.hoje}}. A lista completa aparece na própria tela de modelos."],
    rota: "documentos", rotuloRota: "Abrir Modelos",
  },

  // Financeiro
  {
    id: "lancamentos", categoria: "financeiro", titulo: "Lançar honorários, receitas e despesas",
    texto: ["Em Financeiro → Lançamentos, crie receitas e despesas com valor, vencimento, cliente e processo. Quando o cliente pagar, clique em \"Marcar pago\". Lançamentos vencidos passam a aparecer como em atraso sozinhos.", "Despesas do processo podem ser marcadas como reembolsáveis pelo cliente."],
    rota: "financeiro", rotuloRota: "Abrir Financeiro",
  },
  {
    id: "contratos", categoria: "financeiro", titulo: "Contratos de honorários",
    texto: ["Registre como cada cliente paga: valor fixo (com parcelas), mensalidade (com dia de vencimento), êxito, por hora ou misto. O contrato documenta o combinado; os valores a receber são lançados em Lançamentos."],
    rota: "financeiro", rotuloRota: "Abrir Financeiro",
  },
  {
    id: "timesheet", categoria: "financeiro", titulo: "Registrar horas trabalhadas",
    texto: ["Clique no cronômetro no topo da tela para começar e clique de novo para parar. O tempo vai para Financeiro → Timesheet, onde você vincula ao processo ou cliente e marca se a hora é faturável."],
    rota: "financeiro", rotuloRota: "Abrir Timesheet",
  },
  {
    id: "regua", categoria: "financeiro", titulo: "Régua de cobrança",
    texto: ["Defina quando o cliente recebe lembretes de pagamento (antes, no dia ou depois do vencimento), por WhatsApp ou e-mail, com a mensagem de cada um. O envio automático começa quando o WhatsApp e o e-mail do escritório estiverem conectados, recurso em ativação."],
    rota: "financeiro", rotuloRota: "Abrir Régua de cobrança",
  },
  {
    id: "valores", categoria: "financeiro", titulo: "Valores judiciais (RPV, precatório e alvará)",
    texto: ["Acompanhe condenações, depósitos, alvarás, RPVs e precatórios até o repasse ao cliente. Informe o valor bruto, o percentual de honorários e as custas a descontar: o valor líquido do cliente é calculado sozinho. Registre a data do levantamento e do repasse."],
    rota: "valores", rotuloRota: "Abrir Valores judiciais",
  },

  // Ferramentas
  {
    id: "calculos", categoria: "ferramentas", titulo: "Calculadoras",
    texto: ["Em Cálculos há a calculadora de prazo processual (dias úteis ou corridos, com feriados da UF) e a atualização de valor, com correção monetária, juros simples ao mês e multa."],
    rota: "calculos", rotuloRota: "Abrir Cálculos",
  },
  {
    id: "relatorios", categoria: "ferramentas", titulo: "Relatórios e indicadores",
    texto: ["Relatórios e BI mostra, com os dados reais do escritório, processos por área e por situação, resultados obtidos e origem dos clientes.", "Disponível nos planos Escritório e Elite."],
    rota: "relatorios", rotuloRota: "Abrir Relatórios",
  },
  {
    id: "jurimetria", categoria: "ferramentas", titulo: "Jurimetria do escritório",
    texto: ["A Jurimetria mostra a taxa de êxito, os acordos e o tempo médio até o fim dos processos, por área, tipo de ação, vara e comarca e advogado responsável, com base nos processos do próprio escritório.", "Para alimentar os números, registre o resultado na ficha do processo quando houver decisão. A data de encerramento é preenchida sozinha ao encerrar ou arquivar. Disponível no plano Elite."],
    rota: "jurimetria", rotuloRota: "Abrir Jurimetria",
  },
  {
    id: "conhecimento", categoria: "ferramentas", titulo: "Banco de teses e jurisprudências",
    texto: ["Em Conhecimento, guarde as teses do escritório (com fundamento e argumentação) e as jurisprudências úteis (com tribunal, referência e ementa), para reaproveitar nas próximas peças."],
    rota: "conhecimento", rotuloRota: "Abrir Conhecimento",
  },

  // Equipe
  {
    id: "convidar", categoria: "equipe", titulo: "Convidar a equipe",
    texto: ["Só sócios convidam. A pessoa recebe um e-mail para criar a senha e entra já vinculada ao escritório. O número de pessoas depende da faixa de usuários do plano; correspondentes não contam no limite."],
    passos: ["Abra Equipe.", "Informe nome, e-mail e perfil.", "Envie o convite."],
    rota: "equipe", rotuloRota: "Abrir Equipe",
  },
  {
    id: "perfis", categoria: "equipe", titulo: "O que cada perfil pode fazer",
    texto: ["Sócio: acesso a tudo, inclusive equipe, plano e configurações. Advogado: processos, clientes, prazos e documentos. Estagiário: como o advogado, sem financeiro e sem processos sigilosos. Financeiro: lançamentos e cobranças. Correspondente: parceiro externo, não conta no limite de usuários.", "Sócios podem mudar o perfil ou desativar membros em Equipe. Ninguém altera o próprio perfil."],
    rota: "equipe", rotuloRota: "Abrir Equipe",
  },

  // Conta
  {
    id: "plano", categoria: "conta", titulo: "Planos, limites e teste grátis",
    texto: ["O plano combina um nível de recursos (Start, Escritório ou Elite) com uma faixa de usuários (até 3, 10 ou 30). Na tela Plano você vê o plano atual, o uso de cada limite e o que cada plano libera.", "No teste grátis de 7 dias, todos os recursos do Elite ficam liberados, com o limite de usuários da faixa escolhida. A assinatura online por Pix e cartão está em ativação; até lá, fale com a Growthfy para assinar ou mudar de plano."],
    rota: "plano", rotuloRota: "Abrir Plano",
  },
  {
    id: "seguranca", categoria: "conta", titulo: "Segurança dos dados e auditoria",
    texto: ["Cada escritório só enxerga os próprios dados, os acessos são individuais e as conexões são criptografadas. Em Segurança e LGPD → Auditoria fica o registro de cadastros, alterações, exclusões e acessos a processos, com quem fez e quando."],
    rota: "seguranca", rotuloRota: "Abrir Segurança e LGPD",
  },
  {
    id: "lgpd", categoria: "conta", titulo: "Pedido de exclusão de dados (LGPD)",
    texto: ["Quando um cliente pedir a exclusão dos dados pessoais, abra a ficha dele e use Excluir. Se os processos precisarem continuar registrados, peça à Growthfy a anonimização, que mantém os processos e remove nome, documento e contatos."],
    rota: "seguranca", rotuloRota: "Abrir Segurança e LGPD",
  },
  {
    id: "senha", categoria: "conta", titulo: "Esqueci minha senha",
    texto: ["Na tela de entrada, clique em \"Esqueci minha senha\" e informe o e-mail. Você recebe um link para criar uma senha nova."],
  },
]
