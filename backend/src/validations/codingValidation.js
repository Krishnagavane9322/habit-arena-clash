const joi = require('joi');

const runCode = {
  body: joi.object().keys({
    code: joi.string().required().min(10).max(50000),
    language: joi.string().required().valid('python', 'javascript', 'cpp', 'java'),
    input: joi.string().allow('').max(10000).default(''),
    functionName: joi.string().allow('').optional(),
    testCases: joi.array().items(joi.object().keys({
      input: joi.string().required(),
      expected: joi.string().optional(),
      expectedOutput: joi.string().optional()
    })).optional()
  }),
  params: joi.object().keys({
    id: joi.string().required()
  })
};

const submitCode = {
  body: joi.object().keys({
    code: joi.string().required().min(10).max(50000),
    language: joi.string().required().valid('python', 'javascript', 'cpp', 'java'),
    functionName: joi.string().allow('').optional()
  }),
  params: joi.object().keys({
    id: joi.string().required()
  })
};

const getProblems = {
  query: joi.object().keys({
    language: joi.string().valid('python', 'javascript', 'cpp', 'java').optional(),
    difficulty: joi.string().valid('easy', 'medium', 'hard', 'all').optional(),
    topic: joi.string().optional(),
    search: joi.string().optional().max(100)
  })
};

module.exports = {
  runCode,
  submitCode,
  getProblems
};
