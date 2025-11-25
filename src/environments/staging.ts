/**
 * Staging Environment Configuration
 *
 * Used for pre-production testing with AWS-deployed backend
 */

import type { Environment } from '../base';

export const environment: Environment = 'staging';

/**
 * Staging environment defaults
 */
export const defaults = {
  agentUrl: 'https://agent-staging.sen.app',
  blockchain: {
    solanaRpcUrl: 'https://api.devnet.solana.com',
    network: 'devnet' as const,
  },
  features: {
    teeAttestationEnabled: true,
  },
} as const;
