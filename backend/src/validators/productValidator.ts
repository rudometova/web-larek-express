import { Joi } from 'celebrate';

// Схема для создания товара
export const createProductSchema = Joi.object({
  title: Joi.string().min(2).max(30).required(),
  image: Joi.object({
    fileName: Joi.string().required(),
    originalName: Joi.string().required(),
  }).required(),
  category: Joi.string().valid('софт-скил', 'хард-скил', 'кнопка', 'дополнительное', 'другое').required(),
  description: Joi.string().max(1000),
  price: Joi.number().min(0).allow(null),
});

// Схема для обновления товара (будет использоваться в доп. части)
export const updateProductSchema = Joi.object({
  title: Joi.string().min(2).max(30),
  image: Joi.object({
    fileName: Joi.string(),
    originalName: Joi.string(),
  }),
  category: Joi.string().valid('софт-скил', 'хард-скил', 'кнопка', 'дополнительное', 'другое'),
  description: Joi.string().max(1000),
  price: Joi.number().min(0).allow(null),
});