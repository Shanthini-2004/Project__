/**
 * Compliance Balance Repository Adapter - PostgreSQL implementation
 */
import { IComplianceBalanceRepository } from '../../../core/ports/outbound';
import { ComplianceBalance } from '../../../core/domain/ComplianceBalance';
import prisma from '../../../infrastructure/db/prismaClient';

export class ComplianceBalanceRepositoryPrisma implements IComplianceBalanceRepository {
  async findByShipIdAndYear(shipId: string, year: number): Promise<ComplianceBalance | null> {
    const record = await prisma.shipCompliance.findUnique({
      where: { shipId_year: { shipId, year } }
    });
    return record ? this.mapToDomain(record) : null;
  }

  async findByYear(year: number): Promise<ComplianceBalance[]> {
    const records = await prisma.shipCompliance.findMany({ where: { year } });
    return records.map(this.mapToDomain);
  }

  async save(cb: ComplianceBalance): Promise<ComplianceBalance> {
    const record = await prisma.shipCompliance.create({
      data: {
        shipId: cb.shipId,
        year: cb.year,
        cbGco2eq: cb.cbGco2eq,
        baselineGhgIntensity: cb.baselineGhgIntensity,
        actualGhgIntensity: cb.actualGhgIntensity,
        energyInScope: cb.energyInScope
      }
    });
    return this.mapToDomain(record);
  }

  async update(cb: ComplianceBalance): Promise<ComplianceBalance> {
    const record = await prisma.shipCompliance.update({
      where: { shipId_year: { shipId: cb.shipId, year: cb.year } },
      data: {
        cbGco2eq: cb.cbGco2eq,
        baselineGhgIntensity: cb.baselineGhgIntensity,
        actualGhgIntensity: cb.actualGhgIntensity,
        energyInScope: cb.energyInScope,
        updatedAt: new Date()
      }
    });
    return this.mapToDomain(record);
  }

  private mapToDomain(record: any): ComplianceBalance {
    return new ComplianceBalance(
      record.id,
      record.shipId,
      record.year,
      record.cbGco2eq,
      record.baselineGhgIntensity,
      record.actualGhgIntensity,
      record.energyInScope,
      record.createdAt,
      record.updatedAt
    );
  }
}
