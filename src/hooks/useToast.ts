import { useState, useCallback } from 'react'

interface ToastData {
  id: string
  title: string
  description?: string
  variant?: 'default' | 'success' | 'destructive'
}

export function useToast() {
  const [toasts, setToasts] = useState<ToastData[]>([])

  const toast = useCallback(
    (data: Omit<ToastData, 'id'>) => {
      const id = Math.random().toString(36).slice(2)
      setToasts((prev) => [...prev, { ...data, id }])
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id))
      }, 4000)
    },
    [],
  )

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  return { toasts, toast, dismiss }
}
