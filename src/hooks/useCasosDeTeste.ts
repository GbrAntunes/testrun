import { useState, useEffect, useCallback } from 'react'
import { api } from '@/services/api'
import { generateId } from '@/lib/utils'
import type { CasoDeTeste, CasoStatus } from '@/types'

export function useCasosDeTeste(suiteId: string) {
  const [casos, setCasos] = useState<CasoDeTeste[]>([])
  const [loading, setLoading] = useState(true)

  const carregar = useCallback(() => {
    if (!suiteId) return
    setLoading(true)
    api
      .get<CasoDeTeste[]>(`/casos_de_teste?suiteId=${suiteId}&_sort=ordem&_order=asc`)
      .then(setCasos)
      .finally(() => setLoading(false))
  }, [suiteId])

  useEffect(() => {
    carregar()
  }, [carregar])

  async function criar(dados: {
    nome: string
    descricao?: string
    jiraKey?: string
    jiraLink?: string
  }) {
    const proximo = casos.length > 0 ? Math.max(...casos.map((c) => c.ordem)) + 1 : 1
    const novo: CasoDeTeste = {
      id: generateId(),
      suiteId,
      status: 'nao_executado',
      ordem: proximo,
      ...dados,
    }
    const criado = await api.post<CasoDeTeste>('/casos_de_teste', novo)
    setCasos((prev) => [...prev, criado])
    return criado
  }

  async function criarLote(lista: Omit<CasoDeTeste, 'id' | 'suiteId' | 'status'>[]) {
    const criados: CasoDeTeste[] = []
    for (const item of lista) {
      const novo: CasoDeTeste = {
        id: generateId(),
        suiteId,
        status: 'nao_executado',
        ...item,
      }
      const criado = await api.post<CasoDeTeste>('/casos_de_teste', novo)
      criados.push(criado)
    }
    setCasos((prev) => [...prev, ...criados])
    return criados
  }

  async function atualizar(id: string, dados: Partial<CasoDeTeste>) {
    const atualizado = await api.patch<CasoDeTeste>(`/casos_de_teste/${id}`, dados)
    setCasos((prev) => prev.map((c) => (c.id === id ? atualizado : c)))
    return atualizado
  }

  async function atualizarStatus(id: string, status: CasoStatus) {
    return atualizar(id, { status })
  }

  async function excluir(id: string) {
    await api.delete(`/casos_de_teste/${id}`)
    setCasos((prev) => prev.filter((c) => c.id !== id))
  }

  return { casos, loading, carregar, criar, criarLote, atualizar, atualizarStatus, excluir }
}
