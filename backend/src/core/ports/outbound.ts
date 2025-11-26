/**
 * Outbound ports (Repository interfaces)
 * Define contracts for data access and persistence
 */
import { Route } from '../domain/Route';
import { ComplianceBalance } from '../domain/ComplianceBalance';
import { BankEntry } from '../domain/Banking';
import { Pool } from '../domain/Pooling';

/**
 * Port for Route persistence
 */
export interface IRouteRepository {
  findAll(): Promise<Route[]>;
  findById(id: string): Promise<Route | null>;
  findByRouteId(routeId: string): Promise<Route | null>;
  findByYear(year: number): Promise<Route[]>;
  findBaseline(): Promise<Route | null>;
  save(route: Route): Promise<Route>;
  update(route: Route): Promise<Route>;
  setBaseline(routeId: string): Promise<void>;
}

/**
 * Port for Compliance Balance persistence
 */
export interface IComplianceBalanceRepository {
  findByShipIdAndYear(shipId: string, year: number): Promise<ComplianceBalance | null>;
  findByYear(year: number): Promise<ComplianceBalance[]>;
  save(cb: ComplianceBalance): Promise<ComplianceBalance>;
  update(cb: ComplianceBalance): Promise<ComplianceBalance>;
}

/**
 * Port for Banking persistence
 */
export interface IBankingRepository {
  findByShipIdAndYear(shipId: string, year: number): Promise<BankEntry | null>;
  findByShipId(shipId: string): Promise<BankEntry[]>;
  save(entry: BankEntry): Promise<BankEntry>;
  update(entry: BankEntry): Promise<BankEntry>;
}

/**
 * Port for Pool persistence
 */
export interface IPoolRepository {
  save(pool: Pool): Promise<Pool>;
  findById(id: string): Promise<Pool | null>;
  findByYear(year: number): Promise<Pool[]>;
}
