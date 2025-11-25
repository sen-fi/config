/**
 * Mobile Configuration
 *
 * Configuration loader for the Sen Mobile React Native application
 */

import type { MobileConfig, Environment } from './base';
import {
  getEnv,
  getRequiredEnv,
  getBooleanEnv,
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
 * Create mobile configuration
 *
 * @param env - Environment to load config for (defaults to NODE_ENV)
 */
export function createMobileConfig(env?: Environment): MobileConfig {
  const environment = env ?? getEnvironmentFromEnv();
  const envDefaults = getEnvironmentDefaults(environment);

  const config: MobileConfig = {
    app: 'mobile',
    environment,

    // Agent URL (override defaults with env var if provided)
    agentUrl: getEnv('EXPO_PUBLIC_AGENT_URL') ?? envDefaults.agentUrl,

    // Authentication
    auth: {
      privyAppId: getRequiredEnv('EXPO_PUBLIC_PRIVY_APP_ID', 'mobile'),
    },

    // Blockchain
    blockchain: {
      solanaRpcUrl: getEnv('SOLANA_RPC_URL') ?? envDefaults.blockchain.solanaRpcUrl,
      network: envDefaults.blockchain.network,
    },

    // Feature flags
    features: {
      teeAttestationEnabled: getBooleanEnv(
        'EXPO_PUBLIC_TEE_ATTESTATION_ENABLED',
        envDefaults.features.teeAttestationEnabled
      ),
    },

    // AI Services
    ai: {
      openaiApiKey: getRequiredEnv('EXPO_PUBLIC_OPENAI_API_KEY', 'mobile'),
      geminiApiKey: getEnv('EXPO_PUBLIC_GEMINI_API_KEY'),
      preferredProvider: (getEnv('EXPO_PUBLIC_PREFERRED_AI_PROVIDER', 'openai') as 'openai' | 'gemini'),
    },

    // Database
    database: {
      supabaseUrl: getRequiredEnv('EXPO_PUBLIC_SUPABASE_URL', 'mobile'),
      supabaseAnonKey: getRequiredEnv('EXPO_PUBLIC_SUPABASE_ANON_KEY', 'mobile'),
    },

    // Analytics (optional)
    analytics: getEnv('POSTHOG_API_KEY')
      ? {
          posthogApiKey: getEnv('POSTHOG_API_KEY'),
          posthogHost: getEnv('POSTHOG_HOST', 'https://us.i.posthog.com'),
        }
      : undefined,
  };

  // Validate configuration
  validateConfig(config);

  // Log config in development (with sensitive values redacted)
  if (isDevelopment(environment)) {
    console.log('[Config:Mobile] Loaded:', {
      environment: config.environment,
      agentUrl: config.agentUrl,
      auth: {
        privyAppId: redactSensitive(config.auth.privyAppId),
      },
      blockchain: config.blockchain,
      features: config.features,
      ai: {
        openaiApiKey: redactSensitive(config.ai.openaiApiKey),
        geminiApiKey: config.ai.geminiApiKey ? redactSensitive(config.ai.geminiApiKey) : undefined,
        preferredProvider: config.ai.preferredProvider,
      },
      database: {
        supabaseUrl: config.database.supabaseUrl,
        supabaseAnonKey: redactSensitive(config.database.supabaseAnonKey),
      },
      analytics: config.analytics
        ? {
            posthogApiKey: config.analytics.posthogApiKey ? redactSensitive(config.analytics.posthogApiKey) : undefined,
            posthogHost: config.analytics.posthogHost,
          }
        : undefined,
    });
  }

  return config;
}
