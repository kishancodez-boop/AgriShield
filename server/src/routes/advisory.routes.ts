import { Router } from 'express';
import { optionalAuth } from '../middleware/auth.middleware';
import {
  generateAdvisoryController,
  getAdvisoryByIdController,
  listAdvisoriesController,
} from '../controllers/advisory.controller';

const router = Router();

router.get('/', optionalAuth, listAdvisoriesController);
router.post('/generate', optionalAuth, generateAdvisoryController);
router.get('/:id', optionalAuth, getAdvisoryByIdController);

export default router;
