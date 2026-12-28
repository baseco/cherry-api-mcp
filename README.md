# Cherry API MCP Server

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-baseco-cherry-api-mcp-65235cd0/badge.svg)](https://www.tensorblock.co/mcp/servers/github-baseco-cherry-api-mcp-65235cd0)

> Pay-as-you-go API and remote MCP server for fast video, image, and 262k-context chat generation — no subscriptions, no GPU ops.

Cherry API gives developers and coding agents one key for image generation (`$0.01/image`), fast LTX video (`$0.01/s` SD, `$0.02/s` HD), **Cherry Video V2** native audio-video (`$0.03/s` SD, `$0.06/s` HD across 7 aspect ratios), **Cherry Video V2 Reference** (`$0.04/s` SD, `$0.08/s` HD), and OpenAI-compatible 262k-context chat (`qwen3.8`). Connect directly from Claude Code, Cursor, or Devin Desktop over remote Streamable HTTP MCP (`https://api.cherry.ai/mcp`), or call standard REST and OpenAI SDK endpoints at `https://api.cherry.ai/api/v1`. Prepaid credits start at `$10` by card or `$1` in USDC on Base (x402), with zero monthly minimums.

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

### Devin Desktop (formerly Windsurf)

`~/.config/devin/mcp_config.json`, or `%APPDATA%\devin\mcp_config.json` on Windows:

```json
{
  "mcpServers": {
    "cherry-api": {
      "url": "https://api.cherry.ai/mcp",
      "headers": {
        "Authorization": "Bearer ${env:CHERRY_API_KEY}"
      }
    }
  }
}
```

### Check the connection without a key

`list_models` works without an API key. To try the connection first, leave out `headers` and ask your agent to call `list_models`. Every other tool needs a key.

## Tools

| Tool | What it does | Cost |
|---|---|---|
| `list_models` | List models, video dimensions, and prices | Free |
| `get_balance` | Read your account balance | Free |
| `generate_image` | Queue an image with one of four Zimage models | $0.01 per image |
| `generate_video` | Queue a 5, 10, or 15 second video from text or a first frame. `cherry-video` also takes an optional `last_frame_url`, for a first-to-last-frame transition or to end on that image | `ltx-nsfw`: $0.01/s SD, $0.02/s HD<br>`cherry-video`: $0.03/s SD, $0.06/s HD |
| `extend_video` | Continue a completed LTX video by 5, 10, or 15 seconds | $0.01/s SD, $0.02/s HD |
| `generate_reference_video` | Queue a 5, 10, or 15 second `cherry-video-ref` video from 1 to 4 reference images, a reference audio clip, or both | $0.04/s SD, $0.08/s HD |
| `get_job` | Check a job and get its output URL | Free |
| `chat_complete` | Run a chat completion on `qwen3.8` (262,144-token context) | $0.20 per 1M input tokens, $2.50 per 1M output tokens |

Image and video tools return a job ID straight away. Call `get_job` until the status is `succeeded` or `failed`; set `wait_seconds` (up to 15) to wait inside the call. Failed jobs are not charged.

Pass images and audio as HTTPS URLs on an approved media host. MCP requests are limited to 1 MiB, so base64 files rarely fit.

Output links expire after one hour by default. Set `retention_hours` (1 to 336) on the generation call to keep them longer.

Pass `idempotency_key` on generation calls. If a call has to be retried, sending the same key and arguments returns the original job instead of starting a second one.

## Verify the server

Requires Node.js 18 or later. The script sends only `initialize` and `tools/list`, which need no API key and cost nothing:

```bash
node scripts/verify-mcp.mjs
```

## Links

- [MCP setup guide](https://api.cherry.ai/integrations/mcp)
- [MCP server card](https://api.cherry.ai/mcp/server-card)
- [Reference to video guide](https://api.cherry.ai/use-cases/reference-to-video-api)
- [API docs](https://api.cherry.ai/docs)
- [Pricing](https://api.cherry.ai/pricing)
- [OpenAPI spec](https://api.cherry.ai/openapi.json)
- [Full docs for LLMs](https://api.cherry.ai/llms-full.txt)

## License

[MIT](LICENSE)
