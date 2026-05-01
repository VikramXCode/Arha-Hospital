# Arha Hospital - Setup Instructions

Complete guide for setting up and running the Arha Hospital Management System.

---

## Table of Contents

1. [Quick Start with Docker](#quick-start-with-docker)
2. [Manual Setup](#manual-setup)
3. [Environment Variables](#environment-variables)
4. [Database Setup](#database-setup)
5. [Running the Application](#running-the-application)
6. [Troubleshooting](#troubleshooting)

---

## Quick Start with Docker 🐳

### Prerequisites
- **Docker** ([Download](https://www.docker.com/products/docker-desktop))
- **Docker Compose** (included with Docker Desktop)
- **Git** ([Download](https://git-scm.com))

### Installation Steps

1. **Clone the repository**
   ```bash
   git clone https://github.com/VikramXCode/Arha-Hospital.git
   cd Arha-Hospital
   ```

2. **Create environment file** (optional—defaults are pre-configured)
   ```bash
   cp .env.example .env
   ```
   Edit `.env` if you want custom database credentials, JWT secret, etc.

3. **Start all services** (includes backend, frontend, PostgreSQL, Redis)
   ```bash
   docker-compose up -d
   ```
   
   This command will:
   - Build the backend and frontend images (first time only)
   - Start PostgreSQL and Redis
   - Run database migrations automatically
   - Seed default roles (Admin, Doctor, Nurse, Receptionist) automatically
   - Start the backend API and frontend web server

4. **Wait for startup** (~30–60 seconds first time)
   ```bash
   docker-compose logs -f backend
   ```
   Wait until you see `Server running on port 5000` (or similar).

5. **Access the application**
   - **Frontend**: http://localhost:3000
   - **Backend API**: http://localhost:5001/api
   - **PostgreSQL**: localhost:5432 (user: `postgres`, password: `postgres`)
   - **Redis**: localhost:6379

### Default Test Credentials
After seeding, these accounts are available:
- **Admin**: Phone `9000000001`, Password `Admin@123`
- **Doctor**: Phone `9000000002`, Password `Doctor@123`
- **Nurse**: Phone `9000000003`, Password `Nurse@123`
- **Receptionist**: Phone `9000000004`, Password `Recep@123`

### Docker Commands

```bash
# View logs (helpful for debugging)
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f postgres

# Stop all services (data persists)
docker-compose down

# Stop and remove all data (fresh start)
docker-compose down -v

# Rebuild containers (after changes to Dockerfile)
docker-compose build --no-cache

# Prisma utilities
docker-compose exec backend npx prisma studio     # Open Prisma Studio
docker-compose exec backend npx prisma db push    # Sync schema with DB

# Seed additional test data (after initial setup)
docker-compose exec backend npm run seed:test-data:prod
docker-compose exec backend npm run seed:reception:prod

# Troubleshooting
docker-compose ps                                  # Check container status
docker exec arha-postgres pg_dump -U postgres -d arha_hospital > backup.sql  # Backup DB
```

---

## Manual Setup

### Prerequisites
- **Node.js** v20+ ([Download](https://nodejs.org))
- **PostgreSQL** v14+ ([Download](https://www.postgresql.org))
- **Redis** v7+ ([Download](https://redis.io))
- **npm** or **yarn**

### Backend Setup

1. **Install dependencies**
   ```bash
   cd arha-backend
   npm install
   ```

2. **Create environment file** (`.env`)
   ```env
   DATABASE_URL="postgresql://postgres:postgres@localhost:5432/arha_hospital"
   REDIS_URL="redis://localhost:6379"
   NODE_ENV=development
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   JWT_EXPIRY=7d
   FRONTEND_URL=http://localhost:5173
   PORT=5000
   ```

3. **Run Prisma migrations**
   ```bash
   npx prisma migrate deploy
   ```

4. **Seed database with roles**
   ```bash
   npm run seed:roles
   ```

5. **Start backend server**
   ```bash
   npm run dev
   ```
   Backend will run on `http://localhost:5000`

### Frontend Setup

1. **Install dependencies**
   ```bash
   cd frontend
   npm install
   ```

2. **Create environment file** (`.env.local`)
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```
   Frontend will run on `http://localhost:5173` (or similar)

---

## Environment Variables

### Backend Environment Variables

```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/arha_hospital

# Redis
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=your-secret-key
JWT_EXPIRY=7d

# Server
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

### Frontend Environment Variables

```env
VITE_API_URL=http://localhost:5000/api
```

---

## Database Setup

### Using Docker

PostgreSQL is automatically set up when running `docker-compose up`.

### Manual PostgreSQL Setup

1. **Create database**
   ```sql
   CREATE DATABASE arha_hospital;
   ```

2. **Create user**
   ```sql
   CREATE USER postgres WITH PASSWORD 'postgres';
   GRANT ALL PRIVILEGES ON DATABASE arha_hospital TO postgres;
   ```

3. **Run migrations**
   ```bash
   npx prisma migrate deploy
   ```

4. **Seed roles**
   ```bash
   npm run seed:roles
   ```

5. **Seed test data** (optional)
   ```bash 
   npm run seed:test-data
   ```

### Prisma Commands

```bash
# View database with GUI
npx prisma studio

# Create new migration
npx prisma migrate dev --name add_new_table

# Deploy existing migrations
npx prisma migrate deploy

# Reset database (destructive)
npx prisma migrate reset
```

---

## Running the Application

### With Docker (Recommended)

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Without Docker

**Terminal 1 - Backend**
```bash
cd arha-backend
npm run dev
```

**Terminal 2 - Frontend**
```bash
cd frontend
npm run dev
```

---

## Project Structure

```
Arha-Hospital/
├── arha-backend/
│   ├── src/
│   │   ├── server.ts
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   └── utils/
│   ├── prisma/
│   │   └── schema.prisma
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── public/
│   ├── package.json
│   ├── vite.config.ts
│   └── index.html
│
├── docker-compose.yml
├── Dockerfile.backend
├── Dockerfile.frontend
├── nginx.conf
└── INSTRUCTIONS.md
```

---

## Default Credentials

After seeding, use these credentials to test:

### Admin Account
- **Email**: admin@arha.com
- **Password**: Admin@123

### Doctor Account
- **Email**: doctor@arha.com
- **Password**: Doctor@123

### Patient Account
- **Email**: patient@arha.com
- **Password**: Patient@123

### Nurse Account
- **Email**: nurse@arha.com
- **Password**: Nurse@123

### Receptionist Account
- **Email**: receptionist@arha.com
- **Password**: Receptionist@123

---

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user

### Appointments
- `GET /api/appointments` - List appointments
- `POST /api/appointments` - Create appointment
- `GET /api/appointments/:id` - Get appointment details
- `PUT /api/appointments/:id` - Update appointment
- `DELETE /api/appointments/:id` - Delete appointment

### Patients
- `GET /api/patients` - List patients
- `POST /api/patients` - Create patient
- `GET /api/patients/:id` - Get patient details
- `PUT /api/patients/:id` - Update patient

### Doctors
- `GET /api/doctors` - List doctors
- `POST /api/doctors` - Create doctor
- `GET /api/doctors/:id` - Get doctor details

---

## Troubleshooting

### Docker Issues

**Port already in use**
```bash
# Find process using port
lsof -i :5000
lsof -i :3000
lsof -i :5432

# Kill process
kill -9 <PID>
```

**Container won't start**
```bash
# Check logs
docker-compose logs backend
docker-compose logs postgres

# Rebuild container
docker-compose build --no-cache backend
docker-compose up -d
```

### Database Issues

**Seeds not running on startup**
- Seeds run automatically when `docker-compose up` starts the backend
- Check logs: `docker-compose logs backend`
- Manually seed roles: `docker-compose exec backend npm run seed:roles:prod`
- Manually seed test data: `docker-compose exec backend npm run seed:test-data:prod`

**Migration errors**
```bash
# Reset database (all data will be lost)
docker-compose exec backend npx prisma migrate reset

# Or manually reset in PostgreSQL
docker-compose exec postgres psql -U postgres -c "DROP DATABASE arha_hospital;"
docker-compose exec postgres psql -U postgres -c "CREATE DATABASE arha_hospital;"
```

**Connection refused**
- Ensure PostgreSQL container is running: `docker-compose ps`
- Check `DATABASE_URL` in `.env` file
- Verify containers are on same network: `docker network ls`
- Wait 30 seconds—PostgreSQL takes time to start; check health: `docker-compose ps`

### Frontend Issues

**API calls failing**
- Check `VITE_API_URL` in frontend `.env.local`
- Ensure backend is running on the correct port
- Check CORS configuration in backend

**Build errors**
```bash
# Clear node modules and reinstall
cd frontend
rm -rf node_modules package-lock.json
npm install
npm run dev
```

### Backend Issues

**TypeScript errors**
```bash
npm run typecheck
npm run build
```

**Dependency issues**
```bash
npm install --legacy-peer-deps
npm audit fix
```

---

## Development Tips

### Hot Reload
- **Backend**: Enabled with `ts-node` and file watchers
- **Frontend**: Vite automatically hot-reloads

### Debugging

**Backend Debug Mode**
```bash
# Using Node.js debugger
node --inspect-brk dist/server.js
```

**Frontend Debug**
- Open browser DevTools (F12)
- Check Network tab and Console

### Database GUI

```bash
# Prisma Studio (Database GUI)
docker-compose exec backend npx prisma studio
```

---

## Production Deployment

Before deploying to production:

1. **Update environment variables**
   ```env
   NODE_ENV=production
   JWT_SECRET=use-strong-random-secret
   ```

2. **Build frontend**
   ```bash
   cd frontend
   npm run build
   ```

3. **Build backend**
   ```bash
   cd arha-backend
   npm run build
   ```

4. **Use production database**
   - Set proper `DATABASE_URL`
   - Use managed PostgreSQL service (AWS RDS, Azure Database, etc.)

5. **Enable HTTPS**
   - Update `FRONTEND_URL` and `CORS` settings
   - Use SSL certificates

---

## Support & Resources

- **Issues**: Check GitHub issues page
- **Documentation**: See project README files
- **Community**: Join the development team

---

## License

[Add your license information here]

---

**Last Updated**: April 2026
