/**
 * Agent Configuration
 *
 * Configuration loader for the Sen Agent backend application
 */

import type { AgentConfig, Environment } from './base';
import {
  getEnv,
  getRequiredEnv,
  getBooleanEnv,
  getNumberEnv,
  getEnvironmentFromEnv,
  validateConfig,
  redactSensitive,
  isDevelopment,
} from './base';
import * as dev from './environments/development';
import * as staging from './environments/staging';
import * as prod from './environments/production';

/**
 * Get environment defaults
 */
function getEnvironmentDefaults(env: Environment) {
  switch (env) {
    case 'development':
      return dev.defaults;
    case 'staging':
      return staging.defaults;
    case 'production':
      return prod.defaults;
  }
}

/**
 * Create agent configuration
 *
 * @param env - Environment to load config for (defaults to NODE_ENV)
 */
export function createAgentConfig(env?: Environment): AgentConfig {
  const environment = env ?? getEnvironmentFromEnv();
  const envDefaults = getEnvironmentDefaults(environment);

  const config: AgentConfig = {
    app: 'agent',
    environment,

    // Agent URL (override defaults with env var if provided)
    agentUrl: getEnv('EXPO_PUBLIC_AGENT_URL') ?? envDefaults.agentUrl,

    // Authentication
    auth: {
      privyAppId: getRequiredEnv('PRIVY_APP_ID', 'agent'),
      privyAppSecret: getEnv('PRIVY_APP_SECRET'),
    },

    // Blockchain
    blockchain: {
      solanaRpcUrl: getEnv('SOLANA_RPC_URL') ?? envDefaults.blockchain.solanaRpcUrl,
      network: envDefaults.blockchain.network,
    },

    // Feature flags
    features: {
      teeAttestationEnabled: getBooleanEnv(
        'ENABLE_TEE_ATTESTATION',
        envDefaults.features.teeAttestationEnabled
      ),
    },

    // Server
    server: {
      port: getNumberEnv('PORT', 3001)!,
      host: getEnv('HOST', '0.0.0.0')!,
    },

    // Database
    database: {
      url: getEnv('TURSO_DB_URL', 'file:./data/sen-agent.db')!,
      encryptionEnabled: getBooleanEnv('DATABASE_ENCRYPTION_ENABLED', true),
    },

    // Redis (optional)
    redis: getEnv('REDIS_URL')
      ? {
          url: getRequiredEnv('REDIS_URL', 'agent'),
        }
      : undefined,

    // AWS (optional for local dev)
    aws: getEnv('AWS_REGION')
      ? {
          region: getRequiredEnv('AWS_REGION', 'agent'),
          kmsKeyId: getEnv('KMS_KEY_ID'),
        }
      : undefined,
  };

  // Validate configuration
  validateConfig(config);

  // Log config in development (with sensitive values redacted)
  if (isDevelopment(environment)) {
    console.log('[Config:Agent] Loaded:', {
      environment: config.environment,
      agentUrl: config.agentUrl,
      auth: {
        privyAppId: redactSensitive(config.auth.privyAppId),
      },
      server: config.server,
      blockchain: config.blockchain,
      features: config.features,
      database: {
        url: config.database.url.includes('file:') ? config.database.url : redactSensitive(config.database.url),
      },
      redis: config.redis ? { url: redactSensitive(config.redis.url) } : undefined,
      aws: config.aws,
    });
  }

  return config;
}
