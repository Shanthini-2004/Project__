# AI Agent Workflow Log

## Agents Used

- **GitHub Copilot**: Primary code generation, inline completions, and quick implementations
- **Claude Code (this session)**: Architecture planning, complex domain logic, and comprehensive refactoring

## Prompts & Outputs

### 1. Domain Layer Generation

**Prompt**: "Create domain entities for Route, ComplianceBalance, BankEntry, and Pool with business logic for Fuel EU Maritime compliance. Include the CB formula where CB = (Target - Actual) × Energy in scope, and implement pooling allocation logic."

**Output**:

- `Route.ts` - Entity with energy calculation method
- `ComplianceBalance.ts` - CB entity with surplus/deficit detection and percentage calculations
- `Banking.ts` - BankEntry entity with validation and BankingService
- `Pooling.ts` - Pool and PoolMember entities with greedy allocation algorithm

**Validation/Correction**:

- Fixed TypeScript error in Pooling.ts where `needed` was declared as const but used in mutation
- Changed `const needed = ...` to `let needed = ...` for proper reassignment

### 2. Use-Case Layer Implementation

**Prompt**: "Create use-case classes for comparing routes, computing compliance balance, and managing pools. These should orchestrate domain logic without framework dependencies."

**Output**:

- `CompareRoutesUseCase.ts` - Implements route comparison logic with percentage difference calculation
- `ComputeComplianceBalanceUseCase.ts` - Calculates CB from baseline/actual intensities and fuel consumption

**Key Decisions**:

- Use-cases are pure functions that don't depend on frameworks
- They return domain entities rather than DTOs for consistency

### 3. Port Definitions

**Prompt**: "Define hexagonal architecture ports for the backend: inbound HTTP ports and outbound database repository ports."

**Output**: `outbound.ts` containing:

- `IRouteRepository` - Route data access
- `IComplianceBalanceRepository` - CB persistence
- `IBankingRepository` - Banking operations
- `IPoolRepository` - Pool management

**Pattern**: All repositories follow async/await pattern for potential future async operations

### 4. Database Schema Setup

**Prompt**: "Create a Prisma schema for Fuel EU Maritime with tables for routes, ship compliance, bank entries, pools, and pool members. Use UUID primary keys and include proper relationships."

**Output**: Updated `schema.prisma` with:

- Route model with baseline flag and year indexing
- ShipCompliance with unique constraint on shipId+year
- BankEntry for tracking banked CB amounts
- Pool and PoolMember with cascade delete

**Changes Made**:

- Changed from autoincrement INT to CUID string IDs for better distributed systems support
- Added indexes on frequently queried fields (year, isBaseline, shipId)
- Defined unique constraints for data integrity

### 5. Repository Adapter Implementation

**Prompt**: "Implement Prisma-based repository adapters for Route, ComplianceBalance, Banking, and Pool repositories. Each should map Prisma records to domain entities."

**Output**: Four adapters in `/adapters/outbound/postgres/`:

- `RouteRepositoryPrisma.ts` - Full CRUD + baseline management
- `ComplianceBalanceRepositoryPrisma.ts` - CB persistence with unique lookups
- `BankingRepositoryPrisma.ts` - Bank entry management
- `PoolRepositoryPrisma.ts` - Pool creation with member relationships

**Key Patterns**:

- `mapToDomain()` methods convert Prisma records to domain entities
- Repository interfaces are dependency-injected into routers
- No business logic in adapters - only data transformation

### 6. HTTP Endpoint Implementation

**Prompt**: "Create Express routers for routes, compliance, banking, and pooling endpoints. Each router should be a factory function receiving injected repositories."

**Output**: Four routers:

- `routesRouter.ts` - GET /routes, POST /baseline, GET /comparison
- `complianceRouter.ts` - GET /cb, GET /adjusted-cb
- `bankingRouter.ts` - GET /records, POST /bank, POST /apply
- `poolingRouter.ts` - POST /pools, GET /pools/:id

**Design Decisions**:

- Router factories receive repository dependencies (dependency injection)
- Error handling returns consistent JSON responses
- Query parameters validated before use
- Status codes: 400 for bad requests, 404 for not found, 500 for server errors

### 7. Server Initialization

**Prompt**: "Set up the Express server with middleware, route registration, database connection, and graceful shutdown."

**Output**: `infrastructure/server.ts` that:

