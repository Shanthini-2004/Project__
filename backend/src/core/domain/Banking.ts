/**
 * Banking Entity - Implements Fuel EU Maritime Article 20 Banking
 * Allows surplus compliance balance to be banked and carried forward
 */

export interface IBankEntry {
  id: string;
  shipId: string;
  year: number;
  amountGco2eq: number; // Amount banked
  createdAt: Date;
}

export class BankEntry {
  constructor(
    public id: string,
    public shipId: string,
    public year: number,
    public amountGco2eq: number,
    public createdAt: Date
  ) {}

  /**
   * Check if the entry has sufficient balance to apply
   */
  hasBalance(amount: number): boolean {
    return this.amountGco2eq >= amount;
  }

  /**
   * Apply a portion of the banked amount
   * Reduces the banked amount by the specified quantity
   */
  apply(amount: number): void {
    if (!this.hasBalance(amount)) {
      throw new Error(`Insufficient banked balance. Available: ${this.amountGco2eq}, Requested: ${amount}`);
    }
    this.amountGco2eq -= amount;
  }
}

/**
 * Service to manage banking operations
 */
export class BankingService {
  /**
   * Bank a positive compliance balance
   */
  static bankSurplus(shipId: string, surplusAmount: number, year: number): BankEntry {
    if (surplusAmount <= 0) {
      throw new Error('Only positive compliance balance can be banked');
    }
    return new BankEntry(
      `bank_${shipId}_${Date.now()}`,
      shipId,
      year,
      surplusAmount,
      new Date()
    );
  }

  /**
   * Apply banked surplus to a deficit
   * Returns the remaining bank balance and applied amount
   */
  static applyBanked(
    bankBalance: number,
    deficitAmount: number
  ): { applied: number; remaining: number } {
    if (bankBalance <= 0) {
      throw new Error('No banked balance available to apply');
    }
    if (deficitAmount >= bankBalance) {
      return { applied: bankBalance, remaining: 0 };
    }
    return { applied: deficitAmount, remaining: bankBalance - deficitAmount };
  }
}
