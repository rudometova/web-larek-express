import { Router } from 'express';
import { celebrate, Segments } from 'celebrate';
import { createOrder } from '../controllers/orderController';
import { createOrderSchema } from '../validators/orderValidator';

const router = Router();

const validateOrderBody = celebrate({
  [Segments.BODY]: createOrderSchema,
});

router.post('/', validateOrderBody, createOrder);

export default router;
