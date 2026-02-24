const Joi = require("joi");

const userSchema = Joi.object({
  name: Joi.string().min(3).max(50).required(),
  userName: Joi.string().alphanum().min(3).max(30).required(),
   password: Joi.string()
    .min(8)
    .pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&]).+$'))
    .required()
    .messages({
      'string.pattern.base':
        'Password must contain at least one uppercase letter, one lowercase letter, one number and one special character',
      'string.min': 'Password must be at least 8 characters long',
      'string.empty': 'Password is required'})
});


const categorySchema = Joi.object({
  name: Joi.string().min(3).max(50).required(),
});

const transactionSchema = Joi.object({
  categoryId: Joi.number().integer().positive().required()
    .messages({ "any.required": "categoryId is required", "number.base": "categoryId must be a number" }),
  amount: Joi.number().positive().required()
    .messages({ "any.required": "amount is required", "number.base": "amount must be a number", "number.positive": "amount must be positive" }),
  type: Joi.string().valid("income", "expense").required()
    .messages({ "any.required": "type is required", "any.only": "type must be either 'income' or 'expense'" }),
  date: Joi.date().required()
    .messages({ "any.required": "date is required", "date.base": "date must be a valid date" }),
  description: Joi.string().max(1000).allow(null, "")
    .messages({ "string.max": "description cannot exceed 1000 characters" }),
});

const updateTransactionSchema = Joi.object({
  categoryId: Joi.number().integer().positive(),
  amount: Joi.number().positive(),
  type: Joi.string().valid("income", "expense"),
  date: Joi.date(),
  description: Joi.string().max(1000).allow(null, "")
});

module.exports = {
  userSchema,
  categorySchema,
  transactionSchema,
  updateTransactionSchema,
};
