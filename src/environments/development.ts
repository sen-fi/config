/**
 * Development Environment Configuration
 *
 * Used for local development with local agent backend
 */

import type { Environment } from '../base';

export const environment: Environment = 'development';

/**
 * Development environment defaults
 */
export const defaults = {
  agentUrl: 'http://localhost:3001',
  blockchain: {
    solanaRpcUrl: 'https://api.devnet.solana.com',
    network: 'devnet' as const,
  },
  features: {
    teeAttestationEnabled: false,
  },
} as const;
