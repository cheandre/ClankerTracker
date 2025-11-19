const { ethers } = require('ethers');
const clankerFactoryABI = require('./clankerFactoryABI.json');
require('dotenv').config();

const V4_CONTRACT = '0xe85a59c628f7d27878aceb4bf3b35733630083a9';
const OLD_CONTRACT = '0x375C15db32D28cEcdcAB5C03Ab889bf15cbD2c5E';
const INFURA_URL = process.env.INFURA_URL_BASE;

async function verifyContract() {
  try {
    console.log('🔍 VERIFYING CLANKER V4 CONTRACT\n');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    const provider = new ethers.JsonRpcProvider(INFURA_URL);
    const network = await provider.getNetwork();
    console.log(`Connected to chain ID: ${network.chainId}\n`);

    // Check both contracts
    for (const [name, address] of [['V4 (New)', V4_CONTRACT], ['Old', OLD_CONTRACT]]) {
      console.log(`\n📍 Checking ${name} Contract: ${address}`);
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

      const code = await provider.getCode(address);
      if (code === '0x') {
        console.log('❌ No contract found at this address\n');
        continue;
      }
      console.log('✅ Contract exists');

      const contract = new ethers.Contract(address, clankerFactoryABI, provider);
      const currentBlock = await provider.getBlockNumber();
      const fromBlock = currentBlock - 50000;

      console.log(`\n🔎 Scanning last 50,000 blocks (${fromBlock} to ${currentBlock})...`);

      const filter = contract.filters.TokenCreated();
      const events = await contract.queryFilter(filter, fromBlock, currentBlock);

      console.log(`✅ Found ${events.length} TokenCreated events\n`);

      if (events.length > 0) {
        console.log('📦 Most Recent Token:');
        const latest = events[events.length - 1];
        console.log(`   Name:     ${latest.args.tokenName}`);
        console.log(`   Symbol:   ${latest.args.tokenSymbol}`);
        console.log(`   Address:  ${latest.args.tokenAddress}`);
        console.log(`   Admin:    ${latest.args.tokenAdmin}`);
        console.log(`   Paired:   ${latest.args.pairedToken}`);
        console.log(`   Block:    ${latest.blockNumber}`);
        console.log(`   TX:       ${latest.transactionHash}`);

        const block = await provider.getBlock(latest.blockNumber);
        const timestamp = new Date(block.timestamp * 1000);
        const minutesAgo = Math.floor((Date.now() - timestamp.getTime()) / 60000);
        console.log(`   Time:     ${timestamp.toISOString()} (${minutesAgo} minutes ago)`);
      }
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

verifyContract();
