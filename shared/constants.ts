/**
 * Shared Constants for Fuel EU Maritime Compliance
 * These constants are used across backend calculations and frontend displays
 */

export const COMPLIANCE_CONSTANTS = {
  // Target GHG Intensity (2% below 91.16 gCO₂e/MJ)
  TARGET_GHG_INTENSITY_2025: 89.3368,

  // Energy conversion factor (MJ per tonne of fuel)
  ENERGY_CONVERSION_FACTOR: 41000,

  // Baseline year
  BASELINE_YEAR: 2024,

  // Compliance year
  COMPLIANCE_YEAR: 2025,

  // Fuel types
  FUEL_TYPES: ['HFO', 'LNG', 'MGO', 'Biofuel'],

  // Vessel types
  VESSEL_TYPES: ['Container', 'BulkCarrier', 'Tanker', 'RoRo', 'Passenger', 'General Cargo'],
};

/**
 * Compliance Balance Formulas
 */
export const FORMULAS = {
  /**
   * Calculate Compliance Balance
   * CB = (Target Intensity - Actual Intensity) × Energy in Scope
   * 
   * @param targetIntensity - Target GHG intensity (gCO₂e/MJ)
   * @param actualIntensity - Actual GHG intensity (gCO₂e/MJ)
   * @param fuelConsumption - Fuel consumption in tonnes
   * @returns Compliance Balance in gCO₂eq
   */
  calculateCB: (
    targetIntensity: number,
    actualIntensity: number,
    fuelConsumption: number
  ): number => {
    const energyInScope = fuelConsumption * COMPLIANCE_CONSTANTS.ENERGY_CONVERSION_FACTOR;
    return (targetIntensity - actualIntensity) * energyInScope;
  },

  /**
   * Calculate percentage difference
   * % Diff = ((Comparison / Baseline) - 1) × 100
   */
  calculatePercentDifference: (comparison: number, baseline: number): number => {
    if (baseline === 0) return 0;
    return ((comparison / baseline) - 1) * 100;
  },

  /**
   * Calculate energy in scope
   * Energy = Fuel Consumption × Conversion Factor
   */
  calculateEnergyInScope: (fuelConsumption: number): number => {
    return fuelConsumption * COMPLIANCE_CONSTANTS.ENERGY_CONVERSION_FACTOR;
  },
};

/**
 * API Response Status Codes
 */
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  NOT_FOUND: 404,
  CONFLICT: 409,
  SERVER_ERROR: 500,
};

/**
 * API Response Format
 */
export interface ApiResponse<T> {
  status: 'success' | 'error';
  data?: T;
  message?: string;
}
