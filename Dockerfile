
FROM node:20-alpine

WORKDIR /app

COPY . .

RUN npm init -y && npm install express cors openai

EXPOSE 3000

CMD ["node", "server.js"]
