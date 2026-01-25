const { SecretsManagerClient, GetSecretValueCommand } = require('@aws-sdk/client-secrets-manager');
const logger = require('../config/logger');

class SecretsService {
  constructor() {
    this.useAWS = process.env.USE_AWS_SECRETS === 'true';
    this.useVault = process.env.USE_VAULT === 'true';
    this.secretsCache = new Map();
    this.cacheExpiry = 5 * 60 * 1000; // 5 minutes
    
    if (this.useAWS) {
      this.awsClient = new SecretsManagerClient({
        region: process.env.AWS_REGION || 'us-east-1'
      });
      logger.info('Secrets Service: Using AWS Secrets Manager');
    } else if (this.useVault) {
      logger.info('Secrets Service: Using HashiCorp Vault');
      // Vault implementation would go here
    } else {
      logger.warn('Secrets Service: Using environment variables (NOT recommended for production)');
    }
  }

  async getSecret(secretName, defaultValue = null) {
    // Check cache first
    const cached = this.secretsCache.get(secretName);
    if (cached && Date.now() - cached.timestamp < this.cacheExpiry) {
      return cached.value;
    }

    let secretValue;

    try {
      if (this.useAWS) {
        secretValue = await this.getAWSSecret(secretName);
      } else if (this.useVault) {
        secretValue = await this.getVaultSecret(secretName);
      } else {
        // Fallback to environment variables
        secretValue = process.env[secretName] || defaultValue;
      }

      // Cache the secret
      this.secretsCache.set(secretName, {
        value: secretValue,
        timestamp: Date.now()
      });

      return secretValue;
    } catch (error) {
      logger.error(`Failed to retrieve secret ${secretName}:`, error);
      
      // Fallback to environment variable
      const envValue = process.env[secretName];
      if (envValue) {
        logger.warn(`Using environment variable fallback for ${secretName}`);
        return envValue;
      }
      
      if (defaultValue !== null) {
        return defaultValue;
      }
      
      throw new Error(`Secret ${secretName} not found and no default provided`);
    }
  }

  async getAWSSecret(secretName) {
    const command = new GetSecretValueCommand({
      SecretId: `habit-arena/${secretName}`
    });

    const response = await this.awsClient.send(command);
    
    if (response.SecretString) {
      // Try to parse as JSON first
      try {
        const parsed = JSON.parse(response.SecretString);
        return parsed[secretName] || response.SecretString;
      } catch {
        return response.SecretString;
      }
    }
    
    throw new Error(`Secret ${secretName} has no value`);
  }

  async getVaultSecret(secretName) {
    // Vault implementation
    // This would use the Vault API client
    throw new Error('Vault integration not yet implemented');
  }

  async getAllSecrets() {
    const secretNames = [
      'MONGO_URI',
      'JWT_SECRET',
      'REFRESH_SECRET',
      'GOOGLE_CLIENT_ID',
      'GOOGLE_CLIENT_SECRET',
      'JDOODLE_CLIENT_ID',
      'JDOODLE_CLIENT_SECRET',
      'EMAIL_USERNAME',
      'EMAIL_PASSWORD',
      'REDIS_URL'
    ];

    const secrets = {};
    
    for (const name of secretNames) {
      try {
        secrets[name] = await this.getSecret(name);
      } catch (error) {
        logger.error(`Failed to load secret ${name}:`, error.message);
      }
    }

    return secrets;
  }

  clearCache() {
    this.secretsCache.clear();
    logger.info('Secrets cache cleared');
  }

  // Rotate secrets (for AWS Secrets Manager automatic rotation)
  async rotateSecret(secretName, newValue) {
    if (!this.useAWS) {
      throw new Error('Secret rotation only supported with AWS Secrets Manager');
    }

    // AWS Secrets Manager handles rotation automatically
    // This method would be called by Lambda rotation function
    this.secretsCache.delete(secretName);
    logger.info(`Secret ${secretName} rotated`);
  }
}

module.exports = new SecretsService();
