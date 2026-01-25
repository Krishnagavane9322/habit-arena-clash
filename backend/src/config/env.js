const dotenv = require("dotenv");
const joi = require("joi");
const path = require("path");

dotenv.config({ path: path.join(__dirname, "../../.env") });

const envVarsSchema = joi
  .object({
    PORT: joi.number().default(5000),
    MONGO_URI: joi.string().required().description("Mongo DB url"),
    JWT_SECRET: joi.string().required().description("JWT secret key"),
    REFRESH_SECRET: joi.string().optional().description("Refresh token secret"),
    ACCESS_TOKEN_EXPIRE: joi
      .string()
      .default("15m")
      .description("Access token expiration"),
    REFRESH_TOKEN_EXPIRE: joi
      .string()
      .default("7d")
      .description("Refresh token expiration"),
    NODE_ENV: joi
      .string()
      .valid("production", "development", "test")
      .default("development"),
    GOOGLE_CLIENT_ID: joi.string().required().description("Google Client ID"),
    CLIENT_URL: joi.string().default("http://localhost:5173").description("Frontend URL"),
    JUDGE0_URL: joi.string().optional().description("Judge0 API URL"),
    JUDGE0_API_KEY: joi.string().optional().description("Judge0 API Key"),
    JUDGE0_API_HOST: joi.string().optional().description("Judge0 API Host"),
  })
  .unknown();

const { value: envVars, error } = envVarsSchema
  .prefs({ errors: { label: "key" } })
  .validate(process.env);

if (error) {
  throw new Error(`Config validation error: ${error.message}`);
}

module.exports = {
  env: envVars.NODE_ENV,
  port: envVars.PORT,
  mongoose: {
    url: envVars.MONGO_URI,
    options: {
      useCreateIndex: true,
      useNewUrlParser: true,
      useUnifiedTopology: true,
    },
  },
  jwt: {
    secret: envVars.JWT_SECRET,
    refreshSecret: envVars.REFRESH_SECRET || envVars.JWT_SECRET,
    accessExpiration: envVars.ACCESS_TOKEN_EXPIRE,
    refreshExpiration: envVars.REFRESH_TOKEN_EXPIRE,
    expiration: envVars.ACCESS_TOKEN_EXPIRE, // Backward compatibility
  },
  google: {
      clientId: envVars.GOOGLE_CLIENT_ID,
  },
  email: {
      smtp: {
          host: process.env.SMTP_HOST,
          port: process.env.SMTP_PORT,
          auth: {
              user: process.env.SMTP_USERNAME,
              pass: process.env.SMTP_PASSWORD,
          },
      },
      from: process.env.EMAIL_FROM || 'no-reply@habitbattlearena.com',
  },
  client: {
      url: envVars.CLIENT_URL
  },
  judge0: {
      url: envVars.JUDGE0_URL,
      apiKey: envVars.JUDGE0_API_KEY,
      apiHost: envVars.JUDGE0_API_HOST
  }
};
