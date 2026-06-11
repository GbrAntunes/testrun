import { useState, useEffect, useCallback } from 'react'
import { api } from '@/services/api'
import { generateId } from '@/lib/utils'
import type { Bug, BugTipo } from '@/types'

export function useBugs(casoDeTesteId?: string) {
  const [bugs, setBugs] = useState<Bug[]>([])
  const [loading, setLoading] = useState(true)

  const carregar = useCallback(() => {
    const query = casoDeTesteId
      ? `/bugs?casoDeTesteId=${casoDeTesteId}`
      : '/bugs'
    setLoading(true)
    api
      .get<Bug[]>(query)
      .then(setBugs)
      .finally(() => setLoading(false))
  }, [casoDeTesteId])

  useEffect(() => {
    carregar()
  }, [carregar])

  async function criar(dados: { titulo: string; link: string; tipo: BugTipo; execucaoId?: string }) {
    if (!casoDeTesteId) throw new Error('casoDeTesteId obrigatório')
    const novo: Bug = {
      id: generateId(),
      casoDeTesteId,
      ...dados,
    }
    const criado = await api.post<Bug>('/bugs', novo)
    setBugs((prev) => [...prev, criado])
    return criado
  }

  async function excluir(id: string) {
    await api.delete(`/bugs/${id}`)
    setBugs((prev) => prev.filter((b) => b.id !== id))
  }

  return { bugs, loading, carregar, criar, excluir }
}
