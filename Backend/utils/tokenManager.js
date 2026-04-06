// Secure token storage utility
class TokenManager {
  constructor() {
    this.tokens = new Map(); // In-memory store (use Redis in production)
    this.maxTokensPerUser = 5; // Limit tokens per user
  }

  // Store token with metadata
  storeToken(userId, token, deviceInfo = {}) {
    const userTokens = this.tokens.get(userId) || [];
    
    // Remove expired tokens
    const now = Date.now();
    const validTokens = userTokens.filter(t => t.expiresAt > now);
    
    // Check token limit
    if (validTokens.length >= this.maxTokensPerUser) {
      // Remove oldest token
      validTokens.shift();
    }
    
    const tokenData = {
      token,
      createdAt: now,
      expiresAt: now + (30 * 24 * 60 * 60 * 1000), // 30 days
      deviceInfo,
      lastUsed: now
    };
    
    validTokens.push(tokenData);
    this.tokens.set(userId, validTokens);
    
    return tokenData;
  }

  // Validate if token exists and is valid
  validateToken(userId, token) {
    const userTokens = this.tokens.get(userId);
    if (!userTokens) return false;
    
    const now = Date.now();
    const tokenData = userTokens.find(t => 
      t.token === token && t.expiresAt > now
    );
    
    if (tokenData) {
      tokenData.lastUsed = now;
      return true;
    }
    
    return false;
  }

  // Remove specific token
  removeToken(userId, token) {
    const userTokens = this.tokens.get(userId);
    if (!userTokens) return;
    
    const filteredTokens = userTokens.filter(t => t.token !== token);
    if (filteredTokens.length === 0) {
      this.tokens.delete(userId);
    } else {
      this.tokens.set(userId, filteredTokens);
    }
  }

  // Remove all tokens for user (logout all devices)
  removeAllTokens(userId) {
    this.tokens.delete(userId);
  }

  // Get user's active tokens
  getUserTokens(userId) {
    const userTokens = this.tokens.get(userId);
    if (!userTokens) return [];
    
    const now = Date.now();
    return userTokens
      .filter(t => t.expiresAt > now)
      .map(t => ({
        createdAt: t.createdAt,
        expiresAt: t.expiresAt,
        deviceInfo: t.deviceInfo,
        lastUsed: t.lastUsed
      }));
  }

  // Cleanup expired tokens (run periodically)
  cleanupExpired() {
    const now = Date.now();
    for (const [userId, tokens] of this.tokens.entries()) {
      const validTokens = tokens.filter(t => t.expiresAt > now);
      if (validTokens.length === 0) {
        this.tokens.delete(userId);
      } else {
        this.tokens.set(userId, validTokens);
      }
    }
  }
}

module.exports = new TokenManager();