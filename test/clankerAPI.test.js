const clankerAPI = require('../clankerAPI');

describe('Clanker API Client', () => {
  test('should fetch recent tokens', async () => {
    const tokens = await clankerAPI.fetchRecentTokens(60);

    expect(Array.isArray(tokens)).toBe(true);

    if (tokens.length > 0) {
      const token = tokens[0];
      expect(token).toHaveProperty('contract_address');
      expect(token).toHaveProperty('name');
      expect(token).toHaveProperty('symbol');
      expect(token).toHaveProperty('created_at');

      console.log(`\n✅ Fetched ${tokens.length} tokens from last 60 minutes`);
      console.log(`\n📦 Sample Token:`);
      console.log(`   Name: ${token.name}`);
      console.log(`   Symbol: ${token.symbol}`);
      console.log(`   Address: ${token.contract_address}`);
      console.log(`   Type: ${token.type}`);
    } else {
      console.log('\n⚠️  No tokens found in last 60 minutes');
    }
  }, 30000);

  test('should search tokens', async () => {
    const tokens = await clankerAPI.searchTokens('test', { limit: 5 });

    expect(Array.isArray(tokens)).toBe(true);
    console.log(`\n✅ Search returned ${tokens.length} results`);
  }, 15000);
});
