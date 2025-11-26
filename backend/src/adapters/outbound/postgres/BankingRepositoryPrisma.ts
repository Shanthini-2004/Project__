/**
 * Banking Repository Adapter - PostgreSQL implementation
 */
import { IBankingRepository } from '../../../core/ports/outbound';
import { BankEntry } from '../../../core/domain/Banking';
import prisma from '../../../infrastructure/db/prismaClient';

export class BankingRepositoryPrisma implements IBankingRepository {
  async findByShipIdAndYear(shipId: string, year: number): Promise<BankEntry | null> {
    const record = await prisma.bankEntry.findFirst({
      where: { shipId, year }
    });
    return record ? this.mapToDomain(record) : null;
  }

  async findByShipId(shipId: string): Promise<BankEntry[]> {
    const records = await prisma.bankEntry.findMany({ where: { shipId } });
    return records.map(this.mapToDomain);
  }

  async save(entry: BankEntry): Promise<BankEntry> {
    const record = await prisma.bankEntry.create({
      data: {
        shipId: entry.shipId,
        year: entry.year,
        amountGco2eq: entry.amountGco2eq
      }
    });
    return this.mapToDomain(record);
  }

  async update(entry: BankEntry): Promise<BankEntry> {
    const record = await prisma.bankEntry.update({
      where: { id: entry.id },
      data: {
        amountGco2eq: entry.amountGco2eq
      }
    });
    return this.mapToDomain(record);
  }

  private mapToDomain(record: any): BankEntry {
    return new BankEntry(record.id, record.shipId, record.year, record.amountGco2eq, record.createdAt);
  }
}
