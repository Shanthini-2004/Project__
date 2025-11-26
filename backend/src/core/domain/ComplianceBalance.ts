/**
 * Compliance Balance (CB) Entity
 * Implements Fuel EU Maritime Article 19 compliance calculations
 * Formula: CB = (Target - Actual) × Energy in scope
 */

export const TARGET_GHG_INTENSITY_2025 = 89.3368; // gCO₂e/MJ
export const ENERGY_CONVERSION_FACTOR = 41000; // MJ per tonne

export interface IComplianceBalance {
  id: string;
  shipId: string;
  year: number;
  cbGco2eq: number; // Compliance Balance in gCO₂eq
  baselineGhgIntensity: number;
  actualGhgIntensity: number;
  energyInScope: number;
  createdAt: Date;
  updatedAt: Date;
}

export class ComplianceBalance {
  constructor(
    public id: string,
    public shipId: string,
    public year: number,
    public cbGco2eq: number,
    public baselineGhgIntensity: number,
    public actualGhgIntensity: number,
    public energyInScope: number,
    public createdAt: Date,
    public updatedAt: Date
  ) {}

  /**
   * Determine if the compliance balance is positive (surplus)
   */
  isSurplus(): boolean {
    return this.cbGco2eq > 0;
  }

  /**
   * Determine if the compliance balance is negative (deficit)
   */
  isDeficit(): boolean {
    return this.cbGco2eq < 0;
  }

  /**
   * Get the absolute value of CB
   */
  getAbsoluteValue(): number {
    return Math.abs(this.cbGco2eq);
  }

  /**
   * Calculate the percentage difference from baseline
   * Formula: ((actual / baseline) - 1) × 100
   */
  getPercentageDifference(): number {
    if (this.baselineGhgIntensity === 0) return 0;
    return ((this.actualGhgIntensity / this.baselineGhgIntensity) - 1) * 100;
  }

  /**
   * Determine if compliant (CB >= 0)
   */
  isCompliant(): boolean {
    return this.cbGco2eq >= 0;
  }
}

/**
 * Calculate Compliance Balance given baseline, actual intensity, and fuel consumption
 */
export function calculateComplianceBalance(
  baselineGhgIntensity: number,
  actualGhgIntensity: number,
  fuelConsumption: number,
  year: number
): number {
  const targetIntensity = TARGET_GHG_INTENSITY_2025;
  const energyInScope = fuelConsumption * ENERGY_CONVERSION_FACTOR;
  const cb = (targetIntensity - actualGhgIntensity) * energyInScope;
  return cb;
}
