class TokenStore {
  constructor() {
    this.tokens = [];
  }

  addToken(tokenData) {
    const tokenEntry = {
      timestamp: new Date().toISOString(),
      blockNumber: tokenData.blockNumber,
      transactionHash: tokenData.transactionHash,
      msgSender: tokenData.msgSender,
      tokenAddress: tokenData.tokenAddress,
      tokenAdmin: tokenData.tokenAdmin,
      tokenImage: tokenData.tokenImage,
      tokenName: tokenData.tokenName,
      tokenSymbol: tokenData.tokenSymbol,
      tokenMetadata: tokenData.tokenMetadata,
      tokenContext: tokenData.tokenContext,
      startingTick: tokenData.startingTick,
      poolHook: tokenData.poolHook,
      poolId: tokenData.poolId,
      pairedToken: tokenData.pairedToken,
      locker: tokenData.locker,
      mevModule: tokenData.mevModule,
      extensionsSupply: tokenData.extensionsSupply,
      extensions: tokenData.extensions
    };

    this.tokens.push(tokenEntry);
    console.log(`✅ Token added: ${tokenData.tokenSymbol} (${tokenData.tokenAddress})`);
  }

  getRecentTokens(minutes) {
    const cutoffTime = new Date(Date.now() - minutes * 60 * 1000);
    return this.tokens.filter(token => new Date(token.timestamp) > cutoffTime);
  }

  getAllTokens() {
    return this.tokens;
  }

  getTokenCount() {
    return this.tokens.length;
  }

  clearOldTokens(hours = 24) {
    const cutoffTime = new Date(Date.now() - hours * 60 * 60 * 1000);
    const initialCount = this.tokens.length;
    this.tokens = this.tokens.filter(token => new Date(token.timestamp) > cutoffTime);
    const removedCount = initialCount - this.tokens.length;
    if (removedCount > 0) {
      console.log(`🗑️  Cleaned up ${removedCount} old tokens`);
    }
  }
}

module.exports = new TokenStore();
