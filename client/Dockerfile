FROM oven/bun:latest
WORKDIR /app

COPY package.json .
RUN bun install

COPY index.ts .

CMD ["bun", "run", "index.ts"]
