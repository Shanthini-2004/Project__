/**
 * Route Entity - Represents a maritime route with emissions data
 * Part of the Fuel EU Maritime compliance domain
 */

export interface IRoute {
  id: string;
  routeId: string;
  vesselType: string;
  fuelType: string;
  year: number;
  ghgIntensity: number; // gCO₂e/MJ
  fuelConsumption: number; // tonnes
  distance: number; // km
  totalEmissions: number; // tonnes
  isBaseline: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class Route {
  constructor(
    public id: string,
    public routeId: string,
    public vesselType: string,
    public fuelType: string,
    public year: number,
    public ghgIntensity: number,
    public fuelConsumption: number,
    public distance: number,
    public totalEmissions: number,
    public isBaseline: boolean,
    public createdAt: Date,
    public updatedAt: Date
  ) {}

  /**
   * Calculate energy in scope (MJ)
   * Energy = fuelConsumption (tonnes) × 41,000 (MJ/t)
   */
  getEnergyInScope(): number {
    return this.fuelConsumption * 41000;
  }

  /**
   * Mark this route as the baseline
   */
  setAsBaseline(): void {
    this.isBaseline = true;
    this.updatedAt = new Date();
  }
}
