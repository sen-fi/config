/**
 * @sen/config - Shared Configuration Management
 *
 * Centralized, type-safe configuration for the Sen monorepo.
 * Provides consistent environment management across all applications.
 *
 * @example
 * ```typescript
 * // In agent
 * import { createAgentConfig } from '@sen/config';
 * export const config = createAgentConfig();
 *
 * // In mobile
 * import { createMobileConfig } from '@sen/config';
 * export const config = createMobileConfig();
 * ```
 */

// Export types
export type {
  AppName,
  Environment,
  BaseConfig,
  AgentConfig,
  MobileConfig,
  AppConfig,
} from './base';

// Export utilities
export {
  getEnv,
  getRequiredEnv,
  getBooleanEnv,
  getNumberEnv,
  validateUrl,
  validateConfig,
  isDevelopment,
  isProduction,
  getEnvironmentFromEnv,
  redactSensitive,
} from './base';

// Export config creators
export { createAgentConfig } from './agent';
export { createMobileConfig } from './mobile';

// Export environment defaults (for testing/documentation)
export { defaults as developmentDefaults } from './environments/development';
export { defaults as stagingDefaults } from './environments/staging';
export { defaults as productionDefaults } from './environments/production';
