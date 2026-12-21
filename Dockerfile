FROM node:24-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev --ignore-scripts
RUN rm -rf /usr/local/lib/node_modules/npm
COPY src src
COPY migrations migrations
RUN mkdir data && chown node data
USER node
ENV DB_PATH=/app/data/app.db
EXPOSE 3000
CMD ["node", "src/server.ts"]
