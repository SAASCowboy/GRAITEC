# GRAITEC Usage Optimizer

## Overview

A web application for analyzing Autodesk subscription usage data and identifying cost optimization opportunities. Users upload Excel files containing subscription and usage data, and the application provides insights on flex licensing candidates, service recommendations, and generates optimization reports.

The application is built with a React frontend and Express backend, using a client-server architecture with shared TypeScript types.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight router)
- **State Management**: TanStack Query for server state, React useState for local state
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS v4 with CSS variables for theming
- **Charts**: Recharts for data visualization
- **Animations**: Framer Motion
- **File Handling**: react-dropzone for file uploads, xlsx library for Excel parsing

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Server**: Node.js HTTP server
- **Build Tool**: esbuild for production bundling
- **Development**: Vite dev server with HMR proxy

### Data Flow
1. User uploads Excel file via drag-and-drop interface
2. File is parsed client-side using xlsx library
3. Analysis results displayed in dashboard with charts and tables
4. Users can select optimization recommendations
5. Final report can be generated and exported

### Key Design Patterns
- **Shared Schema**: TypeScript types defined in `shared/schema.ts` used by both client and server
- **Component-Based UI**: Modular React components in `client/src/components/`
- **Utility-First CSS**: Tailwind with custom theme variables for GRAITEC branding
- **Client-Side Processing**: Excel parsing and analysis happens in browser for privacy

### Model Management Bundle (MMB) Handling
- MMB is a variable-priced Autodesk bundle containing: Docs, Design Collaboration, Model Coordination/Navisworks, Assemble, Docs/ACC, Tandem, ReCap Pro
- MMB subscription IDs are detected from the Subscriptions tab during parsing
- Users assigned to MMB subscriptions are tracked via their subscription IDs in the Users tab
- The offering_name for each user's product usage is tracked from the Usage tab
- During Flex candidate analysis, products where ALL usage comes from MMB-sourced offerings are excluded
- If a user has both MMB and a desktop subscription (AEC Collection, AutoCAD), their desktop product usage still counts for Flex analysis
- This prevents false Flex candidates from appearing due to cloud-only MMB product access (e.g., Navisworks Manage from MMB showing as a standalone Flex candidate)

### File Structure
- `client/` - React frontend application
- `server/` - Express backend API
- `shared/` - Shared TypeScript schemas and types
- `migrations/` - Database migration files (Drizzle)

## External Dependencies

### Database
- **ORM**: Drizzle ORM configured for PostgreSQL
- **Schema**: User table with UUID primary keys defined in `shared/schema.ts`
- **Storage**: Currently uses in-memory storage (`MemStorage` class) with interface for database integration

### Third-Party Libraries
- **Excel Processing**: xlsx library for reading spreadsheet files
- **Validation**: Zod with drizzle-zod for schema validation
- **UI Primitives**: Radix UI component library
- **Icons**: Lucide React icon set

### Build & Development
- **Bundler**: Vite for frontend, esbuild for backend production builds
- **Type Checking**: TypeScript with strict mode
- **CSS Processing**: PostCSS with Tailwind and Autoprefixer

### Environment Variables
- `DATABASE_URL` - PostgreSQL connection string (required for database features)

## Pricing Data

### Sources (October 2025)
- **Subscriptions**: autodesk.com/products, PriceTimeline.com (verified Oct 2025), authorized resellers
- **Flex Tokens**: Official Autodesk Flex Rate Sheet (damassets.autodesk.net)
- **Token Price**: $3 USD per token (global SRP)

### Key Pricing (Annual USD - October 2025)
- AutoCAD: $2,095 | AutoCAD LT: $530
- Revit: $3,005 | Civil 3D: $2,780
- Inventor Professional: $2,585 | 3ds Max: $2,010 | Maya: $2,010
- AEC Collection: $3,675 | PDMC Collection: $3,375
- Fusion 360: $680 | Navisworks Manage: $2,835
- Vault Professional: $870 | Autodesk Docs: $540
- BIM Collaborate Pro: $925 | Autodesk Build: $1,680
- InfraWorks: $2,155 | Takeoff: $1,250
- PowerMill Standard: $7,760 | Fusion Manage Extension: $495

### Flex Token Rates (tokens/day)
- AutoCAD/Toolsets: 7 | Revit: 10 | Civil 3D: 4
- Inventor: 8 | 3ds Max/Maya: 6 | Fusion 360: 2
- InfraWorks: 16 | Navisworks: 9 | PowerMill: 47

### ASA Premium Support Tiered Pricing
- 1-10 users: $149/seat
- 11-20 users: $1,490 flat
- 21-30 users: $1,788 flat (+$298 per 10-seat tier)
- Example: 43 users = $2,384

### Enterprise License Handling
- "Build Unlimited" subscriptions with 9999 quantity are treated as 1 seat
- This affects total assets count and ASA pricing calculations

### Product Categorization
- **3D Products**: Revit, Civil 3D, Inventor, Maya, 3ds Max, AutoCAD Architecture/MEP/Electrical/Map 3D, Plant 3D, InfraWorks, Navisworks, etc.
- **2D Products**: AutoCAD LT, DWG TrueView, SketchBook, basic AutoCAD
- **Cloud Products**: Autodesk Docs, BIM 360, ACC, Cloud Models for Revit, Desktop Connector, Drive