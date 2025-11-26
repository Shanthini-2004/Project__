/**
 * API Client Adapter
 */
import axios, { AxiosInstance } from 'axios';
import {
  IRouteService,
  IComplianceService,
  IBankingService,
  IPoolingService
} from '../../core/ports/api';
import {
  Route,
  ComplianceBalance,
  BankRecord,
  ComparisonResult,
  Pool
} from '../../core/domain/types';

const API_BASE = 'http://localhost:3000';

export class ApiClient implements IRouteService, IComplianceService, IBankingService, IPoolingService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE,
      headers: {
        'Content-Type': 'application/json'
      }
    });
  }

  // IRouteService
  async getRoutes(): Promise<Route[]> {
    const response = await this.client.get('/routes');
    return response.data.data || [];
  }

  async setBaseline(routeId: string): Promise<void> {
    await this.client.post(`/routes/${routeId}/baseline`);
  }

  async getComparison(): Promise<{ baseline: Route; comparisons: ComparisonResult[] }> {
    const response = await this.client.get('/routes/comparison');
    return response.data.data || { baseline: {}, comparisons: [] };
  }

  // IComplianceService
  async getComplianceBalance(shipId: string, year: number): Promise<ComplianceBalance> {
    const response = await this.client.get('/compliance/cb', {
      params: { shipId, year }
    });
    return response.data.data;
  }

  async getAdjustedCB(shipId: string, year: number): Promise<ComplianceBalance> {
    const response = await this.client.get('/compliance/adjusted-cb', {
      params: { shipId, year }
    });
    return response.data.data;
  }

  // IBankingService
  async getBankingRecords(shipId: string, year: number): Promise<BankRecord> {
    const response = await this.client.get('/banking/records', {
      params: { shipId, year }
    });
    return response.data.data;
  }

  async bankSurplus(shipId: string, year: number, amount: number): Promise<BankRecord> {
    const response = await this.client.post('/banking/bank', {
      shipId,
      year,
      amount
    });
    return response.data.data;
  }

  async applyBanked(
    shipId: string,
    year: number,
    amount: number
  ): Promise<{ applied: number; remaining: number }> {
    const response = await this.client.post('/banking/apply', {
      shipId,
      year,
      amount
    });
    return response.data.data;
  }

  // IPoolingService
  async createPool(
    year: number,
    members: { shipId: string; cbBefore: number }[]
  ): Promise<Pool> {
    const response = await this.client.post('/pools', { year, members });
    return response.data.data;
  }

  async getPool(poolId: string): Promise<Pool> {
    const response = await this.client.get(`/pools/${poolId}`);
    return response.data.data;
  }
}

export const apiClient = new ApiClient();
