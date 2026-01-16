/**
 * API Route for ShadowWire Shielded Escrow
 * Handles client-side requests for shielded escrow operations
 * Updated to use escrow logic instead of direct transfers
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrivacyService, EscrowParams } from '@/lib/server/privacy-service';
import { createHash } from 'crypto';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      walletAddress, 
      amount, 
      providerWallet, 
      serviceAgreement, // Service agreement text for milestone hash generation
      expiryDays = 7 // Default 7 days expiry
    } = body;

    // Validate required parameters for escrow
    if (!walletAddress || !amount || !providerWallet || !serviceAgreement) {
      return NextResponse.json(
        { 
          error: 'Missing required parameters: walletAddress, amount, providerWallet, serviceAgreement' 
        },
        { status: 400 }
      );
    }

    // Validate amount
    if (typeof amount !== 'number' || amount <= 0) {
      return NextResponse.json(
        { error: 'Invalid amount: must be a positive number' },
        { status: 400 }
      );
    }

    // Validate provider wallet format
    if (typeof providerWallet !== 'string' || providerWallet.length < 32) {
      return NextResponse.json(
        { error: 'Invalid provider wallet address' },
        { status: 400 }
      );
    }

    // Generate milestone hash from service agreement
    const milestoneHash = createHash('sha256').update(serviceAgreement).digest('hex');
    console.log(`Generated milestone hash: ${milestoneHash.slice(0, 16)}...`);

    // Create escrow parameters
    const escrowParams: EscrowParams = {
      patientWallet: walletAddress,
      providerWallet,
      amount,
      milestoneHash,
      expiryDays
    };

    // Execute shielded escrow creation
    const privacyService = PrivacyService.getInstance();
    const result = await privacyService.createShieldedEscrow(escrowParams);

    if (result.success) {
      return NextResponse.json({
        success: true,
        escrowId: result.escrowId,
        escrowPda: result.escrowPda,
        txSignature: result.txSignature,
        auditKey: result.auditKey,
        milestoneHash,
        amount,
        providerWallet,
        expiresAt: Date.now() + (expiryDays * 24 * 60 * 60 * 1000),
        message: 'Shielded escrow created successfully. Funds are locked in PDA.'
      });
    } else {
      return NextResponse.json(
        { error: result.error || 'Shielded escrow creation failed' },
        { status: 500 }
      );
    }

  } catch (error) {
    console.error('Shielded escrow API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const walletAddress = searchParams.get('walletAddress');
    const escrowId = searchParams.get('escrowId');

    // Handle escrow status check
    if (escrowId) {
      const privacyService = PrivacyService.getInstance();
      const escrowStatus = await privacyService.getEscrowStatus(escrowId);
      
      return NextResponse.json({
        success: true,
        escrowId,
        status: escrowStatus
      });
    }

    // Handle wallet balance check (existing functionality)
    if (!walletAddress) {
      return NextResponse.json(
        { error: 'Missing walletAddress or escrowId parameter' },
        { status: 400 }
      );
    }

    const privacyService = PrivacyService.getInstance();
    const balance = await privacyService.getWalletBalance(walletAddress);

    return NextResponse.json({
      success: true,
      balance: {
        available: balance.available,
        deposited: balance.deposited,
      },
      error: balance.error,
    });

  } catch (error) {
    console.error('Privacy API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
