const dotenv = require("dotenv");
const joi = require("joi");
const path = require("path");

dotenv.config({ path: path.join(__dirname, "../../.env") });

const envVarsSchema = joi
  .object({
    PORT: joi.number().default(5000),
    MONGO_URI: joi.string().required().description("Mongo DB url"),
    JWT_SECRET: joi.string().required().description("JWT secret key"),
    TOKEN_EXPIRE: joi
      .string()
      .default("7d")
      .description("days after which tokens expire"),
    NODE_ENV: joi
      .string()
      .valid("production", "development", "test")
      .default("development"),
    GOOGLE_CLIENT_ID: joi.string().required().description("Google Client ID"),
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
    expiration: envVars.TOKEN_EXPIRE,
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
  }
};
