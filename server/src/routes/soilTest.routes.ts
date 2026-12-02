import { Router } from 'express';
import { optionalAuth } from '../middleware/auth.middleware';
import { handleOptionalReportUpload } from '../middleware/upload';
import {
  createSoilTestController,
  createSoilTestControllerFactory,
  getSoilTestByIdController,
  listSoilTestsController,
} from '../controllers/soilTest.controller';
import { ReportStorageFn } from '../services/storage/reportStorage.service';

export const createSoilTestRouter = (reportStorage?: ReportStorageFn) => {
  const router = Router();

  router.get('/', optionalAuth, listSoilTestsController);
  router.post(
    '/',
    optionalAuth,
    handleOptionalReportUpload,
    reportStorage
      ? createSoilTestControllerFactory(reportStorage)
      : createSoilTestController
  );
  router.get('/:id', optionalAuth, getSoilTestByIdController);

  return router;
};

export default createSoilTestRouter();
