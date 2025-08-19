# VideoUpscale Pro

## Overview

VideoUpscale Pro is a modern web application for AI-powered video enhancement and upscaling. The application allows users to upload videos, analyze their properties, configure enhancement settings, and process them with real-time progress tracking. Built as a full-stack TypeScript application with a React frontend and Express backend, it provides a streamlined workflow for video quality improvement.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The client-side is built using React with TypeScript, leveraging modern development patterns:

- **Component Framework**: React 18 with functional components and hooks
- **Styling**: Tailwind CSS with shadcn/ui component library for consistent design system
- **State Management**: React Query (@tanstack/react-query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation
- **UI Components**: Radix UI primitives wrapped in custom components for accessibility

### Backend Architecture
The server-side follows a REST API pattern with Express.js:

- **Runtime**: Node.js with TypeScript and ESM modules
- **Web Framework**: Express.js with middleware for JSON parsing and CORS
- **File Handling**: Multer for multipart form uploads with file validation
- **Video Processing**: FFmpeg integration via child processes for metadata extraction and enhancement
- **Request Logging**: Custom middleware for API request/response logging

### Data Storage Solutions
The application uses a hybrid storage approach:

- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Connection**: Neon serverless PostgreSQL for cloud hosting
- **Schema**: Video metadata including processing status, file paths, and enhancement settings
- **File Storage**: Local filesystem for video files with configurable upload directory
- **Session Management**: PostgreSQL sessions using connect-pg-simple

### Development Environment
- **Build System**: Vite for fast development and optimized production builds
- **Package Management**: npm with lockfile for dependency consistency
- **TypeScript Configuration**: Strict type checking with path mapping for clean imports
- **Development Tools**: Hot module replacement and error overlay for enhanced DX

### Video Processing Pipeline
The application implements a multi-stage video processing workflow:

1. **Upload Stage**: File validation, metadata extraction, and storage
2. **Analysis Stage**: Video property detection (resolution, codec, duration, frame rate)
3. **Configuration Stage**: User-defined enhancement settings (quality, target resolution)
4. **Processing Stage**: FFmpeg-based enhancement with progress tracking
5. **Completion Stage**: Result delivery with download capabilities

### API Structure
RESTful endpoints following standard HTTP conventions:

- **POST /api/videos/upload**: Video file upload with metadata extraction
- **GET /api/videos/:id**: Retrieve video information and processing status
- **POST /api/videos/:id/process**: Start enhancement processing with settings
- **GET /api/videos/:id/download**: Download enhanced video file
- **PATCH /api/videos/:id**: Update video metadata or settings

## External Dependencies

### Core Framework Dependencies
- **React Ecosystem**: React 18, React DOM, React Query for frontend state management
- **Express.js**: Web server framework with middleware support
- **TypeScript**: Type safety across frontend and backend

### Database and ORM
- **Drizzle ORM**: Type-safe database operations with PostgreSQL dialect
- **@neondatabase/serverless**: Serverless PostgreSQL connection driver
- **connect-pg-simple**: PostgreSQL session store for Express sessions

### UI and Styling
- **Tailwind CSS**: Utility-first CSS framework
- **Radix UI**: Comprehensive primitive component library
- **shadcn/ui**: Pre-built component system built on Radix
- **Lucide React**: Icon library for consistent iconography

### Video Processing
- **FFmpeg**: External binary dependency for video analysis and enhancement
- **Multer**: File upload middleware with validation support

### Development Tools
- **Vite**: Build tool and development server
- **ESBuild**: JavaScript bundler for production builds
- **tsx**: TypeScript execution for development
- **PostCSS**: CSS processing with Autoprefixer

### Form and Validation
- **React Hook Form**: Form state management and validation
- **Zod**: Schema validation library
- **@hookform/resolvers**: Integration between React Hook Form and Zod

### Utility Libraries
- **date-fns**: Date manipulation and formatting
- **clsx**: Conditional className utility
- **class-variance-authority**: Component variant management
- **react-dropzone**: Drag-and-drop file upload interface