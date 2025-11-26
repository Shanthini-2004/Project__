/**
 * Routes HTTP Endpoints
 */
import { Router, Request, Response } from 'express';
import { IRouteRepository } from '../../../core/ports/outbound';
import { CompareRoutesUseCase } from '../../../core/application/CompareRoutesUseCase';

export function createRoutesRouter(routeRepo: IRouteRepository): Router {
  const router = Router();

  /**
   * GET /routes - Get all routes
   */
  router.get('/', async (req: Request, res: Response) => {
    try {
      const routes = await routeRepo.findAll();
      return res.json({
        status: 'success',
        data: routes.map((r) => ({
          id: r.id,
          routeId: r.routeId,
          vesselType: r.vesselType,
          fuelType: r.fuelType,
          year: r.year,
          ghgIntensity: r.ghgIntensity,
          fuelConsumption: r.fuelConsumption,
          distance: r.distance,
          totalEmissions: r.totalEmissions,
          isBaseline: r.isBaseline
        }))
      });
    } catch (error: any) {
      return res.status(500).json({
        status: 'error',
        message: error.message
      });
    }
  });

  /**
   * POST /routes/:routeId/baseline - Set route as baseline
   */
  router.post('/:routeId/baseline', async (req: Request, res: Response) => {
    try {
      const { routeId } = req.params;
      await routeRepo.setBaseline(routeId);

      return res.json({
        status: 'success',
        message: `Route ${routeId} set as baseline`
      });
    } catch (error: any) {
      return res.status(500).json({
        status: 'error',
        message: error.message
      });
    }
  });

  /**
   * GET /routes/comparison - Get comparison between baseline and other routes
   */
  router.get('/comparison', async (req: Request, res: Response) => {
    try {
      const baseline = await routeRepo.findBaseline();
      if (!baseline) {
        return res.status(404).json({
          status: 'error',
          message: 'No baseline route found'
        });
      }

      const allRoutes = await routeRepo.findAll();
      const others = allRoutes.filter((r) => !r.isBaseline);

      const useCase = new CompareRoutesUseCase();
      const comparisons = useCase.execute(baseline, others);

      return res.json({
        status: 'success',
        data: {
          baseline: {
            routeId: baseline.routeId,
            ghgIntensity: baseline.ghgIntensity
          },
          comparisons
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
