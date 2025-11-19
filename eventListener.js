const { ethers } = require('ethers');
const clankerFactoryABI = require('./clankerFactoryABI.json');
const tokenStore = require('./tokenStore');

const CLANKER_FACTORY_ADDRESS = '0xe85a59c628f7d27878aceb4bf3b35733630083a9';

class EventListener {
  constructor(provider, pollIntervalMs = 15000) {
    this.provider = provider;
    this.contract = null;
    this.pollIntervalMs = pollIntervalMs;
    this.lastProcessedBlock = null;
    this.pollingInterval = null;
  }

  async startListening() {
    console.log('🚀 Starting Clanker Factory event listener...');

    this.contract = new ethers.Contract(
      CLANKER_FACTORY_ADDRESS,
      clankerFactoryABI,
      this.provider
    );

    await this.getCurrentBlock();
    this.startPolling();

    console.log('✅ Event listener started successfully');
  }

  async getCurrentBlock() {
    try {
      this.lastProcessedBlock = await this.provider.getBlockNumber();
      console.log(`📍 Starting from block: ${this.lastProcessedBlock}`);
    } catch (error) {
      console.error('❌ Error getting current block:', error.message);
    }
  }

  startPolling() {
    this.pollingInterval = setInterval(async () => {
      await this.pollForNewEvents();
    }, this.pollIntervalMs);

    console.log(`✅ Polling active (every ${this.pollIntervalMs / 1000}s)`);
  }

  async pollForNewEvents() {
    try {
      const currentBlock = await this.provider.getBlockNumber();

      if (currentBlock <= this.lastProcessedBlock) {
        return;
      }

      const fromBlock = this.lastProcessedBlock + 1;
      const toBlock = currentBlock;

      console.log(`🔍 Scanning blocks ${fromBlock} to ${toBlock}...`);

      const filter = this.contract.filters.TokenCreated();
      const events = await this.contract.queryFilter(filter, fromBlock, toBlock);

      if (events.length > 0) {
        console.log(`\n🎯 Found ${events.length} new token(s)!\n`);
      }

      for (const event of events) {
        await this.processTokenEvent({
          msgSender: event.args.msgSender,
          tokenAddress: event.args.tokenAddress,
          tokenAdmin: event.args.tokenAdmin,
          tokenImage: event.args.tokenImage,
          tokenName: event.args.tokenName,
          tokenSymbol: event.args.tokenSymbol,
          tokenMetadata: event.args.tokenMetadata,
          tokenContext: event.args.tokenContext,
          startingTick: event.args.startingTick,
          poolHook: event.args.poolHook,
          poolId: event.args.poolId,
          pairedToken: event.args.pairedToken,
          locker: event.args.locker,
          mevModule: event.args.mevModule,
          extensionsSupply: event.args.extensionsSupply.toString(),
          extensions: event.args.extensions,
          blockNumber: event.blockNumber,
          transactionHash: event.transactionHash
        });
      }

      this.lastProcessedBlock = currentBlock;

    } catch (error) {
      console.error('❌ Error polling for events:', error.message);
    }
  }

  async processTokenEvent(tokenData) {
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    console.log(`🆕 NEW TOKEN DETECTED`);
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    console.log(`Name:         ${tokenData.tokenName}`);
    console.log(`Symbol:       ${tokenData.tokenSymbol}`);
    console.log(`Address:      ${tokenData.tokenAddress}`);
    console.log(`Admin:        ${tokenData.tokenAdmin}`);
    console.log(`Sender:       ${tokenData.msgSender}`);
    console.log(`Paired Token: ${tokenData.pairedToken}`);
    console.log(`Pool ID:      ${tokenData.poolId}`);
    console.log(`Extensions:   ${tokenData.extensionsSupply}`);
    console.log(`Block:        ${tokenData.blockNumber}`);
    console.log(`TX:           ${tokenData.transactionHash}`);
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`);

    tokenStore.addToken(tokenData);
  }

  stopListening() {
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
      this.pollingInterval = null;
    }
    console.log('🛑 Event listener stopped');
  }
}

module.exports = EventListener;
