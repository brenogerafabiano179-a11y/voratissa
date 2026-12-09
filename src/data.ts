export const office = {
  name: "Alves, Costa & Martins Advocacia",
  city: "Vitória/ES",
  plan: "Médio · Profissional",
}

export const people = [
  { name: "Mariana Alves", role: "Sócia", oab: "OAB/ES 12.345", initials: "MA", status: "Ativa" },
  { name: "Rafael Costa", role: "Sócio", oab: "OAB/ES 18.902", initials: "RC", status: "Ativo" },
  { name: "Ana Luiza Martins", role: "Advogada", oab: "OAB/ES 31.084", initials: "AM", status: "Ativa" },
  { name: "Pedro Henrique Souza", role: "Estagiário", oab: "Sem OAB", initials: "PS", status: "Ativo" },
  { name: "Cláudia Ribeiro", role: "Financeiro", oab: "Administrativo", initials: "CR", status: "Ativa" },
]

export const clients = [
  { name: "João Henrique da Silva", type: "Pessoa física", document: "123.456.789-00", processes: 1, value: "R$ 9.700,00" },
  { name: "Metalúrgica Capixaba S.A.", type: "Pessoa jurídica", document: "08.145.902/0001-16", processes: 4, value: "R$ 42.800,00" },
  { name: "Beatriz Nunes Ferreira", type: "Pessoa física", document: "087.332.116-42", processes: 2, value: "R$ 7.250,00" },
  { name: "Ferreira & Lima Comércio Ltda.", type: "Pessoa jurídica", document: "31.882.743/0001-04", processes: 3, value: "R$ 18.400,00" },
  { name: "Condomínio Praia Azul", type: "Pessoa jurídica", document: "27.940.661/0001-30", processes: 2, value: "R$ 12.900,00" },
]

export const processes = [
  { number: "0001234-56.2025.8.08.0035", client: "João Henrique da Silva", other: "Banco Litorâneo S.A.", area: "Cível", phase: "Conhecimento", owner: "Mariana Alves", deadline: "19 jan 2027", status: "Ativo" },
  { number: "0018452-09.2024.5.17.0007", client: "Metalúrgica Capixaba S.A.", other: "Carlos Eduardo Lima", area: "Trabalhista", phase: "Instrução", owner: "Ana Luiza Martins", deadline: "11 dez 2026", status: "Urgente" },
  { number: "5008921-77.2025.4.02.5001", client: "Beatriz Nunes Ferreira", other: "INSS", area: "Previdenciário", phase: "Recurso", owner: "Rafael Costa", deadline: "15 dez 2026", status: "Ativo" },
  { number: "0004567-21.2023.8.08.0048", client: "Ferreira & Lima Comércio Ltda.", other: "Município de Vitória", area: "Tributário", phase: "Execução fiscal", owner: "Rafael Costa", deadline: "22 dez 2026", status: "Atenção" },
  { number: "0027110-15.2022.8.08.0011", client: "Condomínio Praia Azul", other: "Construtora Horizonte", area: "Cível", phase: "Perícia", owner: "Ana Luiza Martins", deadline: "04 fev 2027", status: "Ativo" },
]

export const mainProcess = {
  ...processes[0],
  action: "Ação de indenização por danos morais",
  court: "2ª Vara Cível de Vila Velha · TJES",
  amount: "R$ 48.500,00",
}
