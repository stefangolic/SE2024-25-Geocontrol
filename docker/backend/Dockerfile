# Dockerfile (at /project-root)
FROM node:18

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 5000
CMD ["sh", "-c", "npm run create-root && npm start"]