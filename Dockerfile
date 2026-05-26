FROM node:20
WORKDIR /app
COPY . .
RUN apt update && apt install -y \
    libnspr4 \
    libnss3 \
    libatk1.0-0 \
    libatk-bridge2.0-0 \
    libcups2 \
    libdrm2 \
    libxkbcommon0 \
    libxcomposite1 \
    libxdamage1 \
    libxfixes3 \
    libxrandr2 \
    libgbm1 \
    libasound2 \
    --no-install-recommends
RUN npm install
RUN node node_modules/puppeteer/install.mjs
EXPOSE 3001
CMD ["node", "src/server.js"]