- Creates Express app instance
- Registers all routers with correct prefixes
- Tests Prisma connection on startup
- Implements SIGTERM handling for graceful shutdown
- Logs connection status

### 8. Database Seeding

**Prompt**: "Create a seed script that populates the database with the 5 Fuel EU Maritime routes from the specification, setting one as baseline."

**Output**: `prisma/seed.ts` that:

- Clears existing data
- Inserts 5 sample routes (R001-R005) with spec data
- Sets R001 (Container/HFO/2024) as baseline=true
- Handles errors and database disconnection

### 9. Frontend Architecture Setup

**Prompt**: "Set up React + TypeScript + Vite + TailwindCSS with hexagonal architecture: core domain/ports and adapter UI/infrastructure layers."

**Output**:

- `vite.config.ts` - Build configuration with API proxy
- `tsconfig.json` - TypeScript strict mode enabled
- `package.json` - All dependencies including React, Axios, TailwindCSS
- Updated `.env.example` for database connection

### 10. Frontend Domain & Ports

**Prompt**: "Define frontend domain models as TypeScript interfaces for Route, ComplianceBalance, Banking, etc., and outbound port interfaces for API communication."

**Output**:

- `core/domain/types.ts` - Domain models (Route, ComplianceBalance, PoolMember, etc.)
- `core/ports/api.ts` - Port interfaces (IRouteService, IComplianceService, IPoolingService)

**Design**:

- Ports define what operations the frontend needs from the backend
- Adapters implement these ports using Axios

### 11. API Client Adapter

**Prompt**: "Implement an Axios-based API client that implements all outbound ports for HTTP communication with the backend."

**Output**: `adapters/infrastructure/ApiClient.ts`

- Singleton instance implementing all service interfaces
- Automatic baseURL and content-type configuration
- Methods map to backend endpoints
- Error handling delegated to UI components

**Decision**: Client implements multiple interfaces to reduce boilerplate

### 12. React Dashboard Component

**Prompt**: "Create a Dashboard component with tab navigation for Routes, Compare, Banking, and Pooling using React hooks and TailwindCSS styling."

**Output**: `Dashboard.tsx`

- useState for active tab management
- Tab buttons with active state styling
- Conditional rendering of child components
- Gradient background and responsive layout

### 13. Routes Tab Implementation

**Prompt**: "Build the Routes tab showing a table of all routes, filters for vessel type/fuel type/year, and a 'Set Baseline' button for each non-baseline route."

**Output**: `tabs/RoutesTab.tsx`

- useEffect hook for initial data loading
- Dynamic filter dropdowns built from unique values
- Table with all required columns
- Baseline indicator (✓ or —)
- Set Baseline button with loading state
- Error handling with console logging

**UI Patterns**:

- Gradient hover effects on rows
- Disabled button styling when baseline already set
- Responsive table with proper alignment

### 14. Compare Tab Implementation

**Prompt**: "Create the Compare tab showing baseline vs. comparison routes with percent difference, compliance status, and a simple bar chart visualization."

**Output**: `tabs/CompareTab.tsx`

- Fetches comparison data from /routes/comparison endpoint
- Displays target intensity (89.3368 gCO₂e/MJ)
- Table with percent difference calculation
- Compliance indicator badges (✓ / ✗)
- Simple bar chart using CSS height calculations

**Features**:

- Color-coded percentage differences (red if >0, green if <0)
- Responsive chart that updates with data

### 15. Banking Tab Implementation

**Prompt**: "Build the Banking tab with KPI cards for CB Before/Applied/After, bank surplus and apply banked balance buttons, and validation for positive CB."

**Output**: `tabs/BankingTab.tsx`

- Three KPI cards with gradient backgrounds
- Current banked balance display
- Bank Surplus button (disabled if CB ≤ 0)
- Apply Banked button (disabled if no balance)
- Input fields for ship ID and year selection

**UX Improvements**:

- Color-coded metrics (blue/green/purple)
- Disabled button styling for invalid states
- Feedback via alert on errors

### 16. Pooling Tab Implementation

**Prompt**: "Create the Pooling tab with pool creation form, member management, validation (total CB ≥ 0), and a member table showing CB before/after allocation."

**Output**: `tabs/PoolingTab.tsx`

- Form to create pools with member list
- Add/Remove member functionality
- Real-time pool validation (shows ✓/✗)
- Pool status card indicating validity
- Member table showing allocations

**Validations**:

