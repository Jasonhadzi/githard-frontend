# Githard Frontend (Microservices Architecture)

This repository contains the frontend React application and API Gateway for the githard microservices architecture. The API Gateway routes requests to different microservices (user service, project service, and hardware service).

## Architecture

This application has been refactored from a monolithic architecture to a microservices architecture:

- **Frontend**: React application (unchanged from original)
- **API Gateway**: Flask server that routes requests to microservices
- **Microservices**:
  - `githard-user-service`: User management and authentication (port 5004)
  - `githard-project-service`: Project management (port 5003)
  - `githard-hardware-service`: Hardware management (port 5002)

## Project Structure

```
githard-frontend/
├── client/          # React frontend application
│   ├── src/        # React source files
│   ├── public/     # Public assets
│   └── package.json
├── server/          # Flask API Gateway
│   ├── app.py      # Main API Gateway application
│   ├── config.py   # Configuration
│   └── requirements.txt
└── README.md
```

## Prerequisites

- Python 3.12+
- Node.js and npm
- MongoDB (or use MongoDB containers from microservices)
- **Docker and Docker Compose** (for Docker setup - recommended)

## Setup

### Docker Setup (Recommended)

The easiest way to run all services is using Docker Compose.

**Quick Start:**
```bash
# 1. Clone the repository
git clone <repository-url>
cd githard-frontend

# 2. Configure environment variables for each service
# - Create .env files for each microservice (see their READMEs)
# - MongoDB connection strings need to be configured

# 3. Start all services
docker-compose up --build

# Or use the convenience script
./start-docker.sh
```

The application will be available at http://localhost:5001

**Test services:**
```bash
./test-services.sh
```

### Local Development Setup (Without Docker)

### 1. Install Frontend Dependencies

```bash
cd client
npm install
```

### 2. Configure Frontend Environment Variables

The frontend uses environment variables for configuration. A `.env.example` file is provided as a template.

```bash
cd client
cp .env.example .env
```

Edit `.env` to configure:
- `REACT_APP_API_BASE_URL`: API Gateway URL (default: http://localhost:5001)
- `REACT_APP_NAME`: Application name
- `REACT_APP_ENV`: Environment (development, production, staging)

**Note**: In development mode, the frontend uses the proxy configured in `package.json` to forward requests to the API Gateway. The `REACT_APP_API_BASE_URL` is useful for production builds or when you need to override the proxy.

### 3. Install Backend Dependencies

```bash
cd server
pip install -r requirements.txt
```

### 4. Configure Backend Environment Variables

The API Gateway needs to know where the microservices are running. Set these environment variables:

```bash
export HARDWARE_SERVICE_URL=http://localhost:5002
export PROJECT_SERVICE_URL=http://localhost:5003
export USER_SERVICE_URL=http://localhost:5004
export PORT=5001
```

Or create a `.env` file in the `server/` directory:

```env
HARDWARE_SERVICE_URL=http://localhost:5002
PROJECT_SERVICE_URL=http://localhost:5003
USER_SERVICE_URL=http://localhost:5004
PORT=5001
```

### 5. Build Frontend

```bash
cd client
npm run build
```

This will create a `build/` directory that the Flask server will serve.

### 6. Run the Application

Make sure all microservices are running first:
- Hardware Service: `http://localhost:5002`
- Project Service: `http://localhost:5003`
- User Service: `http://localhost:5004`

Then run the API Gateway:

```bash
cd server
python app.py
```

The application will be available at `http://localhost:5001`

## Development

### Running Frontend in Development Mode

```bash
cd client
npm start
```

The frontend will run on `http://localhost:3000` and proxy API requests to the backend.

### Running Backend in Development Mode

```bash
cd server
export FLASK_DEBUG=True
python app.py
```

## API Endpoints

The API Gateway maintains the same endpoints as the original monolithic application, so the frontend doesn't need any changes:

### User Service Routes
- `POST /login` - User login
- `POST /add_user` - Create new user
- `POST /get_user_projects_list` - Get user's projects

### Project Service Routes
- `POST /create_project` - Create new project
- `POST /join_project` - Join existing project
- `GET /get_project_info` - Get project information

### Hardware Service Routes
- `GET /get_hw_info` - Get hardware information
- `POST /check_out` - Check out hardware
- `POST /check_in` - Check in hardware
- `GET /get_all_hw_names` - Get all hardware names

## Microservices

Each microservice has its own isolated MongoDB database:

- **User Service**: `UserService` database
- **Project Service**: `ProjectService` database
- **Hardware Service**: `HardwareService` database

## Local Development for Team Members

To set up the project locally:

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd githard-frontend
   ```

2. **Set up MongoDB**
   - Ensure MongoDB Atlas IP whitelist includes your IP address
   - Configure `.env` files for each service with MongoDB connection strings

3. **Start services with Docker**
   ```bash
   docker-compose up --build
   ```

4. **Access the application**
   - Frontend: http://localhost:5001
   - Hardware Service: http://localhost:5002
   - Project Service: http://localhost:5003
   - User Service: http://localhost:5004

5. **Test the setup**
   ```bash
   ./test-services.sh
   ```

## Docker Commands

```bash
# Start all services
docker-compose up

# Start in background
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Rebuild after code changes
docker-compose up --build

# Check service status
docker-compose ps
```

## Notes

- The frontend code remains unchanged - only the backend routing has changed
- All API endpoints maintain the same format as the original monolithic application
- Each microservice can be scaled independently
- Each microservice has its own isolated database for better separation of concerns
- Docker setup uses service names for internal communication (e.g., `http://hardware-service:5002`)
- For local development without Docker, use `http://localhost:PORT` for service URLs
