class TokenStore {
  constructor() {
    this.tokens = [];
  }

  addToken(tokenData) {
    const tokenEntry = {
      fetchedAt: new Date().toISOString(),
      ...tokenData
    };

    this.tokens.push(tokenEntry);
    console.log(`✅ Token added: ${tokenData.symbol} (${tokenData.contract_address})`);
  }

  getRecentTokens(minutes) {
    const cutoffTime = new Date(Date.now() - minutes * 60 * 1000);
    return this.tokens.filter(token => {
      const tokenTime = new Date(token.created_at || token.fetchedAt);
      return tokenTime > cutoffTime;
    });
  }

  getAllTokens() {
    return this.tokens;
  }

  getTokenCount() {
    return this.tokens.length;
  }

  getTokenByAddress(address) {
    return this.tokens.find(token =>
      token.contract_address?.toLowerCase() === address.toLowerCase()
    );
  }

  searchTokens(query) {
    const lowerQuery = query.toLowerCase();
    return this.tokens.filter(token =>
      token.name?.toLowerCase().includes(lowerQuery) ||
      token.symbol?.toLowerCase().includes(lowerQuery) ||
      token.contract_address?.toLowerCase().includes(lowerQuery)
    );
  }

  clearOldTokens(hours = 24) {
    const cutoffTime = new Date(Date.now() - hours * 60 * 60 * 1000);
    const initialCount = this.tokens.length;

    this.tokens = this.tokens.filter(token => {
      const tokenTime = new Date(token.created_at || token.fetchedAt);
      return tokenTime > cutoffTime;
    });

    const removedCount = initialCount - this.tokens.length;
    if (removedCount > 0) {
      console.log(`🗑️  Cleaned up ${removedCount} old tokens`);
    }
  }

  getStats() {
    const now = Date.now();
    const last15min = this.getRecentTokens(15).length;
    const last1hour = this.getRecentTokens(60).length;
    const last24hours = this.getRecentTokens(1440).length;

    const tokensWithMarket = this.tokens.filter(t => t.related?.market).length;

    return {
      total: this.tokens.length,
      last15min,
      last1hour,
      last24hours,
      withMarketData: tokensWithMarket
    };
  }
}

module.exports = new TokenStore();
