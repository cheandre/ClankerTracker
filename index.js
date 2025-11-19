const APIPoller = require('./apiPoller');
const { createAPI } = require('./api');
const tokenStore = require('./tokenStore');

require('dotenv').config();

const API_PORT = process.env.API_PORT || 3000;
const POLL_INTERVAL_MS = parseInt(process.env.POLL_INTERVAL_MS) || 300000;
const LOOKBACK_MINUTES = parseInt(process.env.LOOKBACK_MINUTES) || 15;

async function main() {
  try {
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('   CLANKER TRACKER (API-based)');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    const apiPoller = new APIPoller(POLL_INTERVAL_MS, LOOKBACK_MINUTES);
    await apiPoller.startPolling();

    console.log('');
    createAPI(API_PORT);

    setInterval(() => {
      tokenStore.clearOldTokens(24);
    }, 3600000);

    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('   System ready! Monitoring for new tokens...');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    process.on('SIGINT', () => {
      console.log('\n\n🛑 Shutting down gracefully...');
      apiPoller.stopPolling();
      process.exit(0);
    });

  } catch (error) {
    console.error('❌ Fatal error:', error.message);
    process.exit(1);
  }
}

main();
