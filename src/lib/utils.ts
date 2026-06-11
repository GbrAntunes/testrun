import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { CasoStatus, SuiteStatus } from '@/types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

export function formatDateTime(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}min`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m > 0 ? `${h}h ${m}min` : `${h}h`
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2)
}

export function calcularTaxaSucesso(passou: number, total: number): number {
  if (total === 0) return 0
  return Math.round((passou / total) * 100)
}

export const SUITE_STATUS_LABEL: Record<SuiteStatus, string> = {
  em_espera: 'Em espera',
  em_execucao: 'Em execução',
  pausada: 'Pausada',
  finalizada: 'Finalizada',
}

export const CASO_STATUS_LABEL: Record<CasoStatus, string> = {
  nao_executado: 'Não executado',
  em_progresso: 'Em progresso',
  passou: 'Passou',
  falhou: 'Falhou',
  bloqueado: 'Bloqueado',
}
