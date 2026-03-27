import { Joi } from 'celebrate';

export const validateObjId = Joi.object({
  productId: Joi.string().length(24).hex().required(),
});

export default validateObjId;
