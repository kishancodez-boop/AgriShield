import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware';
import { getDashboardController } from '../controllers/dashboard.controller';

const router = Router();

router.get('/', requireAuth, getDashboardController);

export default router;
