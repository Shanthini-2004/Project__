/**
 * Pooling HTTP Endpoints
 */
import { Router, Request, Response } from 'express';
import { IPoolRepository, IComplianceBalanceRepository } from '../../../core/ports/outbound';
import { PoolingService, PoolMember } from '../../../core/domain/Pooling';

export function createPoolingRouter(
  poolRepo: IPoolRepository,
  cbRepo: IComplianceBalanceRepository
): Router {
  const router = Router();

  /**
   * POST /pools - Create a pool
   * Body: { year, members: [{ shipId, cbBefore }] }
   */
  router.post('/', async (req: Request, res: Response) => {
    try {
      const { year, members: memberData } = req.body;

      if (!year || !memberData || !Array.isArray(memberData)) {
        return res.status(400).json({
          status: 'error',
          message: 'Missing required fields: year, members (array)'
        });
      }

      // Validate and create members
      const members = memberData.map(
        (m: any) => new PoolMember(m.shipId, m.cbBefore, m.cbBefore)
      );

      // Create pool using pooling service
      const poolId = `pool_${Date.now()}`;
      const pool = PoolingService.createPool(poolId, year, members);

      // Save to repository
      await poolRepo.save(pool);

      return res.json({
        status: 'success',
        message: 'Pool created successfully',
        data: {
          poolId: pool.id,
          year: pool.year,
          totalCB: pool.getTotalPooledCB(),
          isValid: pool.isValidPool(),
          members: pool.members.map((m) => ({
            shipId: m.shipId,
            cbBefore: m.cbBefore,
            cbAfter: m.cbAfter,
            allocation: m.contributionAllocation
          }))
        }
      });
    } catch (error: any) {
      return res.status(400).json({
        status: 'error',
        message: error.message
      });
    }
  });

  /**
   * GET /pools/:poolId - Get pool details
   */
  router.get('/:poolId', async (req: Request, res: Response) => {
    try {
      const { poolId } = req.params;
      const pool = await poolRepo.findById(poolId);

      if (!pool) {
        return res.status(404).json({
          status: 'error',
          message: 'Pool not found'
        });
      }

      return res.json({
        status: 'success',
        data: {
          poolId: pool.id,
          year: pool.year,
          totalCB: pool.getTotalPooledCB(),
          isValid: pool.isValidPool(),
          members: pool.members.map((m) => ({
            shipId: m.shipId,
            cbBefore: m.cbBefore,
            cbAfter: m.cbAfter,
            allocation: m.contributionAllocation
          }))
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
