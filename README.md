# Cherry API MCP Server

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-baseco-cherry-api-mcp-65235cd0/badge.svg)](https://www.tensorblock.co/mcp/servers/github-baseco-cherry-api-mcp-65235cd0)

> Pay-as-you-go API and remote MCP server for fast video, image, and 262k-context chat generation — no subscriptions, no GPU ops.

Cherry API gives developers and coding agents one key for image generation (`$0.01/image`), fast LTX video (`$0.01/s` SD, `$0.02/s` HD), **Cherry Video V2** native audio-video (`$0.03/s` SD, `$0.06/s` HD across 7 aspect ratios), and OpenAI-compatible 262k-context chat (`qwen3.8`). Connect directly from Claude Code or Cursor over remote Streamable HTTP MCP (`https://api.cherry.ai/mcp`), or call standard REST and OpenAI SDK endpoints at `https://api.cherry.ai/api/v1`. Prepaid credits start at `$10` with zero monthly minimums.

- **Endpoint:** `https://api.cherry.ai/mcp`
- **Transport:** Streamable HTTP (stateless), protocol `2025-11-25`
- **Official MCP Registry:** `ai.cherry/cherry-api`

The server is hosted, so there is nothing to install or run locally. This repository holds the registry metadata, client configs, and a verification script.

## Setup

1. Create an API key at [api.cherry.ai](https://api.cherry.ai/?view=keys).
2. Export it in the environment your editor starts from:

   ```bash
   export CHERRY_API_KEY="your-key"
   ```

3. Add the config for your client. Each one reads the key from the environment, so the file is safe to commit.

### Claude Code

`.mcp.json` in your project root:

```json
{
  "mcpServers": {
    "cherry-api": {
      "type": "http",
      "url": "https://api.cherry.ai/mcp",
      "headers": {
        "Authorization": "Bearer ${CHERRY_API_KEY}"
      }
    }
  }
}
```

### Cursor

`.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "cherry-api": {
      "type": "http",
      "url": "https://api.cherry.ai/mcp",
      "headers": {
        "Authorization": "Bearer ${env:CHERRY_API_KEY}"
      }
    }
  }
}
```

### Windsurf

`~/.codeium/windsurf/mcp_config.json`:

```json
{
  "mcpServers": {
    "cherry-api": {
      "serverUrl": "https://api.cherry.ai/mcp",
      "headers": {
        "Authorization": "Bearer ${env:CHERRY_API_KEY}"
      }
    }
  }
}
```

## Tools

| Tool | What it does | Cost |
|---|---|---|
| `list_models` | List models, video dimensions, and prices | Free |
| `get_balance` | Read your account balance | Free |
| `generate_image` | Queue an image with one of four Zimage models | $0.01 per image |
| `generate_video` | Queue a 5, 10, or 15 second video from text or a first frame | `ltx-nsfw`: $0.01/s SD, $0.02/s HD<br>`cherry-video`: $0.03/s SD, $0.06/s HD |
| `extend_video` | Continue a completed LTX video by 5, 10, or 15 seconds | $0.01/s SD, $0.02/s HD |
| `get_job` | Check a job and get its output URL | Free |
| `chat_complete` | Run a chat completion on `qwen3.8` (262,144-token context) | $0.20 per 1M input tokens, $2.50 per 1M output tokens |

Image and video tools return a job ID straight away. Call `get_job` until the status is `succeeded` or `failed`; set `wait_seconds` (up to 15) to wait inside the call. Failed jobs are not charged.

Output links expire after one hour by default. Set `retention_hours` (1 to 336) on the generation call to keep them longer.

Pass `idempotency_key` on generation calls. If a call has to be retried, sending the same key and arguments returns the original job instead of starting a second one.

## Verify the server

Requires Node.js 18 or later. The script sends only `initialize` and `tools/list`, which need no API key and cost nothing:

```bash
node scripts/verify-mcp.mjs
```

## Links

- [API docs](https://api.cherry.ai/docs)
- [Pricing](https://api.cherry.ai/pricing)
- [OpenAPI spec](https://api.cherry.ai/openapi.json)

## License

[MIT](LICENSE)
