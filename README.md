# Fuel EU Maritime Compliance Platform

A full-stack implementation of the Fuel EU Maritime compliance module with hexagonal architecture, featuring route management, compliance balance calculations, banking, and pooling operations.

## 🏗️ Architecture

This project follows a **hexagonal (ports & adapters)** architecture pattern to ensure clean separation of concerns and easy testing.

### Backend Structure

```
backend/
├── src/
│   ├── core/
│   │   ├── domain/              # Domain entities & business logic
│   │   ├── application/         # Use-cases
│   │   └── ports/              # Port interfaces
│   ├── adapters/
│   │   ├── inbound/http/       # Express HTTP endpoints
│   │   └── outbound/postgres/  # Database repositories
│   ├── infrastructure/
│   │   ├── db/                 # Prisma client setup
│   │   └── server.ts           # Express server initialization
│   └── tests/                  # Unit & integration tests
├── prisma/
│   ├── schema.prisma           # Database schema
│   └── seed.ts                 # Seed script
└── package.json
```

### Frontend Structure

```
frontend/
├── src/
│   ├── core/
│   │   ├── domain/types.ts     # Domain model interfaces
│   │   └── ports/api.ts        # Outbound port interfaces
│   ├── adapters/
│   │   ├── ui/components/      # React UI components
│   │   └── infrastructure/     # API client adapter
│   └── App.tsx                 # Main app component
└── package.json
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL 12+
- npm or yarn

### Backend Setup

1. **Install dependencies**

   ```bash
   cd backend
   npm install
   ```

2. **Configure environment**

   ```bash
   cp .env.example .env
   # Edit .env with your PostgreSQL connection string
   ```

3. **Setup database**

   ```bash
   npm run prisma:migrate
   npm run prisma:seed
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```
   Server runs on `http://localhost:3000`

### Frontend Setup

1. **Install dependencies**

   ```bash
   cd frontend
   npm install
   ```

2. **Start development server**
   ```bash
   npm run dev
   ```
   App runs on `http://localhost:3001`

## 📊 Core Features

### Routes Tab

- Display all maritime routes with emissions data
- Filter by vessel type, fuel type, and year
- Set baseline route for comparisons
- Shows: Route ID, Vessel Type, Fuel Type, Year, GHG Intensity, Fuel Consumption, Distance, Total Emissions

### Compare Tab

- Compare routes against the baseline
- Calculate percentage differences
- Display target compliance status (Target: 89.3368 gCO₂e/MJ)
- Visualize intensity differences with bar chart
- Shows compliance indicators (✓ Compliant / ✗ Non-compliant)

### Banking Tab (Article 20)

- Manage compliance balance banking
- Display CB before/after banking
- Bank positive surplus CB
- Apply banked balance to deficits
- KPI indicators for tracking

### Pooling Tab (Article 21)

- Create pools of ships for collective compliance
- Validate pool viability (total CB ≥ 0)
- Prevent deficit ships from exiting worse
- Prevent surplus ships from exiting negative
- Greedy allocation algorithm for fair distribution

## 📐 Core Formulas

**Compliance Balance:**

```
CB = (Target Intensity - Actual Intensity) × Energy in Scope
Energy in Scope = Fuel Consumption × 41,000 MJ/t
```

**Percentage Difference (for comparisons):**

```
% Diff = ((Comparison / Baseline) - 1) × 100
```

**Target GHG Intensity (2025):**

```
89.3368 gCO₂e/MJ (2% below 91.16)
```

## 🧪 Testing

### Backend Tests

```bash
cd backend
npm test
```

Tests include:

- Domain logic tests (ComplianceBalance, Pooling)
- Use-case tests
- Integration tests for HTTP endpoints

### Frontend Tests

```bash
cd frontend
npm test
```

## 🗄️ Database Schema

**Routes Table**

- id (PK), routeId (unique), vesselType, fuelType, year
- ghgIntensity, fuelConsumption, distance, totalEmissions
- isBaseline, createdAt, updatedAt

**ShipCompliance Table**

- id (PK), shipId, year (unique together)
- cbGco2eq, baselineGhgIntensity, actualGhgIntensity
- energyInScope, createdAt, updatedAt

**BankEntry Table**

- id (PK), shipId, year, amountGco2eq, createdAt

**Pool & PoolMember Tables**

- Pool: id, year, createdAt
- PoolMember: id, poolId (FK), shipId, cbBefore, cbAfter, contributionAllocation

## 🔗 API Endpoints

### Routes

- `GET /routes` - Get all routes
- `POST /routes/:routeId/baseline` - Set baseline
- `GET /routes/comparison` - Get comparison data

### Compliance

- `GET /compliance/cb?shipId&year` - Get CB
- `GET /compliance/adjusted-cb?shipId&year` - Get adjusted CB

### Banking

- `GET /banking/records?shipId&year` - Get banking records
- `POST /banking/bank` - Bank surplus
- `POST /banking/apply` - Apply banked balance

### Pooling

- `POST /pools` - Create pool
- `GET /pools/:poolId` - Get pool details

## 📝 Project Structure Notes

- **Domain Layer**: Pure business logic, no framework dependencies
- **Application Layer**: Use-cases orchestrating domain logic
- **Adapter Layer**: HTTP handlers, database implementations
- **Infrastructure**: Server setup, database connections
- **Tests**: Unit tests for domain and integration tests for endpoints

## 🛠️ Technology Stack

### Backend

- **Runtime**: Node.js
- **Language**: TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Testing**: Jest
- **Validation**: Zod

### Frontend

- **Framework**: React 18
- **Language**: TypeScript
- **Build Tool**: Vite
- **Styling**: TailwindCSS
- **HTTP Client**: Axios

## 📚 Documentation

- `AGENT_WORKFLOW.md` - AI agent usage and patterns
- `REFLECTION.md` - Learning and efficiency insights

## ⚠️ Known Limitations

- Mock data is used for some API responses
- Chart visualization is simplified
- No authentication/authorization implemented
- No persistence for pooling allocations (demo only)

## 🔮 Future Enhancements

- Real-time data updates with WebSockets
- Advanced charting with Chart.js or D3.js
- User authentication and authorization
- Historical tracking and reporting
- PDF export functionality
- Email notifications

## 📞 Support

For issues or questions, please refer to the AGENT_WORKFLOW.md and REFLECTION.md files for implementation details.
