import { RouterProvider } from 'react-router-dom'
import { router } from './router'
import { ToastContextProvider } from '@/contexts/ToastContext'

export function App() {
  return (
    <ToastContextProvider>
      <RouterProvider router={router} />
    </ToastContextProvider>
  )
}
