export type SuiteStatus = 'em_espera' | 'em_execucao' | 'pausada' | 'finalizada'

export type CasoStatus = 'nao_executado' | 'em_progresso' | 'passou' | 'falhou' | 'bloqueado'

export type BugTipo = 'bug' | 'melhoria'

export interface Configuracoes {
  id: number
  jiraDomain: string
  jiraEmail: string
  jiraToken: string
}

export interface Suite {
  id: string
  jiraKey?: string
  jiraLink?: string
  nome: string
  descricao?: string
  status: SuiteStatus
  criadoEm: string
  atualizadoEm: string
}

export interface CasoDeTeste {
  id: string
  suiteId: string
  jiraKey?: string
  jiraLink?: string
  nome: string
  descricao?: string
  status: CasoStatus
  ordem: number
}

export interface Execucao {
  id: string
  suiteId: string
  responsavel: string
  sprint: string
  versaoSistema: string
  descricaoFuncionalidade: string
  dataInicio: string
  dataFim?: string
  duracaoMinutos?: number
  status: 'em_execucao' | 'finalizada'
  criadoEm: string
}

export interface Resultado {
  id: string
  execucaoId: string
  casoDeTesteId: string
  resultado: CasoStatus
  observacoes?: string
}

export interface Bug {
  id: string
  casoDeTesteId: string
  execucaoId?: string
  titulo: string
  link: string
  tipo: BugTipo
}

export interface DashboardStats {
  totalCasos: number
  passou: number
  falhou: number
  bloqueado: number
  emProgresso: number
  naoExecutado: number
  taxaSucesso: number
  suiteAtiva?: Suite
  execucaoAtiva?: Execucao
}

export interface JiraTestSuite {
  id: string
  key: string
  fields: {
    summary: string
    description?: { content?: Array<{ content?: Array<{ text?: string }> }> } | null
    subtasks?: Array<{ id: string; key: string; fields: { summary: string; description?: unknown } }>
  }
}
