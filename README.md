# Clanker Tracker

Real-time tracking service for newly deployed Clanker tokens on Base blockchain.

## Features

- Monitors Clanker Factory contract for new token deployments
- Polls blockchain every 5 minutes for new tokens
- In-memory storage for fast retrieval
- REST API to query recent tokens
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

3. Configure your `.env`:
```env
INFURA_URL_BASE=https://base-mainnet.infura.io/v3/YOUR_INFURA_PROJECT_ID
API_PORT=3000
POLL_INTERVAL_MS=300000
```

## Usage

Start the tracker:
```bash
npm start
```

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

### Get Statistics
```bash
GET http://localhost:3000/stats
```

## Response Format

```json
{
  "count": 5,
  "minutes": 15,
  "tokens": [
    {
      "timestamp": "2025-01-19T12:00:00.000Z",
      "blockNumber": 12345678,
      "transactionHash": "0x...",
      "name": "Token Name",
      "symbol": "SYMBOL",
      "tokenAddress": "0x...",
      "deployer": "0x...",
      "supply": "1000000000000000000000000",
      "fid": "12345",
      "positionId": "67890"
    }
  ]
}
```

## Architecture

- `index.js` - Main entry point
- `eventListener.js` - Blockchain event polling
- `tokenStore.js` - In-memory token storage
- `api.js` - REST API server
- `clankerFactoryABI.json` - Contract ABI

## Configuration

- **INFURA_URL_BASE**: Your Infura endpoint for Base network
- **API_PORT**: Port for the API server (default: 3000)
- **POLL_INTERVAL_MS**: Polling interval in milliseconds (default: 300000 = 5 minutes)
