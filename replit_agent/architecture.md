# CertiStore Architecture

## Overview

CertiStore is a full-stack web application designed for certificate storage and resume generation. The application allows users to upload, store, and manage their certificates, as well as create professional resumes leveraging their stored credentials and information.

The application follows a client-server architecture with a clear separation between frontend and backend components. It uses modern web technologies and follows a RESTful API approach for communication between client and server.

## System Architecture

CertiStore follows a traditional three-tier architecture:

1. **Presentation Layer**: React-based single-page application (SPA)
2. **Application Layer**: Node.js/Express server handling business logic and API endpoints
3. **Data Layer**: PostgreSQL database with Drizzle ORM for data persistence

### High-Level Architecture Diagram

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│                 │     │                 │     │                 │
│  Client (React) │────▶│ Server (Express)│────▶│  Database (PG)  │
│                 │     │                 │     │                 │
└─────────────────┘     └─────────────────┘     └─────────────────┘
```

## Key Components

### Frontend Architecture

The frontend is built using React with a component-based architecture.

#### Core Technologies:
- **React**: UI library for building the user interface
- **TypeScript**: For type safety and improved developer experience
- **Tailwind CSS**: Utility-first CSS framework for styling
- **Shadcn/UI**: Component library built on Radix UI
- **Tanstack React Query**: For data fetching, caching, and state management
- **Wouter**: Lightweight router for page navigation

#### Structure:
- `/client/src`: Main source directory
  - `/components`: UI components organized by feature
  - `/hooks`: Custom React hooks for shared functionality
  - `/lib`: Utility functions and services
  - `/pages`: Page components representing routes

The frontend follows the Atomic Design methodology, with components organized into:
- UI components (atoms and molecules)
- Feature components (organisms)
- Page components (templates and pages)

### Backend Architecture

The backend is built on Node.js with Express, providing a RESTful API for the frontend.

#### Core Technologies:
- **Node.js**: JavaScript runtime
- **Express**: Web framework for handling HTTP requests
- **TypeScript**: For type safety
- **Drizzle ORM**: For database operations
- **Passport.js**: For authentication

#### Structure:
- `/server`: Main server directory
  - `index.ts`: Entry point for the Express server
  - `routes.ts`: API route definitions
  - `auth.ts`: Authentication logic
  - `storage.ts`: Database access layer
  - `pdf-generator.ts`: PDF generation for resumes

### Database Architecture

The application uses PostgreSQL for data persistence with Drizzle ORM for database access.

#### Core Technologies:
- **PostgreSQL**: Relational database
- **Drizzle ORM**: Type-safe ORM
- **Neon Serverless**: PostgreSQL provider (based on connection string)

#### Schema:
The database schema consists of several key tables:
- `users`: User account information
- `certificates`: User-uploaded certificates
- `education`: User education history
- `experience`: User work experience
- `skills`: User skills
- `resumes`: User-generated resumes

## Data Flow

### Authentication Flow

1. User submits login credentials via the frontend
2. Express server validates credentials using Passport.js
3. If valid, server creates a session and returns user data
4. Frontend stores authentication state in React Query cache
5. Authenticated requests include session cookie

### Certificate Management Flow

1. User uploads a certificate file through the frontend
2. File is sent to the server via a multipart form request
3. Server validates and processes the file
4. Certificate metadata and file data are stored in the database
5. Frontend refreshes certificate list via React Query

### Resume Generation Flow

1. User selects certificates and enters additional information
2. Data is sent to the server
3. Server generates a PDF resume using the PDFKit library
4. PDF is returned to the client for download
5. Resume metadata is stored in the database for future reference

## External Dependencies

### Frontend Dependencies
- **@radix-ui**: Headless UI components
- **@tanstack/react-query**: Data fetching and state management
- **react-hook-form**: Form handling
- **zod**: Schema validation
- **clsx/tailwind-merge**: Class name utilities
- **lucide-react**: Icon library

### Backend Dependencies
- **express**: Web framework
- **passport**: Authentication middleware
- **connect-pg-simple**: PostgreSQL session store
- **multer**: File upload handling
- **pdfkit**: PDF generation
- **drizzle-orm**: Database ORM
- **@neondatabase/serverless**: PostgreSQL client

## Deployment Strategy

The application is configured for deployment on Replit, as indicated by the `.replit` configuration file. The deployment strategy includes:

1. **Build Process**:
   - Frontend assets are built using Vite
   - Backend code is bundled using esbuild
   - Combined output is placed in the `/dist` directory

2. **Runtime Configuration**:
   - Environment variables for database connection, session secrets, etc.
   - Production mode enabled via NODE_ENV

3. **Database Provisioning**:
   - Database connection via DATABASE_URL environment variable
   - Schema migrations using Drizzle Kit

4. **Scaling Considerations**:
   - Session data stored in PostgreSQL for stateless application servers
   - Static assets served efficiently through the built frontend

5. **Security Measures**:
   - HTTPS in production
   - HTTP-only cookies for session management
   - Password hashing with scrypt and salt
   - Input validation throughout the application

## Development Workflow

1. **Local Development**:
   - Run `npm run dev` to start the development server
   - Vite provides hot module replacement for the frontend
   - Server restarts automatically with changes

2. **Database Management**:
   - `npm run db:push` to apply schema changes
   - `npm run db:seed` to populate test data

3. **Production Build**:
   - `npm run build` creates production assets
   - `npm run start` starts the production server

4. **Type Safety**:
   - `npm run check` validates TypeScript types
   - Shared types between frontend and backend in `/shared` directory