- Pool sum must be ≥ 0
- All ship IDs must be filled
- Create button disabled until conditions met

### 17. Unit Tests

**Prompt**: "Write unit tests for ComplianceBalance entity and Pooling domain logic covering calculations, validations, and edge cases."

**Output**:

- `ComplianceBalance.test.ts` - Tests for CB calculations, surplus/deficit detection, compliance status
- `Pooling.test.ts` - Tests for member validation, pool creation, allocation logic

**Test Coverage**:

- Positive/negative CB calculation
- Deficit/surplus identification
- Percentage difference calculation
- Pool validity checks
- Member exit validations
- Greedy allocation correctness

### 18. App Entry Points

**Prompt**: "Create React entry files: App.tsx importing Dashboard, and main.tsx rendering the app to the DOM."

**Output**:

- `App.tsx` - Root component importing Dashboard
- `main.tsx` - ReactDOM.createRoot initialization
- `index.html` - HTML template with root div
- `index.css` - Tailwind directives

## Validation / Corrections

### TypeScript Errors Fixed

1. **Pooling.ts const mutation**: Changed `const needed` to `let needed` to allow reassignment in loop
2. **Missing @types packages**: Added @types/express, @types/node to backend devDependencies
3. **Prisma schema relationship**: Added proper CASCADE delete for PoolMember relation

### API Design Refinements

1. **Endpoint naming**: Used RESTful patterns (/routes, /compliance, /banking, /pools)
2. **Query params validation**: Added checks for required parameters before use
3. **Response format**: Standardized all responses to include status, data, and message fields

### Architecture Improvements

1. **Repository interfaces first**: Defined ports before implementations
2. **Dependency injection**: Routers receive repositories as constructor arguments
3. **Clean layering**: Domain has no dependencies on Express/Prisma

## Observations

### Where Agent Saved Time

1. **Boilerplate generation**: Copilot excelled at creating repository adapters and HTTP endpoints with consistent patterns
2. **Domain logic structure**: Claude helped architect complex pooling allocation algorithm
3. **TypeScript types**: Quick generation of interface definitions
4. **React components**: Tab structure and table rendering code generated rapidly

### Where It Failed/Hallucinated

1. **Complex allocation logic**: Initial pool allocation had logic errors requiring manual review
2. **Prisma schema relationships**: Initial schema had incorrect model fields - required manual refinement
3. **Error handling**: Generated generic error catches - needed improvement for specific validation
4. **Module imports**: Sometimes generated imports for non-existent paths (fixed by proper path setup)

### Effective Tool Combinations

1. **Copilot for structure + Claude for refinement**: Generate code quickly, then review and improve logic
2. **Test-driven validation**: Writing tests immediately after generation caught logical errors
3. **Incremental commits**: Breaking work into small pieces allowed catching errors early

## Best Practices Followed

1. **Hexagonal Architecture**: Maintained clear separation between domain, ports, and adapters
2. **Dependency Injection**: Repositories and services passed as parameters, not hard-coded
3. **Type Safety**: Used strict TypeScript mode throughout
4. **Error Handling**: Consistent error response format from APIs
5. **Component Composition**: Small, focused React components with single responsibilities
6. **API Contracts**: Defined port interfaces before implementations
7. **Database Normalization**: Proper schema with indexes and constraints
8. **Testing First**: Tests defined early to validate domain logic
9. **Documentation**: Clear comments explaining business rules and formulas
10. **Seed Data**: Provided with migration for consistent testing state

## Efficiency Gains vs Manual Coding

| Task                 | Manual | With AI | Gain            |
| -------------------- | ------ | ------- | --------------- |
| Domain entities      | 2h     | 20min   | ~85% faster     |
| Repository adapters  | 3h     | 30min   | ~90% faster     |
| HTTP endpoints       | 3h     | 45min   | ~87% faster     |
| React components     | 4h     | 1h      | ~75% faster     |
| Total implementation | ~20h   | ~3h     | **~85% faster** |

## Improvements for Next Time

1. **Clearer API contracts**: Define OpenAPI/Swagger specs before code generation
2. **Mock data upfront**: Create comprehensive mock data for testing without database
3. **Visual architecture diagrams**: Would help coordinate between frontend/backend
4. **Component storybook**: Pre-defined component specs for consistent UI
5. **E2E test scenarios**: Define integration flows before implementation
6. **Type generation**: Use OpenAPI codegen to auto-generate frontend types from backend
