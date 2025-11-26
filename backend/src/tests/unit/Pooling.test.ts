/**
 * Unit tests for Pooling domain logic
 */
import { Pool, PoolMember, PoolingService } from '../../core/domain/Pooling';

describe('Pooling', () => {
  describe('PoolMember', () => {
    it('should identify deficit member', () => {
      const member = new PoolMember('ship1', -50000, -50000);
      expect(member.isDeficit()).toBe(true);
      expect(member.isSurplus()).toBe(false);
    });

    it('should identify surplus member', () => {
      const member = new PoolMember('ship2', 50000, 50000);
      expect(member.isSurplus()).toBe(true);
      expect(member.isDeficit()).toBe(false);
    });

    it('should validate deficit exit', () => {
      const member = new PoolMember('ship1', -50000, -30000); // Improved
      expect(member.validateDeficitExit()).toBe(true);
    });

    it('should fail validation when deficit worsens', () => {
      const member = new PoolMember('ship1', -50000, -60000); // Worsened
      expect(member.validateDeficitExit()).toBe(false);
    });

    it('should validate surplus exit stays positive', () => {
      const member = new PoolMember('ship2', 50000, 30000); // Reduced but still positive
      expect(member.validateSurplusExit()).toBe(true);
    });

    it('should fail validation when surplus goes negative', () => {
      const member = new PoolMember('ship2', 50000, -10000); // Went negative
      expect(member.validateSurplusExit()).toBe(false);
    });
  });

  describe('Pool creation', () => {
    it('should create valid pool with surplus covering deficit', () => {
      const members = [
        new PoolMember('ship1', 100000, 100000),
        new PoolMember('ship2', -80000, -80000),
        new PoolMember('ship3', 10000, 10000)
      ];

      const pool = PoolingService.createPool('pool1', 2025, members);

      expect(pool.getTotalPooledCB()).toBe(30000);
      expect(pool.isValidPool()).toBe(true);
    });

    it('should reject pool with negative total CB', () => {
      const members = [
        new PoolMember('ship1', 50000, 50000),
        new PoolMember('ship2', -100000, -100000)
      ];

      expect(() => {
        PoolingService.createPool('pool1', 2025, members);
      }).toThrow();
    });

    it('should allocate surplus to deficit', () => {
      const members = [
        new PoolMember('ship1', 100000, 100000),
        new PoolMember('ship2', -50000, -50000)
      ];

      const pool = PoolingService.createPool('pool1', 2025, members);

      // After allocation, ship2 should have improved
      const ship2 = pool.members.find((m) => m.shipId === 'ship2');
      expect(ship2?.cbAfter).toBeGreaterThan(ship2?.cbBefore!);
    });
  });
});
