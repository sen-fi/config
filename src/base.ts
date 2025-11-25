/**
 * Base Configuration Module
 *
 * Shared configuration types, validation, and utilities for the Sen monorepo.
 * This provides a consistent, type-safe way to manage environment-dependent configuration
 * across all applications (mobile, agent, etc.)
 */

// ============================================================================
// Types
// ============================================================================

/**
 * Application identifier
 */
export type AppName = 'agent' | 'mobile';

/**
 * Environment identifier
 */
export type Environment = 'development' | 'staging' | 'production';

/**
 * Base configuration shared across all applications
 */
export interface BaseConfig {
  /** Application name */
  app: AppName;

  /** Current environment */
  environment: Environment;

  /** Agent backend base URL */
  agentUrl: string;

  /** Privy authentication */
  auth: {
    privyAppId: string;
    privyAppSecret?: string; // Only available server-side
  };

  /** Blockchain configuration */
  blockchain: {
    solanaRpcUrl: string;
    network: 'devnet' | 'mainnet-beta';
  };

  /** Feature flags */
  features: {
    teeAttestationEnabled: boolean;
  };
}

/**
 * Agent-specific configuration extensions
 */
export interface AgentConfig extends BaseConfig {
  app: 'agent';

  /** Server configuration */
  server: {
    port: number;
    host: string;
  };

  /** Database configuration */
  database: {
    url: string;
    encryptionEnabled: boolean;
  };

  /** Redis configuration */
  redis?: {
    url: string;
  };

  /** AWS configuration */
  aws?: {
    region: string;
    kmsKeyId?: string;
  };
}

/**
 * Mobile-specific configuration extensions
 */
export interface MobileConfig extends BaseConfig {
  app: 'mobile';

  /** AI service configuration */
  ai: {
    openaiApiKey: string;
    geminiApiKey?: string;
    preferredProvider: 'openai' | 'gemini';
  };

  /** Database configuration */
  database: {
    supabaseUrl: string;
    supabaseAnonKey: string;
  };

  /** Analytics configuration */
  analytics?: {
    posthogApiKey?: string;
    posthogHost?: string;
  };
}

/**
 * Union type of all application configs
 */
export type AppConfig = AgentConfig | MobileConfig;

// ============================================================================
// Environment Variable Helpers
// ============================================================================

/**
 * Get environment variable with fallback
 */
export function getEnv(key: string, defaultValue?: string): string | undefined {
  return process.env[key] ?? defaultValue;
}

/**
 * Get required environment variable (throws if missing)
 */
export function getRequiredEnv(key: string, context?: string): string {
  const value = getEnv(key);
  if (!value) {
    const contextMsg = context ? ` (${context})` : '';
    throw new Error(
      `Missing required environment variable: ${key}${contextMsg}\n` +
      `Please set it in your .env.local file.`
    );
  }
  return value;
}

/**
 * Get boolean environment variable
 */
export function getBooleanEnv(key: string, defaultValue: boolean = false): boolean {
  const value = getEnv(key);
  if (value === undefined) return defaultValue;
  return value === 'true' || value === '1';
}

/**
 * Get number environment variable
 */
export function getNumberEnv(key: string, defaultValue?: number): number | undefined {
  const value = getEnv(key);
  if (value === undefined) return defaultValue;
  const parsed = parseInt(value, 10);
  if (isNaN(parsed)) {
    throw new Error(`Environment variable ${key} must be a number, got: ${value}`);
  }
  return parsed;
}

// ============================================================================
// Validation
// ============================================================================

/**
 * Validate URL format
 */
export function validateUrl(url: string, name: string): void {
  try {
    new URL(url);
  } catch {
    throw new Error(`Invalid URL for ${name}: ${url}`);
  }
}

/**
 * Validate config object
 */
export function validateConfig(config: AppConfig): void {
  // Validate agent URL
  validateUrl(config.agentUrl, 'agentUrl');

  // Validate Privy app ID
  if (!config.auth.privyAppId) {
    throw new Error('Privy App ID is required');
  }

  // Validate Solana RPC URL
  validateUrl(config.blockchain.solanaRpcUrl, 'solanaRpcUrl');

  // App-specific validation
  if (config.app === 'agent') {
    if (config.server.port < 1 || config.server.port > 65535) {
      throw new Error(`Invalid port: ${config.server.port}`);
    }
    validateUrl(config.database.url, 'database.url');
  } else if (config.app === 'mobile') {
    if (!config.ai.openaiApiKey) {
      throw new Error('OpenAI API key is required for mobile app');
    }
    validateUrl(config.database.supabaseUrl, 'database.supabaseUrl');
  }
}

// ============================================================================
// Utilities
// ============================================================================

/**
 * Check if running in development
 */
export function isDevelopment(env: Environment): boolean {
  return env === 'development';
}

/**
 * Check if running in production
 */
export function isProduction(env: Environment): boolean {
  return env === 'production';
}

/**
 * Get environment from NODE_ENV
 */
export function getEnvironmentFromEnv(): Environment {
  const nodeEnv = getEnv('NODE_ENV', 'development');

  if (nodeEnv === 'production') return 'production';
  if (nodeEnv === 'staging') return 'staging';
  return 'development';
}

/**
 * Redact sensitive values for logging
 */
export function redactSensitive(value: string, showChars: number = 8): string {
  if (value.length <= showChars) return '***';
  return value.slice(0, showChars) + '...';
}
