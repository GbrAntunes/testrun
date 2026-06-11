import { useState, useEffect, useCallback } from 'react'
import { api } from '@/services/api'
import { generateId } from '@/lib/utils'
import type { Resultado, CasoStatus } from '@/types'

export function useResultados(execucaoId: string) {
  const [resultados, setResultados] = useState<Resultado[]>([])
  const [loading, setLoading] = useState(true)

  const carregar = useCallback(() => {
    if (!execucaoId) return
    setLoading(true)
    api
      .get<Resultado[]>(`/resultados?execucaoId=${execucaoId}`)
      .then(setResultados)
      .finally(() => setLoading(false))
  }, [execucaoId])

  useEffect(() => {
    carregar()
  }, [carregar])

  async function registrar(casoDeTesteId: string, resultado: CasoStatus, observacoes?: string) {
    const existente = resultados.find((r) => r.casoDeTesteId === casoDeTesteId)

    if (existente) {
      const atualizado = await api.patch<Resultado>(`/resultados/${existente.id}`, {
        resultado,
        observacoes,
      })
      setResultados((prev) => prev.map((r) => (r.id === existente.id ? atualizado : r)))
      return atualizado
    }

    const novo: Resultado = {
      id: generateId(),
      execucaoId,
      casoDeTesteId,
      resultado,
      observacoes,
    }
    const criado = await api.post<Resultado>('/resultados', novo)
    setResultados((prev) => [...prev, criado])
    return criado
  }

  return { resultados, loading, carregar, registrar }
}
