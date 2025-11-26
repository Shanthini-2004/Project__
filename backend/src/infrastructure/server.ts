/**
 * Express server setup and initialization
 */
import express from 'express';
import prisma from './db/prismaClient';
import { createRoutesRouter } from '../adapters/inbound/http/routesRouter';
import { createComplianceRouter } from '../adapters/inbound/http/complianceRouter';
import { createBankingRouter } from '../adapters/inbound/http/bankingRouter';
import { createPoolingRouter } from '../adapters/inbound/http/poolingRouter';
import { RouteRepositoryPrisma } from '../adapters/outbound/postgres/RouteRepositoryPrisma';
import { ComplianceBalanceRepositoryPrisma } from '../adapters/outbound/postgres/ComplianceBalanceRepositoryPrisma';
import { BankingRepositoryPrisma } from '../adapters/outbound/postgres/BankingRepositoryPrisma';
import { PoolRepositoryPrisma } from '../adapters/outbound/postgres/PoolRepositoryPrisma';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());

// Initialize repositories
const routeRepo = new RouteRepositoryPrisma();
const cbRepo = new ComplianceBalanceRepositoryPrisma();
const bankRepo = new BankingRepositoryPrisma();
const poolRepo = new PoolRepositoryPrisma();

// Register routers
app.use('/routes', createRoutesRouter(routeRepo));
app.use('/compliance', createComplianceRouter(cbRepo, routeRepo));
app.use('/banking', createBankingRouter(bankRepo, cbRepo));
app.use('/pools', createPoolingRouter(poolRepo, cbRepo));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Start server
async function startServer() {
  try {
    // Test database connection
    await prisma.$connect();
    console.log('✓ Database connected');

    app.listen(PORT, () => {
      console.log(`✓ Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM signal received: closing HTTP server');
  await prisma.$disconnect();
  process.exit(0);
});

startServer();
