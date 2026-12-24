import Joi from 'joi';

export const envValidationSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test')
    .default('development'),
  PORT: Joi.number().default(3000),
  ASSETS_DIR: Joi.string().default('assets'),
  DATA_DIR: Joi.string().default('data'),
});
