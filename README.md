# Clanker Tracker

Real-time tracking service for newly deployed Clanker tokens using the official Clanker API.

## Features

- Polls Clanker API every 5 minutes for new token deployments
- Automatic pagination to fetch all tokens in time window
- In-memory storage for fast retrieval
- Includes market data (price, liquidity, volume)
- REST API to query, search, and filter tokens
- Automatic cleanup of old token data (24h retention)

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file from template:
```bash
cp .env.example .env
```

3. Configure your `.env` (optional, defaults work fine):
```env
API_PORT=3000
POLL_INTERVAL_MS=300000
LOOKBACK_MINUTES=15
```

## Usage

Start the tracker:
```bash
npm start
```

The tracker will:
1. Fetch all tokens from the last 15 minutes on startup
2. Poll every 5 minutes for new tokens
3. Store full token data including market metrics
4. Expose REST API on port 3000

## API Endpoints

### Health Check
```bash
GET http://localhost:3000/health
```

### Get Recent Tokens
```bash
GET http://localhost:3000/tokens/recent/:minutes
```
Example: `GET http://localhost:3000/tokens/recent/15`

### Get All Tokens
```bash
GET http://localhost:3000/tokens/all
```

### Search Tokens
```bash
GET http://localhost:3000/tokens/search/:query
```
Example: `GET http://localhost:3000/tokens/search/bitcoin`

Searches by name, symbol, or contract address.

### Get Token by Address
```bash
GET http://localhost:3000/tokens/address/:address
```
Example: `GET http://localhost:3000/tokens/address/0x...`

### Get Statistics
```bash
GET http://localhost:3000/stats
```

Returns:
```json
{
  "total": 500,
  "last15min": 10,
  "last1hour": 45,
  "last24hours": 480,
  "withMarketData": 480
}
```

## Token Data Structure

Each token includes:

### Core Info
- `contract_address` - Token contract address
- `name` - Token name
- `symbol` - Token symbol/ticker
- `type` - Token type (clanker_v4, clanker_v3_1, etc.)
- `pair` - Paired token (WETH, DEGEN, etc.)
- `description` - Token description
- `img_url` - Token logo/image URL
- `created_at` - Token creation timestamp

### Market Data (if available)
- `related.market.price` - Current price in USD
- `related.market.market_cap` - Market capitalization
- `related.market.liquidity` - Pool liquidity
- `related.market.volume_24h` - 24h trading volume
- `related.market.price_change_24h` - 24h price change %

### Creator Info (if requested)
- `related.user` - Creator profile data

## Architecture

```
┌─────────────────┐
│  Clanker API    │
│  clanker.world  │
└────────┬────────┘
         │
         │ HTTP/Pagination
         ↓
┌─────────────────┐
│   clankerAPI    │  ← API client with auto-pagination
└────────┬────────┘
         │
         ↓
┌─────────────────┐
│   apiPoller     │  ← Polls every 5min, tracks last seen
└────────┬────────┘
         │
         ↓
┌─────────────────┐
│   tokenStore    │  ← In-memory storage
└────────┬────────┘
         │
         ↓
┌─────────────────┐
│   REST API      │  ← Express endpoints
└─────────────────┘
```

## Configuration

- **API_PORT**: Port for the REST API server (default: 3000)
- **POLL_INTERVAL_MS**: Polling interval in milliseconds (default: 300000 = 5 minutes)
- **LOOKBACK_MINUTES**: Time window to fetch on each poll (default: 15 minutes)

## Testing

Run tests:
```bash
npm test
```

Tests include:
- Clanker API client (fetch, pagination, search)
- Token store (add, query, search, cleanup)

## Why API-based?

vs. Direct blockchain monitoring:
- ✅ **Simpler** - No RPC provider, no event parsing
- ✅ **Richer data** - Market metrics, user profiles included
- ✅ **More reliable** - No rate limits, maintained by Clanker
- ✅ **Better features** - Built-in search, filtering, pagination
- ✅ **Lower latency** - Clanker indexes in real-time
