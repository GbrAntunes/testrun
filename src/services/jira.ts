import type { JiraTestSuite } from '@/types'

const JIRA_PROXY = `${import.meta.env.VITE_API_URL}/api/jira`

export async function buscarSuiteJira(issueKey: string): Promise<JiraTestSuite> {
  const res = await fetch(
    `${JIRA_PROXY}/rest/api/3/issue/${issueKey}?fields=summary,description,subtasks`,
  )
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err?.errorMessages?.[0] ?? `Erro ao buscar issue ${issueKey}`)
  }
  return res.json()
}

export async function buscarCasosDeTesteJira(parentKey: string): Promise<JiraTestSuite[]> {
  const res = await fetch(`${JIRA_PROXY}/rest/api/3/search/jql`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jql: `parent = "${parentKey}" ORDER BY created ASC`,
      fields: ['summary', 'description'],
      maxResults: 100,
    }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err?.errorMessages?.[0] ?? 'Erro ao buscar casos de teste')
  }
  const data = await res.json()
  return data.issues ?? []
}

export function extrairTextoDescricao(
  descricao: JiraTestSuite['fields']['description'],
): string {
  if (!descricao?.content) return ''
  return descricao.content
    .flatMap((block) => block.content ?? [])
    .map((node) => node.text ?? '')
    .join(' ')
    .trim()
}
