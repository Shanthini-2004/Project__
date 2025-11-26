/**
 * Frontend Domain Models
 */

export interface Route {
  id: string;
  routeId: string;
  vesselType: string;
  fuelType: string;
  year: number;
  ghgIntensity: number;
  fuelConsumption: number;
  distance: number;
  totalEmissions: number;
  isBaseline: boolean;
}

export interface ComplianceBalance {
  shipId: string;
  year: number;
  cb: number;
  isSurplus: boolean;
  isDeficit: boolean;
  isCompliant: boolean;
}

export interface BankRecord {
  shipId: string;
  year: number;
  bankedAmount: number;
}

export interface ComparisonResult {
  routeId: string;
  baselineGhgIntensity: number;
  comparisonGhgIntensity: number;
  percentDifference: number;
  compliant: boolean;
  year: number;
}

export interface PoolMember {
  shipId: string;
  cbBefore: number;
  cbAfter: number;
  allocation: number;
}

export interface Pool {
  poolId: string;
  year: number;
  totalCB: number;
  isValid: boolean;
  members: PoolMember[];
}
