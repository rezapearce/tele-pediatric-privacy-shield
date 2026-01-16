// Escrow states for the state machine
export const ESCROW_STATES = {
  CREATED: 'created',
  LOCKED: 'locked', 
  PENDING_VERIFICATION: 'pending_verification',
  VERIFIED: 'verified',
  RELEASED: 'released',
  EXPIRED: 'expired',
  REFUNDED: 'refunded',
} as const;

export type EscrowState = typeof ESCROW_STATES[keyof typeof ESCROW_STATES];

// Privacy transaction constants
export const PRIVACY_TX_CONFIG = {
  // ZK Proof generation timeout (ms)
  proofTimeout: 30000,
  
  // Maximum retry attempts for privacy transactions
  maxRetries: 3,
  
  // Delay between retries (ms)
  retryDelay: 2000,
  
  // Privacy fee in lamports
  privacyFee: 10000, // 0.00001 SOL
  
  // Bulletproofs generation time (ms) - for UI loading states
  bulletproofsGenTime: 3000, // 3 seconds average
  
  // Minimum amount for privacy transfer (lamports)
  minPrivacyAmount: 1000000, // 0.001 USD1
};

// USD1 token configuration
export const USD1_CONFIG = {
  decimals: 6, // Standard SPL token decimals
  symbol: 'USD1',
  name: 'USD1 (World Liberty Financial)',
};
