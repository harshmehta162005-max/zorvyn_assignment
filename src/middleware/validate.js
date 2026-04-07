const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body, {
      abortEarly: false, // Include all errors, not just the first one
      allowUnknown: true, // Allow fields not defined in the schema
    });

    if (error) {
      const errors = error.details.map((detail) => detail.message);
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: errors,
      });
    }

    next();
  };
};

module.exports = validate;