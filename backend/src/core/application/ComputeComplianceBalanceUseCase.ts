/**
 * Use-case for computing compliance balance
 */
import { ComplianceBalance, calculateComplianceBalance, TARGET_GHG_INTENSITY_2025 } from '../domain/ComplianceBalance';

export class ComputeComplianceBalanceUseCase {
  /**
   * Compute CB for a ship given baseline and actual GHG intensity
   * Formula: CB = (Target - Actual) × Energy in scope
   */
  execute(
    shipId: string,
    baselineGhgIntensity: number,
    actualGhgIntensity: number,
    fuelConsumption: number,
    year: number
  ): ComplianceBalance {
    const cbAmount = calculateComplianceBalance(
      baselineGhgIntensity,
      actualGhgIntensity,
      fuelConsumption,
      year
    );

    const energyInScope = fuelConsumption * 41000;

    return new ComplianceBalance(
      `cb_${shipId}_${year}`,
      shipId,
      year,
      cbAmount,
      baselineGhgIntensity,
      actualGhgIntensity,
      energyInScope,
      new Date(),
      new Date()
    );
  }
}
