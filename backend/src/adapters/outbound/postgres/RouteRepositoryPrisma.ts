/**
 * Route Repository Adapter - PostgreSQL implementation
 */
import { IRouteRepository } from '../../../core/ports/outbound';
import { Route } from '../../../core/domain/Route';
import prisma from '../../../infrastructure/db/prismaClient';

export class RouteRepositoryPrisma implements IRouteRepository {
  async findAll(): Promise<Route[]> {
    const records = await prisma.route.findMany();
    return records.map(this.mapToDomain);
  }

  async findById(id: string): Promise<Route | null> {
    const record = await prisma.route.findUnique({ where: { id } });
    return record ? this.mapToDomain(record) : null;
  }

  async findByRouteId(routeId: string): Promise<Route | null> {
    const record = await prisma.route.findUnique({ where: { routeId } });
    return record ? this.mapToDomain(record) : null;
  }

  async findByYear(year: number): Promise<Route[]> {
    const records = await prisma.route.findMany({ where: { year } });
    return records.map(this.mapToDomain);
  }

  async findBaseline(): Promise<Route | null> {
    const record = await prisma.route.findFirst({ where: { isBaseline: true } });
    return record ? this.mapToDomain(record) : null;
  }

  async save(route: Route): Promise<Route> {
    const record = await prisma.route.create({
      data: {
        routeId: route.routeId,
        vesselType: route.vesselType,
        fuelType: route.fuelType,
        year: route.year,
        ghgIntensity: route.ghgIntensity,
        fuelConsumption: route.fuelConsumption,
        distance: route.distance,
        totalEmissions: route.totalEmissions,
        isBaseline: route.isBaseline
      }
    });
    return this.mapToDomain(record);
  }

  async update(route: Route): Promise<Route> {
    const record = await prisma.route.update({
      where: { id: route.id },
      data: {
        isBaseline: route.isBaseline,
        updatedAt: new Date()
      }
    });
    return this.mapToDomain(record);
  }

  async setBaseline(routeId: string): Promise<void> {
    // Clear all existing baselines first
    await prisma.route.updateMany({
      where: { isBaseline: true },
      data: { isBaseline: false }
    });

    // Set the new baseline
    await prisma.route.update({
      where: { routeId },
      data: { isBaseline: true }
    });
  }

  private mapToDomain(record: any): Route {
    return new Route(
      record.id,
      record.routeId,
      record.vesselType,
      record.fuelType,
      record.year,
      record.ghgIntensity,
      record.fuelConsumption,
      record.distance,
      record.totalEmissions,
      record.isBaseline,
      record.createdAt,
      record.updatedAt
    );
  }
}
