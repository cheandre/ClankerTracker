const { ethers } = require('ethers');
require('dotenv').config();

const V4_CONTRACT = '0xe85a59c628f7d27878aceb4bf3b35733630083a9';
const INFURA_URL = process.env.INFURA_URL_BASE;

async function checkEvents() {
  try {
    console.log('🔍 CHECKING ALL EVENTS FROM V4 CONTRACT\n');

    const provider = new ethers.JsonRpcProvider(INFURA_URL);
    const currentBlock = await provider.getBlockNumber();
    const fromBlock = currentBlock - 10000;

    console.log(`Scanning blocks ${fromBlock} to ${currentBlock}...\n`);

    const logs = await provider.getLogs({
      address: V4_CONTRACT,
      fromBlock: fromBlock,
      toBlock: currentBlock
    });

    console.log(`Found ${logs.length} total events\n`);

    if (logs.length > 0) {
      const signatures = {};

      logs.forEach(log => {
        const sig = log.topics[0];
        if (!signatures[sig]) {
          signatures[sig] = {
            count: 0,
            sampleBlock: log.blockNumber,
            sampleTx: log.transactionHash,
            topicsLength: log.topics.length,
            dataLength: log.data.length
          };
        }
        signatures[sig].count++;
      });

      console.log('📊 Event Signatures Found:\n');
      Object.entries(signatures).forEach(([sig, info]) => {
        console.log(`Event Signature: ${sig}`);
        console.log(`  Count: ${info.count}`);
        console.log(`  Topics: ${info.topicsLength}`);
        console.log(`  Sample TX: ${info.sampleTx}`);
        console.log(`  Sample Block: ${info.sampleBlock}\n`);
      });

      // Try to decode common event signatures
      console.log('🔎 Trying to match known patterns:\n');

      const knownEvents = [
        'TokenCreated(string,string,address,address,uint256,uint256,uint256)',
        'TokenDeployed(string,string,address,address,uint256)',
        'TokenCreated(address,string,string,uint256)',
        'Deploy(address,string,string)',
        'Created(address,address,uint256)'
      ];

      knownEvents.forEach(eventSig => {
        const hash = ethers.id(eventSig);
        const match = Object.keys(signatures).find(sig => sig === hash);
        if (match) {
          console.log(`✅ MATCH: ${eventSig}`);
          console.log(`   Hash: ${hash}`);
          console.log(`   Count: ${signatures[match].count}\n`);
        }
      });

    } else {
      console.log('⚠️  No events found in this block range');
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

checkEvents();
