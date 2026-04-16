FROM node:20

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 5173

# In a container, Vite must listen on 0.0.0.0, otherwise the host cannot reach the mapped port.
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "5173"]