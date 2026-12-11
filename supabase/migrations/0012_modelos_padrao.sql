-- Modelos padrão do DireitoGest (escritorio_id nulo = todos os escritórios veem, ninguém edita).
-- As variáveis {{...}} são trocadas pelos dados do cadastro na tela "Gerar documento".
insert into public.modelos_documento (escritorio_id, nome, categoria, area, conteudo_html, variaveis) values
(null, 'Procuração ad judicia et extra', 'Procuração', null,
$m$PROCURAÇÃO AD JUDICIA ET EXTRA

OUTORGANTE: {{cliente.nome}}, {{cliente.estado_civil}}, {{cliente.profissao}}, inscrito(a) no CPF/CNPJ sob o nº {{cliente.documento}}, residente e domiciliado(a) em {{cliente.endereco}}.

OUTORGADO(A): {{advogado.nome}}, advogado(a) inscrito(a) na {{advogado.oab}}, integrante de {{escritorio.nome}}, com endereço profissional em {{escritorio.cidade}}/{{escritorio.uf}}.

PODERES: pelo presente instrumento, o(a) outorgante nomeia e constitui o(a) outorgado(a) seu(sua) bastante procurador(a), conferindo-lhe os poderes da cláusula ad judicia et extra para o foro em geral, em qualquer juízo, instância ou tribunal, podendo propor as ações competentes e defendê-lo(a) nas contrárias, seguindo umas e outras até final decisão, usando os recursos legais e acompanhando-os. Confere-lhe ainda poderes especiais para confessar, reconhecer a procedência do pedido, desistir, renunciar ao direito sobre o qual se funda a ação, transigir, firmar acordos, receber, dar quitação e firmar compromisso, podendo substabelecer esta a outrem, com ou sem reserva de iguais poderes.

{{escritorio.cidade}}, {{data.hoje}}.

_______________________________
{{cliente.nome}}$m$,
array['cliente.nome','cliente.estado_civil','cliente.profissao','cliente.documento','cliente.endereco','advogado.nome','advogado.oab','escritorio.nome','escritorio.cidade','escritorio.uf','data.hoje']),

(null, 'Declaração de hipossuficiência', 'Outro', null,
$m$DECLARAÇÃO DE HIPOSSUFICIÊNCIA

Eu, {{cliente.nome}}, {{cliente.estado_civil}}, {{cliente.profissao}}, inscrito(a) no CPF sob o nº {{cliente.documento}}, residente e domiciliado(a) em {{cliente.endereco}}, DECLARO, para os fins do art. 99 do Código de Processo Civil, que não tenho condições de arcar com as custas processuais e os honorários advocatícios sem prejuízo do meu próprio sustento e do de minha família, razão pela qual requeiro os benefícios da gratuidade da justiça.

Declaro estar ciente de que a falsidade desta declaração pode acarretar as sanções civis e penais previstas em lei.

{{escritorio.cidade}}, {{data.hoje}}.

_______________________________
{{cliente.nome}}$m$,
array['cliente.nome','cliente.estado_civil','cliente.profissao','cliente.documento','cliente.endereco','escritorio.cidade','data.hoje']),

(null, 'Contrato de prestação de serviços advocatícios', 'Contrato', null,
$m$CONTRATO DE PRESTAÇÃO DE SERVIÇOS ADVOCATÍCIOS

CONTRATANTE: {{cliente.nome}}, inscrito(a) no CPF/CNPJ sob o nº {{cliente.documento}}, com endereço em {{cliente.endereco}}.

CONTRATADO(A): {{escritorio.nome}}, inscrito no CNPJ sob o nº {{escritorio.cnpj}}, neste ato representado por {{advogado.nome}}, {{advogado.oab}}.

CLÁUSULA 1ª – DO OBJETO. O(A) CONTRATADO(A) prestará serviços advocatícios ao(à) CONTRATANTE referentes a: {{processo.titulo}}, processo nº {{processo.numero}}, em face de {{processo.parte_contraria}}.

CLÁUSULA 2ª – DOS HONORÁRIOS. Pelos serviços, o(a) CONTRATANTE pagará o valor de R$ __________ (__________), da seguinte forma: __________. Os honorários de sucumbência pertencem ao(à) advogado(a), nos termos do art. 23 da Lei nº 8.906/1994.

CLÁUSULA 3ª – DAS DESPESAS. Custas, taxas, perícias e demais despesas do processo ficam a cargo do(a) CONTRATANTE.

CLÁUSULA 4ª – DAS OBRIGAÇÕES DO CONTRATANTE. Fornecer documentos e informações verdadeiras e manter seus dados de contato atualizados.

CLÁUSULA 5ª – DA RESCISÃO. Qualquer das partes pode rescindir este contrato mediante aviso por escrito, sendo devidos os honorários proporcionais ao trabalho já realizado.

CLÁUSULA 6ª – DO FORO. Fica eleito o foro da comarca de {{escritorio.cidade}}/{{escritorio.uf}} para resolver dúvidas oriundas deste contrato.

{{escritorio.cidade}}, {{data.hoje}}.

_______________________________
CONTRATANTE: {{cliente.nome}}

_______________________________
CONTRATADO(A): {{advogado.nome}} – {{advogado.oab}}$m$,
array['cliente.nome','cliente.documento','cliente.endereco','escritorio.nome','escritorio.cnpj','advogado.nome','advogado.oab','processo.titulo','processo.numero','processo.parte_contraria','escritorio.cidade','escritorio.uf','data.hoje']);
