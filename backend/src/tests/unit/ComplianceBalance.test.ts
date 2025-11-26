/**
 * Unit tests for ComplianceBalance domain entity
 */
import {
  ComplianceBalance,
  calculateComplianceBalance,
  TARGET_GHG_INTENSITY_2025
} from '../../core/domain/ComplianceBalance';

describe('ComplianceBalance', () => {
  describe('calculateComplianceBalance', () => {
    it('should calculate positive CB for better-than-target intensity', () => {
      const baseline = 91.0;
      const actual = 88.0; // Better than target
      const fuelConsumption = 5000;
      const year = 2025;

      const cb = calculateComplianceBalance(baseline, actual, fuelConsumption, year);

      expect(cb).toBeGreaterThan(0);
    });

    it('should calculate negative CB for worse-than-target intensity', () => {
      const baseline = 91.0;
      const actual = 95.0; // Worse than target
      const fuelConsumption = 5000;
      const year = 2025;

      const cb = calculateComplianceBalance(baseline, actual, fuelConsumption, year);

      expect(cb).toBeLessThan(0);
    });
  });

  describe('ComplianceBalance entity', () => {
    const cb = new ComplianceBalance(
      'cb_ship1_2025',
      'ship1',
      2025,
      50000,
      91.0,
      88.0,
      205000000,
      new Date(),
      new Date()
    );

    it('should identify surplus', () => {
      expect(cb.isSurplus()).toBe(true);
      expect(cb.isDeficit()).toBe(false);
    });

    it('should be compliant when CB >= 0', () => {
      expect(cb.isCompliant()).toBe(true);
    });

    it('should calculate percentage difference', () => {
      const percentDiff = cb.getPercentageDifference();
      const expected = ((88.0 / 91.0) - 1) * 100;
      expect(percentDiff).toBeCloseTo(expected, 2);
    });
  });

  describe('Deficit CB', () => {
    const deficitCb = new ComplianceBalance(
      'cb_ship2_2025',
      'ship2',
      2025,
      -50000,
      91.0,
      95.0,
      205000000,
      new Date(),
      new Date()
    );

    it('should identify deficit', () => {
      expect(deficitCb.isDeficit()).toBe(true);
      expect(deficitCb.isSurplus()).toBe(false);
    });

    it('should not be compliant', () => {
      expect(deficitCb.isCompliant()).toBe(false);
    });
  });
});
