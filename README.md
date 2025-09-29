# Task Management Application

A full-stack task management application built with Angular frontend and .NET backend, featuring a clean architecture design and comprehensive testing suite.

## 🏗️ Architecture Overview

This application follows a **Clean Architecture** pattern with clear separation of concerns:

```
┌─────────────────────────────────────────────────────────────┐
│                    Presentation Layer                       │
│  ┌─────────────────┐              ┌─────────────────────┐   │
│  │   Angular SPA   │              │   ASP.NET Core API  │   │
│  │   (Frontend)    │◄────────────►│     (Backend)       │   │
│  └─────────────────┘              └─────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                                     │
┌─────────────────────────────────────────────────────────────┐
│                   Application Layer                         │
│  ┌─────────────────┐              ┌─────────────────────┐   │
│  │   Services      │              │   CQRS Commands     │   │
│  │   Components    │              │   & Queries         │   │
│  └─────────────────┘              └─────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                                     │
┌─────────────────────────────────────────────────────────────┐
│                   Domain Layer                              │
│  ┌─────────────────┐              ┌─────────────────────┐   │
│  │   Entities      │              │   Value Objects     │   │
│  │   Events        │              │   Enums             │   │
│  └─────────────────┘              └─────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                                     │
┌─────────────────────────────────────────────────────────────┐
│                Infrastructure Layer                         │
│  ┌─────────────────┐              ┌─────────────────────┐   │
│  │   Entity        │              │   External          │   │
│  │   Framework     │              │   Services          │   │
│  └─────────────────┘              └─────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

## 🛠️ Technology Stack

### Frontend
- **Framework**: Angular 20.1.0
- **Language**: TypeScript 5.8.2
- **Styling**: TailwindCSS 4.1.13
- **HTTP Client**: Angular HttpClient with RxJS
- **Testing**: Jasmine + Karma
- **Build Tool**: Angular CLI
- **Package Manager**: npm

### Backend
- **Framework**: ASP.NET Core 9.0
- **Language**: C# 12
- **Architecture**: Clean Architecture with CQRS
- **Database**: InMemoryDb with Entity Framework Core
- **Validation**: FluentValidation
- **API Documentation**: Swagger/OpenAPI
- **Testing**: NUnit + Moq
- **Patterns**: Repository, Unit of Work, MediatR

### DevOps & Deployment
- **Containerization**: Docker & Docker Compose
- **Web Server**: Nginx (for frontend)
- **Database**: InMemoryDb with persistent volumes
- **Environment**: Production-ready configuration

## 🎯 Design Approach

### Frontend Design Principles
1. **Component-Based Architecture**: Modular, reusable components
2. **Reactive Programming**: RxJS observables for state management
3. **Form-Driven Development**: Reactive forms with validation
4. **Service-Oriented**: Separation of business logic into services
5. **Responsive Design**: Mobile-first approach with TailwindCSS

### Backend Design Principles
1. **Clean Architecture**: Domain-centric design with dependency inversion
2. **CQRS Pattern**: Command Query Responsibility Segregation
3. **Domain-Driven Design**: Rich domain models with business logic
4. **API-First**: RESTful API with comprehensive documentation
5. **Security**: CORS, rate limiting, and input validation

### Key Features
- ✅ **Task CRUD Operations**: Create, read, update, delete tasks
- ✅ **Advanced Filtering**: Search, status, priority, and date filters
- ✅ **Pagination**: Efficient data loading with page controls
- ✅ **Real-time Feedback**: Toast notifications for user actions
- ✅ **Form Validation**: Client and server-side validation
- ✅ **Responsive UI**: Works on desktop and mobile devices
- ✅ **Error Handling**: Graceful error handling with fallbacks

## 📁 Project Structure

```
wello/
├── frontend/                          # Angular application
│   ├── src/
│   │   ├── app/
│   │   │   ├── components/            # UI components
│   │   │   │   ├── task-form/         # Task creation/editing
│   │   │   │   ├── task-list/         # Task listing with filters
│   │   │   │   ├── confirmation-modal/# Delete confirmation
│   │   │   │   └── toast/             # Notification system
│   │   │   ├── services/              # Business logic services
│   │   │   │   ├── task.service.ts    # Task API operations
│   │   │   │   ├── toast.service.ts   # Notification management
│   │   │   │   └── date-utils.service.ts # Date utilities
│   │   │   ├── models/                # TypeScript interfaces
│   │   │   └── **/*.spec.ts           # Unit tests (100% coverage)
│   │   └── environments/              # Environment configurations
│   ├── Dockerfile                     # Frontend container config
│   └── nginx.conf                     # Nginx configuration
│
├── task-management-backend/           # .NET Core API
│   ├── src/
│   │   ├── Domain/                    # Domain entities and business rules
│   │   ├── Application/               # Use cases and business logic
│   │   ├── Infrastructure/            # Data access and external services
│   │   └── Web/                       # API controllers and configuration
│   ├── tests/                         # Backend unit and integration tests
│   └── Dockerfile                     # Backend container config
│
├── docker-compose.yml                 # Multi-container orchestration
└── README.md                          # This documentation
```

## 🚀 Setup and Installation

### Prerequisites
- **Node.js**: 20.19+ or 22.12+ (for Angular 20)
- **.NET SDK**: 9.0.100+
- **Docker**: Latest version
- **Docker Compose**: Latest version

### Local Development Setup

#### 1. Clone and Setup
```bash
git clone <repository-url>
cd wello
```

#### 2. Backend Setup
```bash
cd task-management-backend
dotnet restore
dotnet build
dotnet run --project src/Web
```
Backend will be available at: `https://localhost:5001`

#### 3. Frontend Setup
```bash
cd frontend
npm install
npm start
```
Frontend will be available at: `http://localhost:4200`

### 🐳 Docker Deployment

#### 1. Clean Docker Space (if needed)
```bash
# Remove unused Docker resources
docker system prune -a -f
docker volume prune -f
docker builder prune -f
```

#### 2. Build and Run with Docker Compose
```bash
# Build all services
docker-compose build

# Start services in detached mode
docker-compose up -d

# View logs
docker-compose logs -f
```

#### 3. Access Applications
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Documentation**: http://localhost:5000 (Swagger UI)

#### 4. Stop Services
```bash
docker-compose down
```

## 🧪 Testing

### Frontend Tests
```bash
cd frontend

# Run unit tests
npm test

# Run tests with coverage
npm test -- --code-coverage

# Run tests in watch mode
npm test -- --watch
```

**Test Coverage**: 188/188 tests passing (100% success rate)

### Backend Tests
```bash
cd task-management-backend

# Run all tests
dotnet test

# Run with coverage
dotnet test --collect:"XPlat Code Coverage"
```

## 🔧 Configuration

### Environment Variables

#### Frontend (`frontend/src/environments/`)
- **Development**: `environment.ts` - Points to `https://localhost:5001/api`
- **Production**: `environment.prod.ts` - Points to `http://localhost:5000/api`

#### Backend (`docker-compose.yml`)
```yaml
environment:
  - ASPNETCORE_ENVIRONMENT=Production
  - ASPNETCORE_URLS=http://+:8080
  - ConnectionStrings__DefaultConnection=Data Source=/app/data/app.db
  - AllowedOrigins__0=http://localhost:3000
  - AllowedOrigins__1=http://127.0.0.1:3000
```

### Database
- **Development**: SQLite database in `task-management-backend/src/Web/app.db`
- **Production**: SQLite database in Docker volume `backend-data:/app/data`

## 📊 API Endpoints

### Tasks API
- `GET /api/tasks` - Get paginated tasks with filters
- `GET /api/tasks/{id}` - Get task by ID
- `POST /api/tasks` - Create new task
- `PUT /api/tasks/{id}` - Update existing task
- `DELETE /api/tasks/{id}` - Delete task

### Health Check
- `GET /health` - Application health status

## 🔒 Security Features

- **CORS**: Configured for cross-origin requests
- **Rate Limiting**: 100 requests per minute per client
- **Input Validation**: Server-side validation with FluentValidation
- **Security Headers**: XSS protection, content type sniffing prevention
- **Non-root Containers**: Docker containers run with limited privileges

## 🚨 Troubleshooting

### Common Issues

#### 1. Docker Space Issues
```bash
# Check Docker space usage
docker system df

# Clean up space
docker system prune -a -f
```

#### 2. CORS Errors
- Ensure backend is running on port 5000
- Check `AllowedOrigins` in docker-compose.yml
- Verify frontend is using correct API URL

#### 3. Database Issues
```bash
# Reset database in Docker
docker-compose down -v
docker-compose up -d
```

#### 4. Port Conflicts
- Frontend: Change port in `docker-compose.yml` if 3000 is occupied
- Backend: Change port in `docker-compose.yml` if 5000 is occupied

## 📈 Performance Optimizations

### Frontend
- **Lazy Loading**: Route-based code splitting
- **OnPush Strategy**: Optimized change detection
- **TrackBy Functions**: Efficient list rendering
- **Debounced Search**: Reduced API calls
- **Gzip Compression**: Nginx compression enabled

### Backend
- **Entity Framework**: Optimized queries with proper indexing
- **Caching**: Response caching for static data
- **Pagination**: Efficient data loading
- **Rate Limiting**: Protection against abuse
- **Health Checks**: Container monitoring

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Run tests: `npm test` (frontend) and `dotnet test` (backend)
4. Submit a pull request

## 📝 License

This project is licensed under the MIT License.