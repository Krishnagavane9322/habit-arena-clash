const joi = require('joi');

const register = {
  body: joi.object().keys({
    name: joi.string().required(),
    username: joi.string().required(),
    email: joi.string().required().email(),
    password: joi.string().required().min(6), // Enforce min length
  }),
};

const login = {
  body: joi.object().keys({
    email: joi.string().required(),
    password: joi.string().required(),
  }),
};

module.exports = {
  register,
  login,
};
