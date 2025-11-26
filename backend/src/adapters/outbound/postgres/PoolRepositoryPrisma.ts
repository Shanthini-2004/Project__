/**
 * Pool Repository Adapter - PostgreSQL implementation
 */
import { IPoolRepository } from '../../../core/ports/outbound';
import { Pool, PoolMember } from '../../../core/domain/Pooling';
import prisma from '../../../infrastructure/db/prismaClient';

export class PoolRepositoryPrisma implements IPoolRepository {
  async save(pool: Pool): Promise<Pool> {
    const poolRecord = await prisma.pool.create({
      data: {
        year: pool.year,
        members: {
          create: pool.members.map((member: PoolMember) => ({
            shipId: member.shipId,
            cbBefore: member.cbBefore,
            cbAfter: member.cbAfter,
            contributionAllocation: member.contributionAllocation || 0
          }))
        }
      },
      include: { members: true }
    });

    return this.mapToDomain(poolRecord);
  }

  async findById(id: string): Promise<Pool | null> {
    const record = await prisma.pool.findUnique({
      where: { id },
      include: { members: true }
    });
    return record ? this.mapToDomain(record) : null;
  }

  async findByYear(year: number): Promise<Pool[]> {
    const records = await prisma.pool.findMany({
      where: { year },
      include: { members: true }
    });
    return records.map(this.mapToDomain);
  }

  private mapToDomain(record: any): Pool {
    const members = record.members.map(
      (m: any) =>
        new PoolMember(m.shipId, m.cbBefore, m.cbAfter, m.contributionAllocation)
    );
    return new Pool(record.id, record.year, members, record.createdAt);
  }
}
