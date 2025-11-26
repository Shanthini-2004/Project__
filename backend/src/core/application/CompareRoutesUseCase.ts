/**
 * Use-case for route comparison logic
 */
import { Route } from '../domain/Route';

export interface ComparisonResult {
  routeId: string;
  baselineGhgIntensity: number;
  comparisonGhgIntensity: number;
  percentDifference: number;
  compliant: boolean;
  year: number;
}

export class CompareRoutesUseCase {
  private readonly TARGET_GHG_INTENSITY = 89.3368; // gCO₂e/MJ

  /**
   * Compare routes against baseline
   * Formula: percentDiff = ((comparison / baseline) - 1) × 100
   */
  execute(baselineRoute: Route, comparisonRoutes: Route[]): ComparisonResult[] {
    if (!baselineRoute.isBaseline) {
      throw new Error('Route must be marked as baseline');
    }

    return comparisonRoutes.map((route) => {
      const percentDiff = ((route.ghgIntensity / baselineRoute.ghgIntensity) - 1) * 100;
      const compliant = route.ghgIntensity <= this.TARGET_GHG_INTENSITY;

      return {
        routeId: route.routeId,
        baselineGhgIntensity: baselineRoute.ghgIntensity,
        comparisonGhgIntensity: route.ghgIntensity,
        percentDifference: percentDiff,
        compliant,
        year: route.year
      };
    });
  }
}
