FROM denoland/deno:2.9.9

WORKDIR /app
COPY . .

# 待ち受けポートは PORT 環境変数 (Renderが渡す) に従う
EXPOSE 8000
CMD ["deno", "run", "--allow-all", "copy.ts"]
