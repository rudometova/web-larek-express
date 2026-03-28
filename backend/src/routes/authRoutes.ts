import { Router } from 'express';
import { celebrate, Segments } from 'celebrate';
import {
  register, login, getCurrentUser, refreshAccessToken, logout,
} from '../controllers/authController';
import { registerSchema, loginSchema } from '../validators/authValidator';
import { auth } from '../middlewares/auth';

const router = Router();

const validateRegister = celebrate({
  [Segments.BODY]: registerSchema,
});

const validateLogin = celebrate({
  [Segments.BODY]: loginSchema,
});

// Публичные роуты
router.post('/register', validateRegister, register);
router.post('/login', validateLogin, login);
router.get('/token', refreshAccessToken);

// Защищённые роуты
router.get('/user', auth, getCurrentUser);
router.get('/logout', auth, logout);

export default router;
