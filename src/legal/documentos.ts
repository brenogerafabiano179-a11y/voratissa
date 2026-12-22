// Termos de Uso e Política de Privacidade do DireitoGest.
// Mudou o texto? Troque VERSAO_DOCUMENTOS (e a mesma data na função "cadastro"), para registrar quem aceitou qual versão.
// Antes do lançamento, estes textos precisam ser revisados por um advogado.

export const VERSAO_DOCUMENTOS = "2026-12-21"
export const VERSAO_LEGIVEL = "21 de dezembro de 2026"

/** Dados da empresa que aparecem nos documentos. Preencha quando o CNPJ e o e-mail estiverem prontos. */
export const EMPRESA = {
  nome: "Growthfy Tech",
  cnpj: "", // ex.: 00.000.000/0001-00
  endereco: "",
  emailContato: "", // ex.: contato@direitogest.com.br
  emailPrivacidade: "", // ex.: privacidade@direitogest.com.br
}

const ouAInformar = (v: string) => v || "a informar"

export type Secao = { titulo: string; paragrafos: string[] }
export type Documento = { slug: string; titulo: string; resumo: string; secoes: Secao[] }

const identificacao = () =>
  `${EMPRESA.nome}, CNPJ ${ouAInformar(EMPRESA.cnpj)}, com endereço ${ouAInformar(EMPRESA.endereco)}, responsável pelo DireitoGest ("nós").`

