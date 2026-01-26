const joi = require('joi');

const runCode = {
  body: joi.object().keys({
    code: joi.string().required().min(10).max(50000),
    language: joi.string().required().valid('python', 'javascript', 'cpp', 'java', 'csharp', 'ruby', 'go', 'php', 'swift', 'rust'),
    input: joi.string().allow('').max(10000).default(''),
    functionName: joi.string().optional().max(100)
  }),
  params: joi.object().keys({
    id: joi.string().required()
  })
};

const submitCode = {
  body: joi.object().keys({
    code: joi.string().required().min(10).max(50000),
    language: joi.string().required().valid('python', 'javascript', 'cpp', 'java', 'csharp', 'ruby', 'go', 'php', 'swift', 'rust'),
    functionName: joi.string().optional().max(100)
  }),
  params: joi.object().keys({
    id: joi.string().required()
  })
};

const getProblems = {
  query: joi.object().keys({
    difficulty: joi.string().valid('easy', 'medium', 'hard', 'all').optional(),
    category: joi.string().optional(),
    search: joi.string().optional().max(100)
  })
};

module.exports = {
  runCode,
  submitCode,
  getProblems
};
