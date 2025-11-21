# Multi-stage build for frontend
FROM node:16-alpine AS frontend-builder

WORKDIR /app/client

# Copy package files first for better caching
COPY client/package*.json ./

# Install dependencies with legacy peer deps for React 19 compatibility
# Use --no-optional to avoid optional dependency issues
RUN npm install --legacy-peer-deps --no-optional

# Verify react-scripts installation and fix if needed
RUN if [ ! -f "node_modules/react-scripts/scripts/build.js" ]; then \
      echo "react-scripts scripts missing, reinstalling..."; \
      npm uninstall react-scripts; \
      npm install react-scripts@5.0.1 --legacy-peer-deps --save; \
    fi && \
    ls -la node_modules/react-scripts/scripts/ || echo "Warning: react-scripts scripts check failed"

# Copy all source files (node_modules is excluded via .dockerignore)
COPY client/src ./src
COPY client/public ./public

# Build the React app
RUN npm run build

# Python stage for API Gateway
FROM python:3.12-slim

WORKDIR /app

# Copy requirements and install dependencies
COPY server/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy server code
COPY server/ .

# Copy built frontend from builder stage
COPY --from=frontend-builder /app/client/build ./build

# Expose port
EXPOSE 5001

# Run Flask app
CMD ["python", "app.py"]

