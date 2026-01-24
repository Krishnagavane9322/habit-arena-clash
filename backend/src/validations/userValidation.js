const joi = require('joi');

const updateUser = {
  body: joi.object().keys({
    name: joi.string(),
    username: joi.string(),
    avatar: joi.string().uri().allow(''),
  }),
};

module.exports = {
    updateUser
};
