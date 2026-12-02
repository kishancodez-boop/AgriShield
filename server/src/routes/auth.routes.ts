import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware';
import {
  getCurrentFarmerController,
  loginFarmerController,
  logoutFarmerController,
  registerFarmerController,
} from '../controllers/auth.controller';

const router = Router();

router.post('/register', registerFarmerController);
router.post('/login', loginFarmerController);
router.post('/logout', logoutFarmerController);
router.get('/me', requireAuth, getCurrentFarmerController);

export default router;
