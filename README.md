# Neon Banana n8n Node for Muapi

A focused n8n community-node source package branded for the [Neon Banana page](https://muapi.ai/neon-banana). “Neon Banana” is unconfirmed, and no Neon Banana API route or schema is verified. This node currently calls Muapi's live Nano Banana Pro routes, `nano-banana-pro` and `nano-banana-pro-edit`; it does not claim Neon Banana support.

## Related Projects

- [Nano Banana 3 API watchlist](https://muapi.ai/nano-banana-3) — related watchlist page.
- [Nano Banana API](https://muapi.ai/nano-banana-api) — available Nano Banana models and API details.
- [Neon Banana API examples](https://github.com/Anil-matcha/neon-banana-api) — Python and cURL examples for the live Pro routes.
- [Neon Banana MCP](https://github.com/Anil-matcha/neon-banana-mcp) — call the same routes from MCP clients.
- [Neon Banana ComfyUI nodes](https://github.com/Anil-matcha/neon-banana-comfyui) — visual image workflows.
- [Nano Banana n8n nodes](https://github.com/Anil-matcha/nano-banana-3-n8n) — related source for the same live Pro routes.

## Node

**Neon Banana on Muapi** currently supports two Pro-route operations:

| Operation | Route | Required fields |
| --- | --- | --- |
| Generate | `POST /api/v1/nano-banana-pro` | `prompt` |
| Edit | `POST /api/v1/nano-banana-pro-edit` | `prompt`, 1–8 public image URLs |

Both operations accept `aspect_ratio` and `resolution`, submit an asynchronous job, poll for completion, and return the final response with its `request_id`. Requests can spend Muapi credits. Local images should be uploaded using Muapi's [file upload endpoint](https://muapi.ai/docs/api-reference) before using the Edit operation.

## Install for development

This repository contains the community-node source; it is not published to npm yet.

```bash
git clone https://github.com/Anil-matcha/neon-banana-n8n.git
cd neon-banana-n8n
npm ci
npm run build
```

For local n8n development, link the built package into your n8n custom-node directory or use n8n's documented community-node development workflow. Create a **Neon Banana Muapi API** credential with a Muapi API key before running the node.

## Credentials

The credential sends the key in the `x-api-key` header and checks it with Muapi's account-balance endpoint. Create a key at [muapi.ai/access-keys](https://muapi.ai/access-keys). Keep keys in n8n credentials; never put them in workflow JSON or commit them to Git.

## Request parameters

- `aspect_ratio`: `1:1`, `3:4`, `4:3`, `9:16`, `16:9`, `3:2`, `2:3`, `5:4`, `4:5`, or `21:9`.
- `resolution`: `1k`, `2k`, or `4k`.
- Edit `imageUrls`: comma-separated, publicly accessible image URLs (1–8).

See the [Neon Banana page](https://muapi.ai/neon-banana) for its status and the [Nano Banana API page](https://muapi.ai/nano-banana-api) for current Pro route availability and pricing. Do not infer Neon Banana support from these existing Pro routes.

## License

MIT
