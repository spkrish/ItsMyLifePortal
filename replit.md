# Its My Life - Personal Life Management Portal

## Overview

Its My Life is a comprehensive personal life management portal built as a full-stack web application. The platform enables users to track goals, manage memories through media uploads, monitor personal growth, and maintain an activity feed of their life events. The application serves as a centralized dashboard for personal productivity and life organization.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for development tooling
- **UI Library**: Radix UI primitives with custom Shadcn/ui components for consistent design
- **Styling**: Tailwind CSS with CSS variables for theming and responsive design
- **State Management**: TanStack Query (React Query) for server state management and API caching
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation schemas

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **API Design**: RESTful API with JSON responses
- **Database Layer**: Drizzle ORM for type-safe database operations
- **Schema Management**: Shared TypeScript schema definitions between client and server
- **File Structure**: Monorepo structure with shared types and utilities

### Data Storage Solutions
- **Primary Database**: PostgreSQL with custom "ItsMyLife" schema
- **Database Provider**: Configurable (Supabase/Neon via connection string)
- **ORM**: Drizzle with PostgreSQL dialect for migrations and queries
- **Schema Design**: Relational model with users, media uploads, life goals, and activity tracking

### Authentication and Authorization
- **Session Management**: Connect-pg-simple for PostgreSQL-backed sessions
- **CORS Configuration**: Enabled for cross-origin requests with credentials support
- **Security**: Express middleware for request logging and error handling

### External Service Integrations
- **Media Storage**: Cloudinary for image/video upload and management
- **File Processing**: Base64 encoding for client-to-server media transfer
- **CDN**: Cloudinary's built-in CDN for optimized media delivery

### Development and Build Tools
- **Build System**: Vite for frontend bundling, esbuild for backend compilation
- **TypeScript**: Strict mode with path mapping for clean imports
- **Hot Reload**: Vite HMR integration with Express server
- **Error Handling**: Runtime error overlay for development debugging

### Database Schema Design
Core entities include:
- **Users**: Authentication and profile management
- **Media Uploads**: Cloudinary integration with metadata tracking
- **Life Goals**: Progress tracking with target/current value systems
- **Activities**: Event logging for user actions and milestones

The architecture emphasizes type safety throughout the stack, with shared schema definitions ensuring consistency between frontend and backend data handling.

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: PostgreSQL serverless driver for database connectivity
- **drizzle-orm**: Type-safe ORM for database operations and migrations
- **cloudinary**: Media upload and management service integration
- **@tanstack/react-query**: Server state management and API caching

### UI and Styling
- **@radix-ui/***: Comprehensive set of accessible UI primitives
- **tailwindcss**: Utility-first CSS framework for styling
- **class-variance-authority**: Component variant management
- **lucide-react**: Icon library for consistent iconography

### Development Tools
- **vite**: Frontend build tool and development server
- **tsx**: TypeScript execution for Node.js development
- **@replit/vite-plugin-runtime-error-modal**: Development error handling
- **wouter**: Lightweight routing library for React

### Backend Infrastructure
- **express**: Web application framework for Node.js
- **cors**: Cross-origin resource sharing middleware
- **connect-pg-simple**: PostgreSQL session store for Express
- **postgres**: PostgreSQL client library

### Environment Configuration
Required environment variables:
- `DATABASE_URL` or `SUPABASE_DB_URL`: PostgreSQL connection string
- `CLOUDINARY_CLOUD_NAME`: Cloudinary account identifier
- `CLOUDINARY_API_KEY`: Cloudinary API access key
- `CLOUDINARY_API_SECRET`: Cloudinary API secret for secure operations