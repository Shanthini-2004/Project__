/**
 * Compliance HTTP Endpoints
 */
import { Router, Request, Response } from 'express';
import { IComplianceBalanceRepository, IRouteRepository } from '../../../core/ports/outbound';
import { ComputeComplianceBalanceUseCase } from '../../../core/application/ComputeComplianceBalanceUseCase';

export function createComplianceRouter(
  cbRepo: IComplianceBalanceRepository,
  routeRepo: IRouteRepository
): Router {
  const router = Router();

  /**
   * GET /compliance/cb - Get compliance balance for a ship/year
   * Query params: shipId, year
   */
  router.get('/cb', async (req: Request, res: Response) => {
    try {
      const { shipId, year } = req.query;

      if (!shipId || !year) {
        return res.status(400).json({
          status: 'error',
          message: 'Missing required query parameters: shipId, year'
        });
      }

      const cb = await cbRepo.findByShipIdAndYear(
        shipId as string,
        parseInt(year as string)
      );

      if (cb) {
        return res.json({
          status: 'success',
          data: {
            shipId: cb.shipId,
            year: cb.year,
            cb: cb.cbGco2eq,
            isSurplus: cb.isSurplus(),
            isDeficit: cb.isDeficit(),
            isCompliant: cb.isCompliant()
          }
        });
      }

      // If not found, compute it from baseline routes
      const baseline = await routeRepo.findBaseline();
      if (!baseline) {
        return res.status(404).json({
          status: 'error',
          message: 'No baseline route found'
        });
      }

      const useCase = new ComputeComplianceBalanceUseCase();
      const computed = useCase.execute(
        shipId as string,
        baseline.ghgIntensity,
        baseline.ghgIntensity, // Assuming actual intensity equals baseline for now
        baseline.fuelConsumption,
        parseInt(year as string)
      );

      await cbRepo.save(computed);

      return res.json({
        status: 'success',
        data: {
          shipId: computed.shipId,
          year: computed.year,
          cb: computed.cbGco2eq,
          isSurplus: computed.isSurplus(),
          isDeficit: computed.isDeficit(),
          isCompliant: computed.isCompliant()
        }
      });
    } catch (error: any) {
      return res.status(500).json({
        status: 'error',
        message: error.message
      });
    }
  });

  /**
   * GET /compliance/adjusted-cb - Get adjusted CB after banking
   * Query params: shipId, year
   */
  router.get('/adjusted-cb', async (req: Request, res: Response) => {
    try {
      const { shipId, year } = req.query;

      if (!shipId || !year) {
        return res.status(400).json({
          status: 'error',
          message: 'Missing required query parameters: shipId, year'
        });
      }

      const cb = await cbRepo.findByShipIdAndYear(
        shipId as string,
        parseInt(year as string)
      );

      if (!cb) {
        return res.status(404).json({
          status: 'error',
          message: 'Compliance balance not found'
        });
      }

      // In a real implementation, apply banking adjustments here
      return res.json({
        status: 'success',
        data: {
          shipId: cb.shipId,
          year: cb.year,
          adjustedCb: cb.cbGco2eq,
          isCompliant: cb.isCompliant()
        }
      });
    } catch (error: any) {
      return res.status(500).json({
        status: 'error',
        message: error.message
      });
    }
  });

  return router;
}
