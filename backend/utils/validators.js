const Joi = require("joi");

const registerSchema = Joi.object({
  email: Joi.string().email().required(),
  username: Joi.string().alphanum().min(3).max(30).required(),
  password: Joi.string().min(8).max(128).required(),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

const messageSchema = Joi.object({
  content: Joi.string().min(1).max(5000).required(),
  role: Joi.string().valid("user", "assistant", "system").default("user"),
  chatId: Joi.string().optional(),
  recipientId: Joi.string().optional(),
});

const updateProfileSchema = Joi.object({
  username: Joi.string().alphanum().min(3).max(30).optional(),
  email: Joi.string().email().optional(),
  name: Joi.string().max(100).optional(),
});

function validate(schema) {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, { abortEarly: false });
    if (error) {
      return res
        .status(400)
        .json({
          success: false,
          message: "Validation failed",
          details: error.details.map((d) => d.message),
        });
    }
    req.validatedBody = value;
    next();
  };
}

module.exports = {
  registerSchema,
  loginSchema,
  messageSchema,
  updateProfileSchema,
  validate,
};
