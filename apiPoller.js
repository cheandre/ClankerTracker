const clankerAPI = require('./clankerAPI');
const tokenStore = require('./tokenStore');

class APIPoller {
  constructor(pollIntervalMs = 300000, lookbackMinutes = 15) {
    this.pollIntervalMs = pollIntervalMs;
    this.lookbackMinutes = lookbackMinutes;
    this.pollingInterval = null;
    this.lastSeenTokenAddress = null;
  }

  async startPolling() {
    console.log('🚀 Starting Clanker API poller...');
    console.log(`   Polling interval: ${this.pollIntervalMs / 1000}s`);
    console.log(`   Lookback window: ${this.lookbackMinutes} minutes\n`);

    await this.initialFetch();

    this.pollingInterval = setInterval(async () => {
      await this.pollForNewTokens();
    }, this.pollIntervalMs);

    console.log('✅ API poller started successfully\n');
  }

  async initialFetch() {
    console.log('📊 Performing initial fetch...');
    try {
      const tokens = await clankerAPI.fetchRecentTokens(this.lookbackMinutes, {
        includeMarket: true,
        includeUser: false
      });

      if (tokens.length > 0) {
        this.lastSeenTokenAddress = tokens[0].contract_address;

        for (const token of tokens.reverse()) {
          this.processToken(token);
        }

        console.log(`✅ Initial fetch complete: ${tokens.length} tokens loaded\n`);
      } else {
        console.log('⚠️  No tokens found in initial fetch\n');
      }
    } catch (error) {
      console.error('❌ Error in initial fetch:', error.message);
    }
  }

  async pollForNewTokens() {
    try {
      console.log(`🔍 Polling for new tokens (looking back ${this.lookbackMinutes} minutes)...`);

      const tokens = await clankerAPI.fetchRecentTokens(this.lookbackMinutes, {
        includeMarket: true,
        includeUser: false
      });

      if (tokens.length === 0) {
        console.log('   No new tokens found\n');
        return;
      }

      let newTokenCount = 0;

      for (const token of tokens) {
        if (token.contract_address === this.lastSeenTokenAddress) {
          break;
        }

        this.processToken(token);
        newTokenCount++;
      }

      if (newTokenCount > 0) {
        this.lastSeenTokenAddress = tokens[0].contract_address;
        console.log(`✅ Found ${newTokenCount} new token(s)\n`);
      } else {
        console.log('   No new tokens since last poll\n');
      }

    } catch (error) {
      console.error('❌ Error polling for tokens:', error.message);
    }
  }

  processToken(token) {
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    console.log(`🆕 NEW TOKEN DETECTED`);
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    console.log(`Name:         ${token.name}`);
    console.log(`Symbol:       ${token.symbol}`);
    console.log(`Address:      ${token.contract_address}`);
    console.log(`Type:         ${token.type}`);
    console.log(`Pair:         ${token.pair}`);
    console.log(`Created:      ${new Date(token.created_at).toISOString()}`);

    if (token.related?.market) {
      console.log(`Price:        $${token.related.market.price || 'N/A'}`);
      console.log(`Market Cap:   $${token.related.market.market_cap || 'N/A'}`);
      console.log(`Liquidity:    $${token.related.market.liquidity || 'N/A'}`);
    }

    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`);

    tokenStore.addToken(token);
  }

  stopPolling() {
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
      this.pollingInterval = null;
    }
    console.log('🛑 API poller stopped');
  }
}

module.exports = APIPoller;
