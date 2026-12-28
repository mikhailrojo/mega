import Joi from 'joi';

export const envValidationSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test')
    .default('development'),
  PORT: Joi.number().default(3000),
  ASSETS_DIR: Joi.string().default('assets'),
  DATA_DIR: Joi.string().default('data'),
  TELEGRAM_BOT_TOKEN: Joi.string().allow('').optional(),
  TELEGRAM_CHAT_ID: Joi.string().allow('').optional(),
  MONGODB_URI: Joi.string().allow('').optional(),
  EXPO_ACCESS_TOKEN: Joi.string().allow('').optional(),
  APNS_KEY_ID: Joi.string().allow('').optional(),
  APNS_TEAM_ID: Joi.string().allow('').optional(),
  APNS_PRIVATE_KEY: Joi.string().allow('').optional(),
});
