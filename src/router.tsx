import { createBrowserRouter } from 'react-router-dom'
import { AppLayout } from '@/components/layout/AppLayout'
import { Dashboard } from '@/pages/Dashboard'
import { Suites } from '@/pages/Suites'
import { SuiteDetail } from '@/pages/SuiteDetail'
import { ExecucaoDetail } from '@/pages/ExecucaoDetail'
import { Configuracoes } from '@/pages/Configuracoes'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <Dashboard /> },
      { path: 'suites', element: <Suites /> },
      { path: 'suites/:id', element: <SuiteDetail /> },
      { path: 'suites/:id/execucoes/:execId', element: <ExecucaoDetail /> },
      { path: 'configuracoes', element: <Configuracoes /> },
    ],
  },
])
