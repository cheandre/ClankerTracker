const TokenStore = require('../tokenStore');

describe('Token Store', () => {
  beforeEach(() => {
    TokenStore.tokens = [];
  });

  test('should add token to store', () => {
    const tokenData = {
      contract_address: '0x1234567890123456789012345678901234567890',
      name: 'Test Token',
      symbol: 'TEST',
      type: 'clanker_v4',
      pair: 'WETH',
      created_at: new Date().toISOString(),
      description: 'Test token description'
    };

    TokenStore.addToken(tokenData);

    expect(TokenStore.getTokenCount()).toBe(1);
    const tokens = TokenStore.getAllTokens();
    expect(tokens[0].name).toBe('Test Token');
    expect(tokens[0].symbol).toBe('TEST');
    expect(tokens[0].contract_address).toBe(tokenData.contract_address);
    expect(tokens[0]).toHaveProperty('fetchedAt');
  });

  test('should retrieve recent tokens within time window', () => {
    const now = new Date();

    TokenStore.tokens.push({
      symbol: 'OLD',
      contract_address: '0x1111111111111111111111111111111111111111',
      created_at: new Date(now.getTime() - 20 * 60 * 1000).toISOString()
    });

    TokenStore.tokens.push({
      symbol: 'RECENT',
      contract_address: '0x3333333333333333333333333333333333333333',
      created_at: new Date(now.getTime() - 5 * 60 * 1000).toISOString()
    });

    const recent15min = TokenStore.getRecentTokens(15);

    expect(recent15min.length).toBe(1);
    expect(recent15min[0].symbol).toBe('RECENT');
  });

  test('should search tokens by name, symbol, or address', () => {
    TokenStore.tokens.push({
      name: 'Bitcoin',
      symbol: 'BTC',
      contract_address: '0x1111111111111111111111111111111111111111'
    });

    TokenStore.tokens.push({
      name: 'Ethereum',
      symbol: 'ETH',
      contract_address: '0x2222222222222222222222222222222222222222'
    });

    const results = TokenStore.searchTokens('bit');
    expect(results.length).toBe(1);
    expect(results[0].symbol).toBe('BTC');

    const addressResults = TokenStore.searchTokens('0x1111');
    expect(addressResults.length).toBe(1);
  });

  test('should get token by address', () => {
    TokenStore.tokens.push({
      name: 'Test',
      symbol: 'TST',
      contract_address: '0xaaBBccDDeeFF00112233445566778899aaBBccDD'
    });

    const token = TokenStore.getTokenByAddress('0xaabbccddeeff00112233445566778899aabbccdd');
    expect(token).toBeDefined();
    expect(token.symbol).toBe('TST');
  });

  test('should get stats', () => {
    const now = new Date();

    TokenStore.tokens.push({
      symbol: 'T1',
      created_at: new Date(now.getTime() - 10 * 60 * 1000).toISOString()
    });

    TokenStore.tokens.push({
      symbol: 'T2',
      created_at: new Date(now.getTime() - 30 * 60 * 1000).toISOString(),
      related: { market: { price: 1.5 } }
    });

    const stats = TokenStore.getStats();
    expect(stats.total).toBe(2);
    expect(stats.last15min).toBe(1);
    expect(stats.last1hour).toBe(2);
    expect(stats.withMarketData).toBe(1);
  });

  test('should clear old tokens', () => {
    const now = new Date();

    TokenStore.tokens.push({
      symbol: 'OLD',
      created_at: new Date(now.getTime() - 25 * 60 * 60 * 1000).toISOString()
    });

    TokenStore.tokens.push({
      symbol: 'RECENT',
      created_at: new Date(now.getTime() - 1 * 60 * 60 * 1000).toISOString()
    });

    expect(TokenStore.getTokenCount()).toBe(2);

    TokenStore.clearOldTokens(24);

    expect(TokenStore.getTokenCount()).toBe(1);
    expect(TokenStore.getAllTokens()[0].symbol).toBe('RECENT');
  });
});
