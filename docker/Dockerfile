FROM node:22-alpine
LABEL org.opencontainers.image.title="Smarfle MCP server" \
      org.opencontainers.image.description="Connects MCP clients to Smarfle, field service software for home service businesses" \
      org.opencontainers.image.url="https://www.smarfle.com" \
      org.opencontainers.image.documentation="https://www.smarfle.com/docs/mcp-tools" \
      org.opencontainers.image.source="https://github.com/smarfle/smarfle-mcp" \
      org.opencontainers.image.licenses="MIT"
WORKDIR /app
COPY bridge.mjs .
USER node
ENTRYPOINT ["node", "/app/bridge.mjs"]
