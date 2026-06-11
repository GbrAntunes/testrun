import ExcelJS from 'exceljs'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { formatDate, formatDuration, CASO_STATUS_LABEL } from '@/lib/utils'
import type { Suite, Execucao, CasoDeTeste, Resultado, Bug } from '@/types'

interface ExportData {
  suite: Suite
  execucao: Execucao
  casos: CasoDeTeste[]
  resultados: Resultado[]
  bugs: Bug[]
}

function buildRows(data: ExportData) {
  return data.casos.map((caso) => {
    const resultado = data.resultados.find((r) => r.casoDeTesteId === caso.id)
    const casosBugs = data.bugs.filter((b) => b.casoDeTesteId === caso.id)
    return {
      nome: caso.nome,
      status: CASO_STATUS_LABEL[resultado?.resultado ?? 'nao_executado'],
      observacoes: resultado?.observacoes ?? '',
      bugs: casosBugs.map((b) => `[${b.tipo.toUpperCase()}] ${b.titulo}`).join('\n'),
      link: caso.jiraLink ?? '',
    }
  })
}

export async function exportarXLSX(data: ExportData): Promise<void> {
  const wb = new ExcelJS.Workbook()
  const ws = wb.addWorksheet('Relatório')

  const ORANGE = 'FFFF6002'
  const TEAL = 'FF005F73'
  const LIGHT_GRAY = 'FFF5F3EF'

  // Header block
  ws.mergeCells('A1:F1')
  ws.getCell('A1').value = `RELATÓRIO DE EXECUÇÃO — ${data.suite.nome.toUpperCase()}`
  ws.getCell('A1').font = { bold: true, size: 14, color: { argb: 'FFFFFFFF' } }
  ws.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: ORANGE } }
  ws.getCell('A1').alignment = { horizontal: 'center', vertical: 'middle' }
  ws.getRow(1).height = 32

  const meta = [
    ['Sprint', data.execucao.sprint],
    ['Versão do Sistema', data.execucao.versaoSistema],
    ['Responsável', data.execucao.responsavel],
    ['Data de Início', formatDate(data.execucao.dataInicio)],
    ['Data de Fim', data.execucao.dataFim ? formatDate(data.execucao.dataFim) : '—'],
    ['Duração', data.execucao.duracaoMinutos ? formatDuration(data.execucao.duracaoMinutos) : '—'],
    ['Funcionalidade', data.execucao.descricaoFuncionalidade],
  ]

  meta.forEach(([label, value], i) => {
    const row = ws.getRow(i + 2)
    row.getCell(1).value = label
    row.getCell(1).font = { bold: true }
    row.getCell(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: LIGHT_GRAY } }
    row.getCell(2).value = value
    ws.mergeCells(`B${i + 2}:F${i + 2}`)
  })

  const headerRow = ws.getRow(meta.length + 3)
  const headers = ['#', 'Caso de Teste', 'Status', 'Observações', 'Bugs / Melhorias', 'Link Jira']
  headers.forEach((h, i) => {
    const cell = headerRow.getCell(i + 1)
    cell.value = h
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } }
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: TEAL } }
    cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true }
  })
  headerRow.height = 24

  const rows = buildRows(data)
  rows.forEach((row, i) => {
    const wsRow = ws.getRow(meta.length + 4 + i)
    wsRow.getCell(1).value = i + 1
    wsRow.getCell(2).value = row.nome
    wsRow.getCell(3).value = row.status
    wsRow.getCell(4).value = row.observacoes
    wsRow.getCell(5).value = row.bugs
    wsRow.getCell(6).value = row.link
    wsRow.getCell(6).font = { color: { argb: 'FF005F73' }, underline: true }
    wsRow.alignment = { wrapText: true, vertical: 'top' }
    if (i % 2 === 0) {
      wsRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFAF8F5' } }
    }
  })

  ws.columns = [
    { width: 6 },
    { width: 40 },
    { width: 18 },
    { width: 30 },
    { width: 35 },
    { width: 30 },
  ]

  const buffer = await wb.xlsx.writeBuffer()
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `testrun-${data.suite.nome.toLowerCase().replace(/\s+/g, '-')}.xlsx`
  a.click()
  URL.revokeObjectURL(url)
}

export function exportarPDF(data: ExportData): void {
  const doc = new jsPDF({ orientation: 'landscape' })

  doc.setFillColor(255, 96, 2)
  doc.rect(0, 0, doc.internal.pageSize.width, 20, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(14)
  doc.setFont('helvetica', 'bold')
  doc.text(`TESTRUN — ${data.suite.nome.toUpperCase()}`, 14, 13)

  doc.setTextColor(0, 0, 0)
  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')

  const metaLeft = [
    `Sprint: ${data.execucao.sprint}`,
    `Versão: ${data.execucao.versaoSistema}`,
    `Responsável: ${data.execucao.responsavel}`,
    `Funcionalidade: ${data.execucao.descricaoFuncionalidade}`,
  ]
  const metaRight = [
    `Início: ${formatDate(data.execucao.dataInicio)}`,
    `Fim: ${data.execucao.dataFim ? formatDate(data.execucao.dataFim) : '—'}`,
    `Duração: ${data.execucao.duracaoMinutos ? formatDuration(data.execucao.duracaoMinutos) : '—'}`,
  ]

  metaLeft.forEach((line, i) => doc.text(line, 14, 28 + i * 6))
  metaRight.forEach((line, i) => doc.text(line, 160, 28 + i * 6))

  const rows = buildRows(data)
  autoTable(doc, {
    startY: 56,
    head: [['#', 'Caso de Teste', 'Status', 'Observações', 'Bugs / Melhorias']],
    body: rows.map((r, i) => [i + 1, r.nome, r.status, r.observacoes, r.bugs]),
    styles: { fontSize: 8, cellPadding: 3 },
    headStyles: { fillColor: [0, 95, 115], textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [250, 248, 245] },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 70 },
      2: { cellWidth: 28, halign: 'center' },
      3: { cellWidth: 50 },
      4: { cellWidth: 60 },
    },
  })

  doc.save(`testrun-${data.suite.nome.toLowerCase().replace(/\s+/g, '-')}.pdf`)
}
