# Smarfle MCP server

Connect AI assistants to [Smarfle](https://www.smarfle.com), field service software for home service businesses such as pest control, cleaning, HVAC, plumbing and lawn care companies.

This image is a small bridge for MCP clients that start a local program (stdio). It passes requests to the server Smarfle hosts at `https://www.smarfle.com/api/mcp`. Clients that support remote servers can use that address directly and do not need this image.

## Run it

Create an API key in Smarfle, then add this to your MCP client:

```json
{
  "mcpServers": {
    "smarfle": {
      "command": "docker",
      "args": ["run", "-i", "--rm", "-e", "SMARFLE_API_KEY", "smarfle/mcp"],
      "env": { "SMARFLE_API_KEY": "your key" }
    }
  }
}
```

## What the assistant can do

- Look up customers, jobs, estimates, invoices, services and the customer inbox
- Find open times, then book, move or cancel a visit
- Write estimates and messages

A key reaches one business only. Reading is free, and changes count as API writes on the business's Smarfle plan. Every tool is described in the [tool reference](https://www.smarfle.com/docs/mcp-tools).

## Links

- [Smarfle](https://www.smarfle.com)
- [Smarfle with AI assistants](https://www.smarfle.com/features/ai-assistants)
- [Tool reference](https://www.smarfle.com/docs/mcp-tools)
- [API documentation](https://www.smarfle.com/docs/api)
- [Source code](https://github.com/smarfle/smarfle-mcp)
- [Contact](https://www.smarfle.com/contact)
