/**
 * Frontend Outbound Ports (API interfaces)
 */
import {
  Route,
  ComplianceBalance,
  BankRecord,
  ComparisonResult,
  Pool
} from '../domain/types';

export interface IRouteService {
  getRoutes(): Promise<Route[]>;
  setBaseline(routeId: string): Promise<void>;
  getComparison(): Promise<{ baseline: Route; comparisons: ComparisonResult[] }>;
}

export interface IComplianceService {
  getComplianceBalance(shipId: string, year: number): Promise<ComplianceBalance>;
  getAdjustedCB(shipId: string, year: number): Promise<ComplianceBalance>;
}

export interface IBankingService {
  getBankingRecords(shipId: string, year: number): Promise<BankRecord>;
  bankSurplus(shipId: string, year: number, amount: number): Promise<BankRecord>;
  applyBanked(shipId: string, year: number, amount: number): Promise<{
    applied: number;
    remaining: number;
  }>;
}

export interface IPoolingService {
  createPool(year: number, members: { shipId: string; cbBefore: number }[]): Promise<Pool>;
  getPool(poolId: string): Promise<Pool>;
}
