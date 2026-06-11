import { useState, useEffect } from 'react'
import { api } from '@/services/api'
import type { Configuracoes } from '@/types'

export function useConfiguracoes() {
  const [configuracoes, setConfiguracoes] = useState<Configuracoes | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api
      .get<Configuracoes>('/configuracoes/1')
      .then(setConfiguracoes)
      .catch(() => setError('Erro ao carregar configurações'))
      .finally(() => setLoading(false))
  }, [])

  async function salvar(dados: Omit<Configuracoes, 'id'>) {
    const atualizado = await api.put<Configuracoes>('/configuracoes/1', { id: 1, ...dados })
    setConfiguracoes(atualizado)
    return atualizado
  }

  return { configuracoes, loading, error, salvar }
}
