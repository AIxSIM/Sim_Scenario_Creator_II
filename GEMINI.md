# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Nuxt.js 3 application built with Vue 3 that serves as a web-based scenario creation tool for traffic simulation. The application uses:

- Nuxt 3 with Vue 3
- PrimeVue UI components with custom Aura theme
- Tailwind CSS for styling
- MongoDB for user authentication and some data storage
- MySQL for main traffic data storage
- maptalks for map visualization
- Various geographic data processing libraries

## Key Features

- GUI-based connection creation and editing
- GUI-based signal creation and editing  
- Simulator input file generation (nodes.xml, edges.xml, connections.xml)
- Project-based data management
- Map visualization with administrative boundaries

## Development Setup

### Prerequisites

- Node.js (v18+ recommended)
- npm or pnpm
- MongoDB instance running locally
- MySQL instance running locally (configured in .env)

### Installation

```bash
npm install
```

### Running Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

### Production Build

```bash
npm run build
npm run preview
```

## Architecture Overview

### Frontend Structure

- `pages/` - Nuxt pages for routing
- `components/` - Vue components used throughout the application
- `assets/` - Static assets including CSS and fonts
- `presets/` - PrimeVue theme configurations (Aura theme)
- `app.vue` - Main application wrapper

### Backend Structure

- `server/` - Nuxt server routes and API endpoints
- `server/api/` - REST API endpoints organized by resource
- `server/plugins/` - Nuxt plugins for database connections
- `server/services/` - Business logic services
- `server/repositories/` - Data access layer
- `server/models/` - Mongoose models for MongoDB

### Data Storage

- Local file storage: For uploaded files (configured via MOUNT environment variable)

## Key Technical Details

### Authentication

- Uses JWT tokens for authentication
- Authentication middleware in `server/middleware/auth.ts`
- User management via `server/api/user/` endpoints

### Map Visualization

- Uses maptalks library for map rendering
- Map data is stored in GeoJSON format
- Administrative boundaries (sigungu) and dong data are available

### API Endpoints

- RESTful API endpoints organized by resource type
- Authentication required for most endpoints
- File upload capabilities for map and scenario data

## Important Configuration

The application uses environment variables defined in `.env`:

## Testing and Debugging

- Development server runs on port 3000
- Use browser developer tools for frontend debugging
- Check server logs for backend issues
- API endpoints can be tested with tools like Postman or curl

## Common Development Tasks

### Adding New Pages

1. Create a new file in `pages/` directory with `.vue` extension
2. Nuxt automatically registers the route based on the file path

### Adding New Components

1. Create a new component in `components/` directory
2. Import and register the component in pages or other components as needed

### Adding API Endpoints

1. Create a new file in `server/api/` following the naming convention
2. Nuxt automatically registers the endpoint based on the file path

### Working with Data

- Use `server/plugins/` for database connections
- Access data through services in `server/services/`
- Use repositories in `server/repositories/` for data access logic
