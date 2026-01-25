const validator = require('validator');
const { JSDOM } = require('jsdom');
const createDOMPurify = require('dompurify');

const window = new JSDOM('').window;
const DOMPurify = createDOMPurify(window);

const sanitizeString = (str) => {
  if (typeof str !== 'string') return str;
  
  // Escape HTML entities
  let sanitized = validator.escape(str);
  
  // Additional XSS protection
  sanitized = DOMPurify.sanitize(sanitized, {
    ALLOWED_TAGS: [],
    ALLOWED_ATTR: [],
    KEEP_CONTENT: true
  });
  
  return sanitized;
};

const sanitizeHTML = (html) => {
  if (typeof html !== 'string') return html;
  
  // Allow safe HTML tags for rich content
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'p', 'br', 'ul', 'ol', 'li', 'code', 'pre'],
    ALLOWED_ATTR: [],
    KEEP_CONTENT: true
  });
};

const sanitizeObject = (obj, allowHTML = false) => {
  if (!obj || typeof obj !== 'object') return obj;
  
  const sanitized = Array.isArray(obj) ? [] : {};
  
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      const value = obj[key];
      
      if (typeof value === 'string') {
        sanitized[key] = allowHTML ? sanitizeHTML(value) : sanitizeString(value);
      } else if (typeof value === 'object' && value !== null) {
        sanitized[key] = sanitizeObject(value, allowHTML);
      } else {
        sanitized[key] = value;
      }
    }
  }
  
  return sanitized;
};

// Middleware to sanitize all user inputs
const sanitizeInput = (options = {}) => {
  const { allowHTML = false, fields = [] } = options;
  
  return (req, res, next) => {
    // Sanitize body
    if (req.body && typeof req.body === 'object') {
      if (fields.length > 0) {
        // Only sanitize specified fields
        fields.forEach(field => {
          if (req.body[field]) {
            req.body[field] = allowHTML ? sanitizeHTML(req.body[field]) : sanitizeString(req.body[field]);
          }
        });
      } else {
        // Sanitize all fields
        req.body = sanitizeObject(req.body, allowHTML);
      }
    }
    
    // Sanitize query parameters
    if (req.query && typeof req.query === 'object') {
      req.query = sanitizeObject(req.query, false);
    }
    
    // Sanitize URL parameters
    if (req.params && typeof req.params === 'object') {
      req.params = sanitizeObject(req.params, false);
    }
    
    next();
  };
};

// Specific sanitizers for different content types
const sanitizeChatMessage = sanitizeInput({ allowHTML: false });
const sanitizeBattleDescription = sanitizeInput({ allowHTML: true });
const sanitizeProfileFields = sanitizeInput({ allowHTML: false });
const sanitizeCodeSubmission = (req, res, next) => {
  // Code should NOT be sanitized (would break functionality)
  // But we ensure it's stored safely without eval risk
  if (req.body.code) {
    // Just validate it's a string
    if (typeof req.body.code !== 'string') {
      return res.status(400).json({ error: 'Code must be a string' });
    }
    // Limit code size to prevent DoS
    if (req.body.code.length > 50000) {
      return res.status(400).json({ error: 'Code exceeds maximum length of 50KB' });
    }
  }
  next();
};

module.exports = {
  sanitizeInput,
  sanitizeString,
  sanitizeHTML,
  sanitizeObject,
  sanitizeChatMessage,
  sanitizeBattleDescription,
  sanitizeProfileFields,
  sanitizeCodeSubmission
};
