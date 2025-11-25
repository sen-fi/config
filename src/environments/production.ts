/**
 * Production Environment Configuration
 *
 * Used for live production deployment
 */

import type { Environment } from '../base';

export const environment: Environment = 'production';

/**
 * Production environment defaults
 */
export const defaults = {
  agentUrl: 'https://agent.sen.app',
  blockchain: {
    solanaRpcUrl: 'https://api.mainnet-beta.solana.com',
    network: 'mainnet-beta' as const,
  },
  features: {
    teeAttestationEnabled: true,
  },
} as const;
