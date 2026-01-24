const joi = require('joi');

const createBattle = {
  body: joi.object().keys({
    name: joi.string().required(),
    category: joi.string().valid('habit', 'dsa', 'coding').default('habit'),
    description: joi.string().required(),
    startDate: joi.string().isoDate().required(),
    registrationDeadline: joi.string().isoDate().required(),
    endDate: joi.string().isoDate().required(),
    maxParticipants: joi.number().integer().min(2).default(10),
    visibility: joi.string().valid('public', 'private').default('public'),
  }),
};

const checkIn = {
    body: joi.object().keys({
        note: joi.string(),
        image: joi.string().uri().allow('')
    })
};

module.exports = {
    createBattle,
    checkIn
};
