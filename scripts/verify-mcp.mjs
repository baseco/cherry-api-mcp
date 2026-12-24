#!/usr/bin/env node
// Read-only check of the hosted Cherry API MCP server.
// Sends only `initialize` and `tools/list`: no API key, no tool calls, no cost.
import { readFile } from 'node:fs/promises'

const server = JSON.parse(
  await readFile(new URL('../server.json', import.meta.url), 'utf8'),
)
const endpoint = server.remotes[0].url
const { protocolVersion, tools: expectedTools } =
  server._meta['io.modelcontextprotocol.registry/publisher-provided']

function check(condition, message) {
  if (!condition) throw new Error(message)
}

async function rpc(id, method, params, extraHeaders = {}) {
  const response = await fetch(endpoint, {
    method: 'POST',
    redirect: 'error',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
      ...extraHeaders,
    },
    body: JSON.stringify({ jsonrpc: '2.0', id, method, params }),
    signal: AbortSignal.timeout(30_000),
  })
  check(response.status === 200, `${method}: expected HTTP 200, got ${response.status}`)
  const message = await response.json()
  check(!message.error, `${method}: ${JSON.stringify(message.error)}`)
  check(message.id === id, `${method}: response id mismatch`)
  console.log(`${method}: HTTP ${response.status}`)
  return message.result
}

try {
  const init = await rpc(1, 'initialize', {
    protocolVersion,
    capabilities: {},
    clientInfo: { name: 'verify-mcp', version: '1.0.0' },
  })
  check(
    init.protocolVersion === protocolVersion,
    `expected protocol ${protocolVersion}, got ${init.protocolVersion}`,
  )
  check(
    init.serverInfo.version === server.version,
    `expected server version ${server.version}, got ${init.serverInfo.version}`,
  )

  const { tools, nextCursor } = await rpc(2, 'tools/list', {}, {
    'MCP-Protocol-Version': protocolVersion,
  })
  const names = tools.map((tool) => tool.name)
  check(!nextCursor, 'tools/list returned an unexpected extra page')
  check(
    JSON.stringify([...names].sort()) === JSON.stringify([...expectedTools].sort()),
    `tool list differs from server.json: ${names.join(', ')}`,
  )

  console.log(`protocol: ${init.protocolVersion}`)
  console.log(`server: ${init.serverInfo.name}@${init.serverInfo.version}`)
  console.log(`tools (${names.length}): ${names.join(', ')}`)
  console.log('OK')
} catch (error) {
  console.error(`FAILED: ${error.message}`)
  process.exitCode = 1
}
