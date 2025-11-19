const { ethers } = require('ethers');
const clankerFactoryABI = require('../clankerFactoryABI.json');
require('dotenv').config();

const CLANKER_FACTORY_ADDRESS = '0xe85a59c628f7d27878aceb4bf3b35733630083a9';
const INFURA_URL = process.env.INFURA_URL_BASE;

describe('Clanker Factory Event Listener', () => {
  let provider;
  let contract;

  beforeAll(() => {
    if (!INFURA_URL) {
      throw new Error('INFURA_URL_BASE not set in .env file');
    }
    provider = new ethers.JsonRpcProvider(INFURA_URL);
    contract = new ethers.Contract(
      CLANKER_FACTORY_ADDRESS,
      clankerFactoryABI,
      provider
    );
  });

  test('should connect to Base network', async () => {
    const network = await provider.getNetwork();
    expect(network.chainId).toBe(8453n);
  }, 30000);

  test('should fetch and parse TokenCreated events', async () => {
    const currentBlock = await provider.getBlockNumber();
    const fromBlock = currentBlock - 100000;

    const filter = contract.filters.TokenCreated();
    const events = await contract.queryFilter(filter, fromBlock, currentBlock);

    expect(events.length).toBeGreaterThanOrEqual(0);
    console.log(`\n✅ Found ${events.length} tokens in last ~100,000 blocks`);

    if (events.length > 0) {
      const firstEvent = events[0];

      expect(firstEvent.args.tokenName).toBeDefined();
      expect(typeof firstEvent.args.tokenName).toBe('string');

      expect(firstEvent.args.tokenSymbol).toBeDefined();
      expect(typeof firstEvent.args.tokenSymbol).toBe('string');

      expect(firstEvent.args.tokenAddress).toBeDefined();
      expect(firstEvent.args.tokenAddress).toMatch(/^0x[a-fA-F0-9]{40}$/);

      expect(firstEvent.args.tokenAdmin).toBeDefined();
      expect(firstEvent.args.tokenAdmin).toMatch(/^0x[a-fA-F0-9]{40}$/);

      expect(firstEvent.args.msgSender).toBeDefined();
      expect(firstEvent.args.msgSender).toMatch(/^0x[a-fA-F0-9]{40}$/);

      expect(firstEvent.args.pairedToken).toBeDefined();
      expect(firstEvent.args.pairedToken).toMatch(/^0x[a-fA-F0-9]{40}$/);

      expect(firstEvent.args.poolId).toBeDefined();

      expect(firstEvent.args.extensionsSupply).toBeDefined();
      expect(typeof firstEvent.args.extensionsSupply).toBe('bigint');

      expect(firstEvent.blockNumber).toBeDefined();
      expect(typeof firstEvent.blockNumber).toBe('number');
      expect(firstEvent.blockNumber).toBeGreaterThan(0);

      expect(firstEvent.transactionHash).toBeDefined();
      expect(firstEvent.transactionHash).toMatch(/^0x[a-fA-F0-9]{64}$/);

      console.log('\n📦 Sample Token Data:');
      console.log(`   Name: ${firstEvent.args.tokenName}`);
      console.log(`   Symbol: ${firstEvent.args.tokenSymbol}`);
      console.log(`   Address: ${firstEvent.args.tokenAddress}`);
      console.log(`   Admin: ${firstEvent.args.tokenAdmin}`);
      console.log(`   Sender: ${firstEvent.args.msgSender}`);
      console.log(`   Paired Token: ${firstEvent.args.pairedToken}`);
      console.log(`   Pool ID: ${firstEvent.args.poolId}`);
      console.log(`   Extensions Supply: ${firstEvent.args.extensionsSupply.toString()}`);
      console.log(`   Block: ${firstEvent.blockNumber}`);
      console.log(`   TX: ${firstEvent.transactionHash}`);
    } else {
      console.log('\n⚠️  No tokens found in this block range');
    }
  }, 60000);
});
