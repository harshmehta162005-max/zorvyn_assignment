const Joi = require('joi');

const userValidation = {
  create: Joi.object({
    username: Joi.string().trim().min(3).max(30).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    role: Joi.string().valid('Admin', 'Analyst', 'Viewer').required(),
    status: Joi.string().valid('Active', 'Inactive').default('Active'),
  }),

  update: Joi.object({
    email: Joi.string().email(),
    role: Joi.string().valid('Admin', 'Analyst', 'Viewer'),
    status: Joi.string().valid('Active', 'Inactive'),
  }).min(1), // At least one field must be provided for update

  updateStatus: Joi.object({
    status: Joi.string().valid('Active', 'Inactive').required(),
  }),
};

module.exports = userValidation;