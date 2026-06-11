import { useState, useEffect, useCallback } from 'react'
import { api } from '@/services/api'
import { generateId } from '@/lib/utils'
import type { Suite, SuiteStatus } from '@/types'

export function useSuites() {
  const [suites, setSuites] = useState<Suite[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const carregar = useCallback(() => {
    setLoading(true)
    api
      .get<Suite[]>('/suites?_sort=atualizadoEm&_order=desc')
      .then(setSuites)
      .catch(() => setError('Erro ao carregar suítes'))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    carregar()
  }, [carregar])

  async function criar(dados: { nome: string; descricao?: string; jiraKey?: string; jiraLink?: string }) {
    const now = new Date().toISOString()
    const nova: Suite = {
      id: generateId(),
      status: 'em_espera',
      criadoEm: now,
      atualizadoEm: now,
      ...dados,
    }
    const criada = await api.post<Suite>('/suites', nova)
    setSuites((prev) => [criada, ...prev])
    return criada
  }

  async function atualizar(id: string, dados: Partial<Suite>) {
    const atualizada = await api.patch<Suite>(`/suites/${id}`, {
      ...dados,
      atualizadoEm: new Date().toISOString(),
    })
    setSuites((prev) => prev.map((s) => (s.id === id ? atualizada : s)))
    return atualizada
  }

  async function atualizarStatus(id: string, status: SuiteStatus) {
    return atualizar(id, { status })
  }

  async function excluir(id: string) {
    await api.delete(`/suites/${id}`)
    setSuites((prev) => prev.filter((s) => s.id !== id))
  }

  return { suites, loading, error, carregar, criar, atualizar, atualizarStatus, excluir }
}
