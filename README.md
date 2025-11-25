# @sen/config

Shared configuration management for the Sen monorepo.

## Features

- ✅ **Type-safe** - Full TypeScript support with autocomplete
- ✅ **Centralized** - Single source of truth for environment config
- ✅ **Validated** - Runtime validation of required values
- ✅ **Environment-aware** - Built-in dev/staging/prod support
- ✅ **App-specific** - Tailored config for agent and mobile apps
- ✅ **Documented** - Self-documenting through TypeScript types

## Installation

```bash
# In your app directory (agent or mobile)
bun add @sen/config
```

## Usage

### Agent Application

```typescript
// agent/lib/config.ts
import { createAgentConfig } from '@sen/config';

export const config = createAgentConfig();

// Use throughout your app
console.log(`Server starting on port ${config.server.port}`);
console.log(`Connecting to ${config.agentUrl}`);
```

### Mobile Application

```typescript
// mobile/lib/config.ts
import { createMobileConfig } from '@sen/config';

export const config = createMobileConfig();

// Use throughout your app
const response = await fetch(`${config.agentUrl}/api/balance`);
```

## Environment Variables

### Shared (Both Apps)

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `EXPO_PUBLIC_AGENT_URL` | No | env-specific | Agent backend URL |
| `SOLANA_RPC_URL` | No | env-specific | Solana RPC endpoint |

### Agent Only

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `PORT` | No | 3001 | Server port |
| `PRIVY_APP_ID` | Yes | - | Privy authentication |
| `TURSO_DB_URL` | No | file:./data/sen-agent.db | Database URL |
| `REDIS_URL` | No | - | Redis connection string |
| `AWS_REGION` | No | - | AWS region |

### Mobile Only

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `EXPO_PUBLIC_PRIVY_APP_ID` | Yes | - | Privy authentication |
| `EXPO_PUBLIC_OPENAI_API_KEY` | Yes | - | OpenAI API key |
| `EXPO_PUBLIC_SUPABASE_URL` | Yes | - | Supabase project URL |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Yes | - | Supabase anon key |

## Environments

### Development

- Local agent at `http://localhost:3001`
- Solana Devnet
- TEE attestation disabled

### Staging

- Staging agent at `https://agent-staging.sen.app`
- Solana Devnet
- TEE attestation enabled

### Production

- Production agent at `https://agent.sen.app`
- Solana Mainnet
- TEE attestation enabled

## API

### `createAgentConfig(env?)`

Creates agent configuration. Environment defaults to `NODE_ENV`.

```typescript
const config = createAgentConfig('production');
```

### `createMobileConfig(env?)`

Creates mobile configuration. Environment defaults to `NODE_ENV`.

```typescript
const config = createMobileConfig('development');
```

### Utility Functions

```typescript
import { isDevelopment, isProduction, getEnv } from '@sen/config';

if (isDevelopment(config.environment)) {
  console.log('Debug mode enabled');
}

const customVar = getEnv('CUSTOM_VAR', 'default-value');
```

## Development

```bash
# Build the package
cd config
bun run build

# Watch mode for development
bun run dev

# Run tests
bun test
```

## Architecture

```
config/
├── src/
│   ├── base.ts           # Base types and utilities
│   ├── agent.ts          # Agent-specific config
│   ├── mobile.ts         # Mobile-specific config
│   ├── index.ts          # Public API
│   └── environments/
│       ├── development.ts
│       ├── staging.ts
│       └── production.ts
└── package.json
```

## Migration Guide

### From Direct Env Access

**Before:**
```typescript
const url = process.env.EXPO_PUBLIC_AGENT_URL || 'http://localhost:3000';
```

**After:**
```typescript
import { config } from './config';
const url = config.agentUrl;
```

### Benefits

- ✅ Type safety
- ✅ No more fallback logic scattered everywhere
- ✅ Centralized validation
- ✅ Environment-aware defaults

## License

MIT
