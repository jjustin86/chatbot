# ChatBot Builder

## Overview

ChatBot Builder is a full-stack web application for creating and managing intelligent chatbots. The system provides a comprehensive dashboard for configuring chatbot rules, managing conversations, and analyzing performance metrics. Built with a modern React frontend and Express.js backend, it supports multilingual chatbots (English, Malay, Chinese) with customizable appearance and behavior. The platform includes an embeddable widget system that can be integrated into any website, along with real-time analytics and conversation management capabilities.

**NEW: Live Agent Feature** - The system now includes a live agent interface where human agents can answer questions that are not covered by existing rules. When an agent provides a response, the system can automatically convert that response into a new chatbot rule, enabling continuous learning and improvement of the chatbot's knowledge base.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern component patterns
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Styling**: Tailwind CSS with shadcn/ui component library for consistent design system
- **Build Tool**: Vite for fast development and optimized production builds

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ESM modules for modern JavaScript features
- **API Design**: RESTful API with structured route handlers for chatbot rules, configurations, conversations, and analytics
- **Data Validation**: Zod schemas for runtime type checking and data validation
- **Storage Pattern**: Abstract storage interface (IStorage) with in-memory implementation, designed for easy database integration

### Database Design
- **ORM**: Drizzle ORM configured for PostgreSQL with type-safe database operations
- **Schema**: Well-defined tables for users, chatbot rules, configurations, conversations, and live agent sessions
- **Migration**: Drizzle Kit for database schema management and migrations
- **Connection**: Neon Database serverless PostgreSQL for cloud hosting
- **Live Agent Tables**: New tables for managing live agent sessions and messages with automatic rule creation capabilities

### Widget System
- **Embeddable Widget**: Standalone JavaScript widget (`public/widget.js`) for easy website integration
- **Configuration**: Dynamic styling and behavior based on chatbot configuration
- **Multi-language**: Automatic language detection with manual override options
- **Customization**: Configurable colors, positioning, and messaging

### Development Workflow
- **Development Server**: Vite dev server with HMR for frontend, tsx for backend hot reloading
- **Production Build**: Optimized Vite build with esbuild bundling for server code
- **Code Quality**: TypeScript strict mode with comprehensive type checking
- **Development Tools**: Replit-specific plugins for enhanced development experience

## External Dependencies

### Core Framework Dependencies
- **@tanstack/react-query**: Server state management and caching
- **wouter**: Lightweight React routing library
- **express**: Node.js web framework for API server
- **drizzle-orm**: Type-safe ORM for database operations
- **zod**: Schema validation and type inference

### UI Component System
- **@radix-ui/***: Comprehensive set of accessible UI primitives for modals, dropdowns, forms, and other interactive components
- **tailwindcss**: Utility-first CSS framework for styling
- **class-variance-authority**: Component variant management
- **lucide-react**: Icon library for consistent iconography

### Database and Storage
- **@neondatabase/serverless**: Serverless PostgreSQL database driver
- **drizzle-kit**: Database migration and schema management tools
- **connect-pg-simple**: PostgreSQL session store for Express

### Charts and Visualization
- **recharts**: React chart library for analytics dashboard
- **embla-carousel-react**: Carousel component for UI elements

### Development and Build Tools
- **vite**: Frontend build tool and development server
- **tsx**: TypeScript execution for Node.js
- **esbuild**: JavaScript bundler for server code
- **@replit/vite-plugin-***: Replit-specific development enhancements

### Form Management
- **react-hook-form**: Performant form library with validation
- **@hookform/resolvers**: Validation resolvers for form schemas

### Utility Libraries
- **date-fns**: Date manipulation and formatting
- **clsx** & **tailwind-merge**: Conditional CSS class management
- **nanoid**: Unique ID generation for sessions and entities