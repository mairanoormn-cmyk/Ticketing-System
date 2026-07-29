import * as Joi from 'joi';

export const validationSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test', 'provision')
    .default('development'),
  PORT: Joi.number().default(3000),
  DATABASE_URL: Joi.string().required(),
  SESSION_SECRET: Joi.string().required().min(16),
  CORS_ORIGIN: Joi.string().required(),
  COMPLAINT_TIMER_MINUTES: Joi.number().default(10),
});
