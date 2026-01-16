import { ShadowWireClient } from '@radr/shadowwire';
import { Connection, PublicKey } from '@solana/web3.js';

/**
 * Privacy configuration for ShadowWire integration
 * Solana Privacy Hackathon 2026
 * 
 * IMPORTANT: This file should only be imported on the server side
 * ShadowWire's ZK proof generation requires Node.js 'fs' module
 */

// USD1 (World Liberty Financial) Devnet Mint Address
export const USD1_MINT_ADDRESS = process.env.USD1_MINT_ADDRESS || 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';
export const USD1_DECIMALS = parseInt(process.env.USD1_DECIMALS || '6');

// ShadowWire configuration
export const SHADOWWIRE_CONFIG = {
  network: process.env.SHADOWWIRE_NETWORK || 'devnet',
  apiUrl: process.env.SHADOWWIRE_API_URL || 'https://api.shadowwire.dev',
  apiKey: process.env.SHADOWWIRE_API_KEY,
  
  // Privacy settings for Bulletproofs
  privacy: {
    type: 'internal', // Use internal transfers for privacy
    hideAmount: true, // Enable Bulletproofs for amount hiding
    hideSender: true, // Hide sender identity
    hideRecipient: true, // Hide recipient identity
  },
};

// Initialize ShadowWire client
export const createShadowWireClient = (): ShadowWireClient => {
  return new ShadowWireClient({
    network: 'mainnet-beta', // ShadowWire only supports mainnet-beta
    debug: process.env.NODE_ENV === 'development',
  });
};

// USD1 token configuration
export const USD1_CONFIG = {
  mint: new PublicKey(USD1_MINT_ADDRESS),
  decimals: USD1_DECIMALS,
  symbol: 'USD1',
  name: 'USD1 (World Liberty Financial)',
};

// Provider wallet configuration
export const PROVIDER_WALLET = process.env.PROVIDER_WALLET_ADDRESS || '';

// ShadowWire privacy flow constants
export const PRIVACY_FLOW = {
  // Phase 1: Deposit to private pool
  DEPOSIT: 'deposit',
  // Phase 2: Private transfer with hidden amount
  PRIVATE_TRANSFER: 'private_transfer',
  // Phase 3: Complete
  COMPLETE: 'complete',
};

// Privacy transaction constants
export const PRIVACY_TX_CONFIG = {
  // ZK Proof generation timeout (ms)
  proofTimeout: parseInt(process.env.PRIVACY_TX_TIMEOUT || '30000'),
  
  // Maximum retry attempts for privacy transactions
  maxRetries: parseInt(process.env.PRIVACY_MAX_RETRIES || '3'),
  
  // Delay between retries (ms)
  retryDelay: parseInt(process.env.PRIVACY_RETRY_DELAY || '2000'),
  
  // Privacy fee in lamports
  privacyFee: 10000, // 0.00001 SOL
  
  // Bulletproofs generation time (ms) - for UI loading states
  bulletproofsGenTime: 3000, // 3 seconds average
  
  // Minimum amount for privacy transfer (lamports)
  minPrivacyAmount: 1000000, // 0.001 USD1
  
  // Audit key expiry (hours)
  auditKeyExpiryHours: parseInt(process.env.AUDIT_KEY_EXPIRY_HOURS || '24'),
};

export default {
  USD1_MINT_ADDRESS,
  SHADOWWIRE_CONFIG,
  createShadowWireClient,
  USD1_CONFIG,
  PRIVACY_FLOW,
  PRIVACY_TX_CONFIG,
};
