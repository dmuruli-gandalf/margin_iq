FROM node:20-alpine

WORKDIR /app

RUN npm install -g serve

COPY dist ./dist

CMD ["sh", "-c", "serve -s dist -l tcp://0.0.0.0:${PORT:-3000}"]
