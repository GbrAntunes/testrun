require('dotenv').config()
const jsonServer = require('json-server')
const express = require('express')
const cors = require('cors')
const { createProxyMiddleware } = require('http-proxy-middleware')
const path = require('path')
const fs = require('fs')

const DB_PATH = path.join(__dirname, 'db.json')

const app = express()
app.use(cors())
app.use(express.json())

// Dynamic Jira proxy — reads config from db.json at request time
app.use('/api/jira', (req, res, next) => {
  const db = JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'))
  const config = Array.isArray(db.configuracoes) ? db.configuracoes[0] : db.configuracoes

  if (!config?.jiraDomain || !config?.jiraEmail || !config?.jiraToken) {
    return res.status(400).json({ error: 'Jira não configurado. Acesse Configurações.' })
  }

  const target = `https://${config.jiraDomain}.atlassian.net`
  const credentials = Buffer.from(`${config.jiraEmail}:${config.jiraToken}`).toString('base64')

  createProxyMiddleware({
    target,
    changeOrigin: true,
    pathRewrite: { '^/api/jira': '' },
    on: {
      proxyReq: (proxyReq, req) => {
        proxyReq.setHeader('Authorization', `Basic ${credentials}`)
        proxyReq.setHeader('Accept', 'application/json')
        if (req.body && Object.keys(req.body).length > 0) {
          const body = JSON.stringify(req.body)
          proxyReq.setHeader('Content-Type', 'application/json')
          proxyReq.setHeader('Content-Length', Buffer.byteLength(body))
          proxyReq.write(body)
        }
      },
      error: (err, req, res) => {
        console.error('Proxy error:', err)
        res.status(502).json({ error: 'Erro ao conectar com o Jira' })
      },
    },
  })(req, res, next)
})

// Mount json-server router
const router = jsonServer.router(DB_PATH)
const middlewares = jsonServer.defaults({ logger: false })
app.use(middlewares)
app.use(router)

const PORT = process.env.PORT || 3000
app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n  Testrun API rodando em http://localhost:${PORT}`)
  console.log(`  Proxy Jira disponível em http://localhost:${PORT}/api/jira/\n`)
})
