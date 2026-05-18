import { Router } from 'express';
import { register, login, refresh, logout } from '../controllers/authController';
import {
  registerRules,
  loginRules,
  handleValidationErrors,
} from '../middleware/validate';

const router = Router();

router.post('/register', registerRules, handleValidationErrors, register);
router.post('/login', loginRules, handleValidationErrors, login);
router.post('/refresh', refresh);
router.post('/logout', logout);

export default router;