export const TERMOS: Documento = {
  slug: "termos",
  titulo: "Termos de Uso",
  resumo: "As regras para usar o DireitoGest: teste grátis, assinatura, cancelamento, reembolso e as responsabilidades de cada parte.",
  secoes: [
    {
      titulo: "1. Quem somos e o que é o DireitoGest",
      paragrafos: [
        `Estes Termos regulam o uso do DireitoGest, software de gestão jurídica oferecido por ${identificacao()}`,
        "O DireitoGest é um sistema online para escritórios de advocacia e advogados organizarem processos, prazos, clientes, documentos, agenda, tarefas e financeiro. Ao criar uma conta ou usar o sistema, você concorda com estes Termos e com a Política de Privacidade.",
      ],
    },
    {
      titulo: "2. Conta, escritório e usuários",
      paragrafos: [
        "A conta é criada em nome de um escritório (ou de um advogado). Quem cria a conta declara ter poderes para contratar em nome dele e se torna o sócio responsável pela conta.",
        "Cada pessoa usa o próprio login. Você é responsável por manter a senha em sigilo, pelos usuários que convidar, pelos perfis de permissão que der a eles e por tudo o que for feito com os acessos do seu escritório.",
        "Os dados informados no cadastro devem ser verdadeiros e mantidos atualizados.",
      ],
    },
    {
      titulo: "3. Teste grátis",
      paragrafos: [
        "Todo escritório novo pode usar o DireitoGest gratuitamente por 7 dias, sem cartão de crédito. Durante o teste, os recursos do plano Elite ficam liberados, respeitando o limite de usuários da faixa escolhida no cadastro.",
        "Ao fim do teste, sem assinatura, o acesso fica restrito até a contratação de um plano. Os dados não são apagados nesse momento e seguem as regras da cláusula 9.",
      ],
    },
    {
      titulo: "4. Planos, preços e pagamento",
      paragrafos: [
        "Os planos combinam um nível de recursos (Start, Escritório ou Elite) com uma faixa de usuários (até 3, até 10 ou até 30). Preços, recursos e limites de cada plano são os publicados no site e na tela Plano do sistema na data da contratação.",
        "É possível contratar usuários adicionais além da faixa do plano, cobrados por usuário, conforme os valores publicados.",
        "A assinatura pode ser mensal ou anual e é cobrada de forma antecipada e recorrente, até ser cancelada. Não há taxa de ativação nem fidelidade.",
        "Recursos indicados como \"em breve\" ainda estão em desenvolvimento e não fazem parte do que é contratado até serem liberados.",
        "Os preços podem ser reajustados. Avisaremos com pelo menos 30 dias de antecedência, e o novo valor vale a partir da renovação seguinte. Se não concordar, você pode cancelar antes da renovação.",
        "Se um pagamento falhar, o escritório pode ter o acesso restrito após alguns dias de atraso, sem perda dos dados, até a regularização.",
      ],
    },
    {
      titulo: "5. Cancelamento e reembolso",
      paragrafos: [
        "Você pode cancelar a assinatura a qualquer momento. O acesso continua até o fim do período já pago, e não há novas cobranças.",
        "Na primeira contratação, você pode desistir em até 7 dias corridos depois do primeiro pagamento e receber o valor de volta integralmente, conforme o Código de Defesa do Consumidor.",
        "Fora desse prazo, não há reembolso proporcional de períodos já pagos, inclusive no plano anual.",
      ],
    },
    {
      titulo: "6. Uso permitido",
      paragrafos: [
        "O DireitoGest deve ser usado apenas para a gestão do escritório, de forma lícita e de acordo com o Estatuto da Advocacia e o Código de Ética da OAB.",
        "Não é permitido tentar acessar dados de outros escritórios, burlar limites dos planos, copiar ou revender o sistema, usá-lo para enviar mensagens em massa não solicitadas, nem inserir conteúdo ilegal ou que viole direitos de terceiros.",
        "Podemos suspender acessos que violem estes Termos ou que coloquem em risco a segurança da plataforma e de outros clientes.",
      ],
    },
    {
      titulo: "7. Prazos, cálculos, documentos e inteligência artificial",
      paragrafos: [
        "O DireitoGest ajuda a organizar e calcular prazos, gerar documentos a partir de modelos e, quando disponível, usar recursos de inteligência artificial. Essas são ferramentas de apoio.",
        "A conferência de prazos, cálculos, peças, publicações e de qualquer conteúdo gerado pelo sistema ou pela IA é responsabilidade do advogado. O sistema não substitui a análise profissional e não garante o cumprimento de prazos.",
        "Feriados locais, suspensões de expediente e regras específicas de cada tribunal podem não estar refletidos automaticamente no sistema e devem ser verificados pelo advogado.",
      ],
    },
    {
      titulo: "8. Dados do escritório",
      paragrafos: [
        "Os dados cadastrados pelo escritório (clientes, processos, documentos, financeiro) pertencem ao escritório. Nós os tratamos apenas para prestar o serviço, como operadores, conforme a Política de Privacidade.",
        "O escritório é o controlador dos dados pessoais de seus clientes e das partes e é responsável por ter base legal para inseri-los no sistema.",
      ],
    },
    {
      titulo: "9. Fim do contrato e exportação",
      paragrafos: [
        "Depois do cancelamento ou do fim do teste sem assinatura, os dados ficam guardados por 90 dias. Nesse período, o escritório pode assinar de novo e continuar de onde parou, ou pedir a exportação dos dados.",
        "Passado esse prazo, os dados são excluídos, exceto o que precisarmos guardar por obrigação legal. Cópias de segurança são apagadas no ciclo normal de backup.",
      ],
    },
    {
      titulo: "10. Disponibilidade e responsabilidade",
      paragrafos: [
        "Trabalhamos para manter o DireitoGest disponível e seguro, mas podem ocorrer interrupções para manutenção ou por falhas de terceiros, como provedores de hospedagem e de internet. Manutenções programadas serão avisadas sempre que possível.",
        "Não respondemos por danos indiretos ou lucros cessantes, nem por perdas decorrentes de informações incorretas inseridas pelo escritório ou da falta de conferência do advogado. Nossa responsabilidade total fica limitada ao valor pago pelo escritório nos 12 meses anteriores ao fato, exceto nos casos em que a lei não permite essa limitação.",
      ],
    },
    {
      titulo: "11. Mudanças nestes Termos",
      paragrafos: [
        "Podemos atualizar estes Termos. Mudanças relevantes serão avisadas no sistema ou por e-mail com antecedência. O uso do sistema depois da mudança significa concordância com a nova versão.",
      ],
    },
    {
      titulo: "12. Contato e foro",
      paragrafos: [
        `Dúvidas sobre estes Termos: ${ouAInformar(EMPRESA.emailContato)}.`,
        "Estes Termos seguem a lei brasileira. Fica eleito o foro da comarca do domicílio do escritório contratante para resolver qualquer questão relacionada a eles.",
      ],
    },
  ],
}

