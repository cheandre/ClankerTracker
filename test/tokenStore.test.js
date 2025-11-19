const TokenStore = require('../tokenStore');

describe('Token Store', () => {
  beforeEach(() => {
    TokenStore.tokens = [];
  });

  test('should add token to store', () => {
    const tokenData = {
      msgSender: '0x1111111111111111111111111111111111111111',
      tokenAddress: '0x1234567890123456789012345678901234567890',
      tokenAdmin: '0x0987654321098765432109876543210987654321',
      tokenImage: 'https://example.com/image.png',
      tokenName: 'Test Token',
      tokenSymbol: 'TEST',
      tokenMetadata: '{"description": "test"}',
      tokenContext: 'test context',
      startingTick: 0,
      poolHook: '0x2222222222222222222222222222222222222222',
      poolId: '0x3333333333333333333333333333333333333333333333333333333333333333',
      pairedToken: '0x4444444444444444444444444444444444444444',
      locker: '0x5555555555555555555555555555555555555555',
      mevModule: '0x6666666666666666666666666666666666666666',
      extensionsSupply: '1000000000000000000000000',
      extensions: [],
      blockNumber: 123456,
      transactionHash: '0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890'
    };

    TokenStore.addToken(tokenData);

    expect(TokenStore.getTokenCount()).toBe(1);
    const tokens = TokenStore.getAllTokens();
    expect(tokens[0].tokenName).toBe('Test Token');
    expect(tokens[0].tokenSymbol).toBe('TEST');
    expect(tokens[0].tokenAddress).toBe(tokenData.tokenAddress);
  });

  test('should retrieve recent tokens within time window', () => {
    const now = new Date();

    TokenStore.tokens.push({
      tokenSymbol: 'OLD',
      tokenName: 'Old Token',
      tokenAddress: '0x1111111111111111111111111111111111111111',
      timestamp: new Date(now.getTime() - 20 * 60 * 1000).toISOString()
    });

    TokenStore.tokens.push({
      tokenSymbol: 'RECENT',
      tokenName: 'Recent Token',
      tokenAddress: '0x3333333333333333333333333333333333333333',
      timestamp: new Date(now.getTime() - 5 * 60 * 1000).toISOString()
    });

    const recent15min = TokenStore.getRecentTokens(15);

    expect(recent15min.length).toBe(1);
    expect(recent15min[0].tokenSymbol).toBe('RECENT');
  });

  test('should return empty array when no recent tokens', () => {
    const now = new Date();

    TokenStore.tokens.push({
      tokenSymbol: 'OLD',
      tokenAddress: '0x1111111111111111111111111111111111111111',
      timestamp: new Date(now.getTime() - 30 * 60 * 1000).toISOString()
    });

    const recent15min = TokenStore.getRecentTokens(15);
    expect(recent15min.length).toBe(0);
  });

  test('should clear old tokens', () => {
    const now = new Date();

    TokenStore.tokens.push({
      tokenSymbol: 'OLD',
      tokenAddress: '0x1111111111111111111111111111111111111111',
      timestamp: new Date(now.getTime() - 25 * 60 * 60 * 1000).toISOString()
    });

    TokenStore.tokens.push({
      tokenSymbol: 'RECENT',
      tokenAddress: '0x3333333333333333333333333333333333333333',
      timestamp: new Date(now.getTime() - 1 * 60 * 60 * 1000).toISOString()
    });

    expect(TokenStore.getTokenCount()).toBe(2);

    TokenStore.clearOldTokens(24);

    expect(TokenStore.getTokenCount()).toBe(1);
    expect(TokenStore.getAllTokens()[0].tokenSymbol).toBe('RECENT');
  });
});
