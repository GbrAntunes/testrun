import { useState, useEffect, useCallback } from 'react'
import { api } from '@/services/api'
import { generateId } from '@/lib/utils'
import type { Execucao } from '@/types'

export function useExecucoes(suiteId?: string) {
  const [execucoes, setExecucoes] = useState<Execucao[]>([])
  const [loading, setLoading] = useState(true)

  const carregar = useCallback(() => {
    const query = suiteId
      ? `/execucoes?suiteId=${suiteId}&_sort=criadoEm&_order=desc`
      : '/execucoes?_sort=criadoEm&_order=desc'
    setLoading(true)
    api
      .get<Execucao[]>(query)
      .then(setExecucoes)
      .finally(() => setLoading(false))
  }, [suiteId])

  useEffect(() => {
    carregar()
  }, [carregar])

  async function criar(dados: Omit<Execucao, 'id' | 'criadoEm' | 'status'>) {
    const nova: Execucao = {
      id: generateId(),
      criadoEm: new Date().toISOString(),
      status: 'em_execucao',
      ...dados,
    }
    const criada = await api.post<Execucao>('/execucoes', nova)
    setExecucoes((prev) => [criada, ...prev])
    return criada
  }

  async function atualizar(id: string, dados: Partial<Execucao>) {
    const atualizada = await api.patch<Execucao>(`/execucoes/${id}`, dados)
    setExecucoes((prev) => prev.map((e) => (e.id === id ? atualizada : e)))
    return atualizada
  }

  async function finalizar(id: string, duracaoMinutos: number) {
    return atualizar(id, {
      status: 'finalizada',
      dataFim: new Date().toISOString(),
      duracaoMinutos,
    })
  }

  async function excluir(id: string) {
    await api.delete(`/execucoes/${id}`)
    setExecucoes((prev) => prev.filter((e) => e.id !== id))
  }

  return { execucoes, loading, carregar, criar, atualizar, finalizar, excluir }
}
