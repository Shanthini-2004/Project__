/**
 * Banking HTTP Endpoints
 */
import { Router, Request, Response } from 'express';
import { IBankingRepository, IComplianceBalanceRepository } from '../../../core/ports/outbound';
import { BankingService } from '../../../core/domain/Banking';

export function createBankingRouter(
  bankRepo: IBankingRepository,
  cbRepo: IComplianceBalanceRepository
): Router {
  const router = Router();

  /**
   * GET /banking/records - Get banking records
   * Query params: shipId, year
   */
  router.get('/records', async (req: Request, res: Response) => {
    try {
      const { shipId, year } = req.query;

      if (!shipId || !year) {
        return res.status(400).json({
          status: 'error',
          message: 'Missing required query parameters: shipId, year'
        });
      }

      const bankEntry = await bankRepo.findByShipIdAndYear(
        shipId as string,
        parseInt(year as string)
      );

      if (!bankEntry) {
        return res.json({
          status: 'success',
          data: {
            shipId,
            year,
            bankedAmount: 0
          }
        });
      }

      return res.json({
        status: 'success',
        data: {
          shipId: bankEntry.shipId,
          year: bankEntry.year,
          bankedAmount: bankEntry.amountGco2eq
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
   * POST /banking/bank - Bank positive compliance balance
   * Body: { shipId, year, amount }
   */
  router.post('/bank', async (req: Request, res: Response) => {
    try {
      const { shipId, year, amount } = req.body;

      if (!shipId || !year || amount === undefined) {
        return res.status(400).json({
          status: 'error',
          message: 'Missing required fields: shipId, year, amount'
        });
      }

      if (amount <= 0) {
        return res.status(400).json({
          status: 'error',
          message: 'Only positive amounts can be banked'
        });
      }

      const bankEntry = BankingService.bankSurplus(shipId, amount, year);
      await bankRepo.save(bankEntry);

      return res.json({
        status: 'success',
        message: `Banked ${amount} gCO₂eq for ship ${shipId}`,
        data: {
          shipId: bankEntry.shipId,
          year: bankEntry.year,
          bankedAmount: bankEntry.amountGco2eq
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
   * POST /banking/apply - Apply banked surplus to a deficit
   * Body: { shipId, year, amount }
   */
  router.post('/apply', async (req: Request, res: Response) => {
    try {
      const { shipId, year, amount } = req.body;

      if (!shipId || !year || amount === undefined) {
        return res.status(400).json({
          status: 'error',
          message: 'Missing required fields: shipId, year, amount'
        });
      }

      const bankEntry = await bankRepo.findByShipIdAndYear(shipId, year);
      if (!bankEntry) {
        return res.status(404).json({
          status: 'error',
          message: 'No banked balance found for this ship/year'
        });
      }

      const result = BankingService.applyBanked(bankEntry.amountGco2eq, amount);

      bankEntry.amountGco2eq = result.remaining;
      await bankRepo.update(bankEntry);

      return res.json({
        status: 'success',
        message: `Applied ${result.applied} gCO₂eq from banked balance`,
        data: {
          shipId: bankEntry.shipId,
          year: bankEntry.year,
          applied: result.applied,
          remaining: result.remaining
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
