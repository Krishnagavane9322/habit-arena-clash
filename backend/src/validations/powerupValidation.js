const joi = require('joi');

const usePowerup = {
  body: joi.object().keys({
    type: joi.string().required().valid('Shield', 'Time Freeze', 'Double XP', 'Revive Token'),
    battleId: joi.string().when('type', {
      is: joi.string().valid('Shield', 'Revive Token', 'Time Freeze'),
      then: joi.required(),
      otherwise: joi.optional()
    })
  })
};

const purchasePowerup = {
  params: joi.object().keys({
    id: joi.string().required()
  })
};

module.exports = {
  usePowerup,
  purchasePowerup
};
