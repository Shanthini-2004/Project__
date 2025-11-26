/**
 * Pooling Entity - Implements Fuel EU Maritime Article 21 Pooling
 * Allows multiple ships to pool compliance balance for collective compliance
 */

export interface IPoolMember {
  shipId: string;
  cbBefore: number;
  cbAfter: number;
  contributionAllocation?: number;
}

export interface IPool {
  id: string;
  year: number;
  members: IPoolMember[];
  createdAt: Date;
}

export class PoolMember implements IPoolMember {
  constructor(
    public shipId: string,
    public cbBefore: number,
    public cbAfter: number,
    public contributionAllocation: number = 0
  ) {}

  /**
   * Check if member is deficit (negative CB)
   */
  isDeficit(): boolean {
    return this.cbBefore < 0;
  }

  /**
   * Check if member is surplus (positive CB)
   */
  isSurplus(): boolean {
    return this.cbBefore > 0;
  }

  /**
   * Validate that deficit member doesn't exit worse
   */
  validateDeficitExit(): boolean {
    return this.cbAfter >= this.cbBefore;
  }

  /**
   * Validate that surplus member doesn't exit negative
   */
  validateSurplusExit(): boolean {
    return this.cbAfter >= 0;
  }
}

export class Pool implements IPool {
  constructor(
    public id: string,
    public year: number,
    public members: PoolMember[],
    public createdAt: Date = new Date()
  ) {}

  /**
   * Get total pooled compliance balance
   */
  getTotalPooledCB(): number {
    return this.members.reduce((sum, member) => sum + member.cbBefore, 0);
  }

  /**
   * Check if pool is valid (sum >= 0)
   */
  isValidPool(): boolean {
    return this.getTotalPooledCB() >= 0;
  }

  /**
   * Get members sorted by CB (surplus first, then deficit)
   */
  getSortedMembers(): PoolMember[] {
    return [...this.members].sort((a, b) => b.cbBefore - a.cbBefore);
  }

  /**
   * Check all validation rules
   */
  validateAllMembers(): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    for (const member of this.members) {
      if (member.isDeficit() && !member.validateDeficitExit()) {
        errors.push(`Deficit member ${member.shipId} exits worse than entry`);
      }
      if (member.isSurplus() && !member.validateSurplusExit()) {
        errors.push(`Surplus member ${member.shipId} exits negative`);
      }
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }
}

/**
 * Service to manage pool operations and allocations
 */
export class PoolingService {
  /**
   * Create a pool with members and perform greedy allocation
   * Algorithm: Sort members by CB (desc), allocate surplus to deficits
   */
  static createPool(
    poolId: string,
    year: number,
    members: PoolMember[]
  ): Pool {
    const pool = new Pool(poolId, year, members);

    // Validate pool is valid
    if (!pool.isValidPool()) {
      throw new Error('Pool total CB must be >= 0');
    }

    // Perform greedy allocation
    this.allocateGreedy(pool);

    // Validate all members
    const validation = pool.validateAllMembers();
    if (!validation.valid) {
      throw new Error(`Pool validation failed: ${validation.errors.join(', ')}`);
    }

    return pool;
  }

  /**
   * Greedy allocation algorithm
   * Sorts members by CB (descending), then transfers surplus to deficits
   */
  private static allocateGreedy(pool: Pool): void {
    const sorted = pool.getSortedMembers();

    // Initialize all members with their before values
    for (const member of sorted) {
      member.cbAfter = member.cbBefore;
    }

    // Work with the sorted list
    const workingMembers = sorted.map(m => new PoolMember(m.shipId, m.cbBefore, m.cbBefore));

    // First pass: calculate allocations for deficits
    const deficits = workingMembers.filter(m => m.cbBefore < 0);
    const surpluses = workingMembers.filter(m => m.cbBefore > 0);

    for (const deficit of deficits) {
      let needed = Math.abs(deficit.cbBefore);
      for (const surplus of surpluses) {
        if (surplus.cbAfter >= 0 && needed > 0) {
          const transfer = Math.min(surplus.cbAfter, needed);
          surplus.cbAfter -= transfer;
          deficit.cbAfter += transfer;
          needed -= transfer;
        }
      }
    }

    // Update original members with allocated values
    for (const member of pool.members) {
      const working = workingMembers.find(m => m.shipId === member.shipId);
      if (working) {
        member.cbAfter = working.cbAfter;
        member.contributionAllocation = working.cbAfter - member.cbBefore;
      }
    }
  }
}