export const PRIVACIDADE: Documento = {
  slug: "privacidade",
  titulo: "Política de Privacidade",
  resumo: "Como o DireitoGest trata dados pessoais, de acordo com a Lei Geral de Proteção de Dados (Lei 13.709/2018).",
  secoes: [
    {
      titulo: "1. Quem é responsável por quais dados",
      paragrafos: [
        `O DireitoGest é oferecido por ${identificacao()}`,
        "Existem dois tipos de dados no DireitoGest, com responsáveis diferentes:",
        "Dados da conta: nome, e-mail, telefone, número da OAB e dados de uso de quem acessa o sistema. Para esses dados, nós somos o controlador.",
        "Dados que o escritório cadastra: informações de clientes, partes, processos, documentos e financeiro. Para esses dados, o escritório é o controlador, e nós somos o operador: tratamos esses dados apenas para prestar o serviço, seguindo as instruções do escritório.",
      ],
    },
    {
      titulo: "2. Quais dados coletamos",
      paragrafos: [
        "Cadastro e conta: nome, e-mail, senha (guardada de forma criptografada), telefone, OAB e dados do escritório.",
        "Uso do sistema: registros de acesso (data, hora, endereço IP), ações feitas no sistema e informações técnicas do navegador, usados para segurança e suporte.",
        "Pagamento: quando a assinatura online for ativada, os dados de pagamento serão processados pela empresa de pagamentos. Não guardamos o número completo do cartão.",
        "Dados inseridos pelo escritório: tudo o que os usuários cadastram no sistema.",
      ],
    },
    {
      titulo: "3. Para que usamos os dados",
      paragrafos: [
        "Prestar o serviço contratado, criar e manter a conta, cobrar a assinatura, dar suporte, enviar avisos sobre a conta, prazos e cobrança, manter a segurança da plataforma e prevenir fraudes, e cumprir obrigações legais.",
        "As bases legais são a execução do contrato, o cumprimento de obrigação legal, o legítimo interesse (segurança e melhoria do serviço) e, quando necessário, o consentimento.",
        "Não vendemos dados pessoais e não usamos os dados cadastrados pelo escritório para publicidade.",
      ],
    },
    {
      titulo: "4. Com quem compartilhamos",
      paragrafos: [
        "Usamos fornecedores para operar o DireitoGest, que tratam dados apenas para essa finalidade: hospedagem do banco de dados (Supabase, com servidores em São Paulo), hospedagem do site e do sistema (Vercel), envio de e-mails e, quando ativados, empresa de pagamentos, provedores de inteligência artificial, captura de publicações e integração com WhatsApp.",
        "Alguns desses fornecedores podem tratar dados fora do Brasil. Nesses casos, adotamos as garantias previstas na LGPD para a transferência internacional.",
        "Também podemos compartilhar dados quando exigido por lei ou por ordem judicial.",
      ],
    },
    {
      titulo: "5. Segurança",
      paragrafos: [
        "Os dados trafegam com criptografia (HTTPS). Cada escritório só acessa os próprios dados, com isolamento no banco de dados. O acesso é feito com login individual e permissões por perfil, e as ações ficam registradas.",
        "Nenhum sistema é totalmente imune a incidentes. Se houver um incidente de segurança que possa causar risco ou dano relevante, avisaremos os escritórios afetados e a Autoridade Nacional de Proteção de Dados, como determina a lei.",
      ],
    },
    {
      titulo: "6. Por quanto tempo guardamos",
      paragrafos: [
        "Os dados ficam guardados enquanto a conta estiver ativa. Depois do cancelamento, ficam disponíveis por 90 dias para reativação ou exportação e então são excluídos, salvo o que precisarmos manter por obrigação legal, como registros de acesso (6 meses, pelo Marco Civil da Internet) e dados fiscais.",
      ],
    },
    {
      titulo: "7. Seus direitos",
      paragrafos: [
        "Você pode pedir confirmação do tratamento, acesso, correção, anonimização, portabilidade ou exclusão dos seus dados, informações sobre compartilhamento e revogação de consentimento.",
        "Se você é cliente de um escritório que usa o DireitoGest, faça o pedido diretamente ao escritório, que é o controlador desses dados. Nós ajudaremos o escritório a atendê-lo.",
        `Pedidos sobre dados da conta podem ser enviados ao nosso canal de privacidade: ${ouAInformar(EMPRESA.emailPrivacidade)}.`,
      ],
    },
    {
      titulo: "8. Cookies",
      paragrafos: [
        "Usamos apenas os cookies e o armazenamento do navegador necessários para manter você conectado e guardar preferências, como o tema claro ou escuro. Se passarmos a usar ferramentas de medição de visitas, esta Política será atualizada.",
      ],
    },
    {
      titulo: "9. Mudanças nesta Política",
      paragrafos: [
        "Esta Política pode ser atualizada. Mudanças relevantes serão avisadas no sistema ou por e-mail. A data da versão em vigor aparece no topo desta página.",
      ],
    },
  ],
}

export const DOCUMENTOS: Record<string, Documento> = { "/termos": TERMOS, "/privacidade": PRIVACIDADE }
