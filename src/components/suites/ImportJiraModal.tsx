import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { buscarSuiteJira, buscarCasosDeTesteJira, extrairTextoDescricao } from '@/services/jira'
import type { JiraTestSuite } from '@/types'
import { ArrowRight, CheckCircle, DownloadSimple } from '@phosphor-icons/react'

interface ImportResult {
  suite: JiraTestSuite
  casos: JiraTestSuite[]
}

interface ImportJiraModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onImport: (result: ImportResult) => Promise<void>
}

export function ImportJiraModal({ open, onOpenChange, onImport }: ImportJiraModalProps) {
  const [issueKey, setIssueKey] = useState('')
  const [preview, setPreview] = useState<ImportResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [importing, setImporting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleBuscar() {
    if (!issueKey.trim()) return
    setLoading(true)
    setError(null)
    setPreview(null)
    try {
      const suite = await buscarSuiteJira(issueKey.trim().toUpperCase())
      const casos = await buscarCasosDeTesteJira(issueKey.trim().toUpperCase())
      setPreview({ suite, casos })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao buscar no Jira')
    } finally {
      setLoading(false)
    }
  }

  async function handleImport() {
    if (!preview) return
    setImporting(true)
    try {
      await onImport(preview)
      setIssueKey('')
      setPreview(null)
      onOpenChange(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao importar')
    } finally {
      setImporting(false)
    }
  }

  function handleClose() {
    setIssueKey('')
    setPreview(null)
    setError(null)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <DownloadSimple className="h-5 w-5 text-blue-500" weight="bold" />
            Importar do Jira
          </DialogTitle>
          <DialogDescription>
            Informe a chave do ticket Test Suite no Jira para importar a suíte e seus casos de teste.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label>Chave da suíte</Label>
            <div className="flex gap-2">
              <Input
                placeholder="Ex: QA-123"
                value={issueKey}
                onChange={(e) => setIssueKey(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleBuscar()}
                className="font-mono"
              />
              <Button onClick={handleBuscar} disabled={loading || !issueKey.trim()} variant="secondary">
                {loading ? 'Buscando...' : 'Buscar'}
                {!loading && <ArrowRight className="h-4 w-4" />}
              </Button>
            </div>
          </div>

          {error && (
            <p className="text-sm text-red-500 bg-red-50 border border-red-200 rounded-md px-3 py-2">
              {error}
            </p>
          )}

          {preview && (
            <div className="border border-border rounded-lg overflow-hidden">
              <div className="bg-surface-alt px-4 py-3 border-b border-border">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-status-passed" weight="fill" />
                  <span className="font-mono text-xs text-secondary font-medium">{preview.suite.key}</span>
                  <span className="font-semibold text-sm text-foreground">{preview.suite.fields.summary}</span>
                </div>
                {preview.suite.fields.description && (
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                    {extrairTextoDescricao(preview.suite.fields.description)}
                  </p>
                )}
              </div>
              <div className="px-4 py-2 max-h-48 overflow-y-auto scrollbar-thin">
                <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">
                  {preview.casos.length} caso(s) de teste encontrado(s)
                </p>
                {preview.casos.map((caso) => (
                  <div key={caso.id} className="flex items-center gap-2 py-1.5 border-b border-border last:border-0">
                    <span className="font-mono text-xs text-secondary">{caso.key}</span>
                    <span className="text-sm text-foreground truncate">{caso.fields.summary}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            Cancelar
          </Button>
          <Button onClick={handleImport} disabled={!preview || importing}>
            {importing ? 'Importando...' : `Importar ${preview ? preview.casos.length + 1 : ''} itens`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
