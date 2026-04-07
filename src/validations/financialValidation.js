const Joi = require('joi');

const financialValidation = {
  create: Joi.object({
    amount: Joi.number().positive().required(),
    type: Joi.string().valid('income', 'expense').required(),
    category: Joi.string().trim().min(1).max(50).required(),
    date: Joi.date().iso().required(),
    notes: Joi.string().trim().max(255).allow(''),
  }),

  update: Joi.object({
    amount: Joi.number().positive(),
    type: Joi.string().valid('income', 'expense'),
    category: Joi.string().trim().min(1).max(50),
    date: Joi.date().iso(),
    notes: Joi.string().trim().max(255).allow(''),
  }).min(1), // At least one field must be provided for update
};

module.exports = financialValidation;