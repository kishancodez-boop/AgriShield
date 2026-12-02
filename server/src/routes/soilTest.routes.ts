import { Router } from 'express';
import { optionalAuth } from '../middleware/auth.middleware';
import { handleOptionalReportUpload } from '../middleware/upload';
import {
  createSoilTestController,
  getSoilTestByIdController,
  listSoilTestsController,
} from '../controllers/soilTest.controller';

const router = Router();

router.get('/', optionalAuth, listSoilTestsController);
router.post('/', optionalAuth, handleOptionalReportUpload, createSoilTestController);
router.get('/:id', optionalAuth, getSoilTestByIdController);

export default router;
