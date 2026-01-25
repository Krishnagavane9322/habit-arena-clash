const joi = require('joi');

const createBattle = {
  body: joi.object().keys({
    name: joi.string().required().min(3).max(100),
    category: joi.string().valid('habit', 'dsa', 'coding').default('habit'),
    description: joi.string().optional().max(500),
    startDate: joi.date().required().greater('now'),
    endDate: joi.date().required().greater(joi.ref('startDate')),
    registrationDeadline: joi.date().optional().less(joi.ref('startDate')),
    maxParticipants: joi.number().integer().min(2).max(100).default(10),
    visibility: joi.string().valid('public', 'private').default('public')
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
