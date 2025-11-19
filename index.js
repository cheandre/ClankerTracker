const { ethers } = require('ethers');
const EventListener = require('./eventListener');
const { createAPI } = require('./api');
const tokenStore = require('./tokenStore');

require('dotenv').config();

const INFURA_URL = process.env.INFURA_URL_BASE;
const API_PORT = process.env.API_PORT || 3000;
const POLL_INTERVAL_MS = parseInt(process.env.POLL_INTERVAL_MS) || 300000;

async function main() {
  try {
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('   CLANKER TRACKER');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    if (!INFURA_URL) {
      throw new Error('INFURA_URL_BASE not set in .env file');
    }

    const provider = new ethers.JsonRpcProvider(INFURA_URL);

    console.log('🔗 Connecting to Base network...');
    const network = await provider.getNetwork();
    console.log(`✅ Connected to chain ID: ${network.chainId}\n`);

    const eventListener = new EventListener(provider, POLL_INTERVAL_MS);
    await eventListener.startListening();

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
      eventListener.stopListening();
      process.exit(0);
    });

  } catch (error) {
    console.error('❌ Fatal error:', error.message);
    process.exit(1);
  }
}

main();
