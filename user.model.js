version: '3.8'

services:
  mongodb:
    image: mongo:7.0
    container_name: mini-saas-mongo
    environment:
      MONGO_INITDB_ROOT_USERNAME: admin
      MONGO_INITDB_ROOT_PASSWORD: password
    ports:
      - "27017:27017"
    volumes:
      - mongo_data:/data/db
    healthcheck:
      test: echo 'db.runCommand("ping").ok' | mongosh localhost:27017/test --quiet
      interval: 10s
      timeout: 5s
      retries: 5

  backend:
    build: .
    container_name: mini-saas-backend
    depends_on:
      mongodb:
        condition: service_healthy
    environment:
      PORT: 5000
      NODE_ENV: development
      MONGO_URI: mongodb://admin:password@mongodb:27017/mini-saas?authSource=admin
      JWT_ACCESS_SECRET: ${JWT_ACCESS_SECRET:-dev_ultra_secure_long_hash_access_key_2026}
      JWT_REFRESH_SECRET: ${JWT_REFRESH_SECRET:-dev_ultra_secure_long_hash_refresh_key_2026}
      FRONTEND_URL: http://localhost:3000
      ENCRYPTION_KEY_ID: default-key
      ENCRYPTION_KEY: 0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef
    ports:
      - "5000:5000"
    volumes:
      - .:/app
      - /app/node_modules
    command: npm run dev

volumes:
  mongo_data:

networks:
  default:
    name: mini-saas-network
