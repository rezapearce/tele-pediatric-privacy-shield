'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { BulletproofsLoader } from '@/components/ui/bulletproofs-loader';
import { 
  Shield, 
  Lock, 
  Unlock, 
  CheckCircle, 
  Clock, 
  AlertCircle,
  FileText,
  Eye
} from 'lucide-react';
import { ESCROW_STATES } from '@/lib/constants';
import { 
  generateShieldedReceipt, 
  generatePrintableReceipt, 
  generateInsuranceClaimSummary,
  type EscrowDetails 
} from '@/lib/InsuranceReceiptGenerator';

interface EscrowPayment {
  id: string;
  escrowId: string;
  status: string;
  milestoneHash: string;
  amount: number;
  createdAt: string;
  expiresAt: string;
  providerWallet: string;
  auditKey?: string;
  txSignature?: string;
}

interface ShieldedPaymentTableProps {
  onStatsUpdate: (stats: any) => void;
}

export function ShieldedPaymentTable({ onStatsUpdate }: ShieldedPaymentTableProps) {
  const [payments, setPayments] = useState<EscrowPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPayment, setSelectedPayment] = useState<EscrowPayment | null>(null);
  const [releaseSecret, setReleaseSecret] = useState('');
  const [providerSignature, setProviderSignature] = useState('');
  const [isReleasing, setIsReleasing] = useState(false);
  const [showBulletproofsLoader, setShowBulletproofsLoader] = useState(false);

  // Fetch payments from API
  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      // In production, this would fetch from /api/privacy/transfer with provider filter
      // For now, we'll mock the data
      const mockPayments: EscrowPayment[] = [
        {
          id: '1',
          escrowId: 'escrow_abc123def456ghi789',
          status: ESCROW_STATES.LOCKED,
          milestoneHash: 'a1b2c3d4e5f6...',
          amount: 150.00,
          createdAt: new Date(Date.now() - 86400000).toISOString(),
          expiresAt: new Date(Date.now() + 6 * 86400000).toISOString(),
          providerWallet: 'provider_wallet_xyz123',
          auditKey: 'audit_key_mock_123'
        },
        {
          id: '2',
          escrowId: 'escrow_jkl012mno345pqr678',
          status: ESCROW_STATES.PENDING_VERIFICATION,
          milestoneHash: 'z9y8x7w6v5u4...',
          amount: 75.50,
          createdAt: new Date(Date.now() - 172800000).toISOString(),
          expiresAt: new Date(Date.now() + 5 * 86400000).toISOString(),
          providerWallet: 'provider_wallet_xyz123'
        },
        {
          id: '3',
          escrowId: 'escrow_stu789vwx012yz345',
          status: ESCROW_STATES.RELEASED,
          milestoneHash: 'f1e2d3c4b5a6...',
          amount: 200.00,
          createdAt: new Date(Date.now() - 259200000).toISOString(),
          expiresAt: new Date(Date.now() - 86400000).toISOString(),
          providerWallet: 'provider_wallet_xyz123',
          txSignature: 'release_tx_signature_789'
        }
      ];

      setPayments(mockPayments);
      updateStats(mockPayments);
    } catch (error) {
      console.error('Failed to fetch payments:', error);
      toast.error('Failed to load shielded payments');
    } finally {
      setLoading(false);
    }
  };

  const updateStats = (paymentData: EscrowPayment[]) => {
    const stats = {
      totalEscrows: paymentData.length,
      pendingRelease: paymentData.filter(p => 
        p.status === ESCROW_STATES.LOCKED || p.status === ESCROW_STATES.PENDING_VERIFICATION
      ).length,
      releasedToday: paymentData.filter(p => 
        p.status === ESCROW_STATES.RELEASED && 
        new Date(p.createdAt).toDateString() === new Date().toDateString()
      ).length,
      totalValue: paymentData.reduce((sum, p) => sum + p.amount, 0)
    };
    onStatsUpdate(stats);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case ESCROW_STATES.CREATED:
        return <Badge variant="secondary"><Clock className="w-3 h-3 mr-1" /> Created</Badge>;
      case ESCROW_STATES.LOCKED:
        return <Badge variant="default"><Lock className="w-3 h-3 mr-1" /> Locked</Badge>;
      case ESCROW_STATES.PENDING_VERIFICATION:
        return <Badge variant="warning"><AlertCircle className="w-3 h-3 mr-1" /> Pending</Badge>;
      case ESCROW_STATES.VERIFIED:
        return <Badge variant="info"><CheckCircle className="w-3 h-3 mr-1" /> Verified</Badge>;
      case ESCROW_STATES.RELEASED:
        return <Badge variant="success"><Unlock className="w-3 h-3 mr-1" /> Released</Badge>;
      case ESCROW_STATES.EXPIRED:
        return <Badge variant="destructive"><AlertCircle className="w-3 h-3 mr-1" /> Expired</Badge>;
      case ESCROW_STATES.REFUNDED:
        return <Badge variant="orange"><AlertCircle className="w-3 h-3 mr-1" /> Refunded</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const handleRelease = async () => {
    if (!selectedPayment || !releaseSecret || !providerSignature) {
      toast.error('Please fill in all required fields');
      return;
    }

    // Validate release secret format
    if (releaseSecret.length < 8) {
      toast.error('Release secret must be at least 8 characters long');
      return;
    }

    // Validate provider signature format
    if (providerSignature.length < 64) {
      toast.error('Provider signature must be at least 64 characters long');
      return;
    }

    setIsReleasing(true);
    setShowBulletproofsLoader(true);

    try {
      // Show Bulletproofs animation for 85ms ZK proof generation
      setTimeout(async () => {
        const response = await fetch('/api/escrow/release', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            escrowId: selectedPayment.escrowId,
            releaseSecret,
            providerSignature,
            providerWallet: selectedPayment.providerWallet
          }),
        });

        const result = await response.json();

        if (!response.ok) {
          // Handle specific error cases
          if (response.status === 403) {
            toast.error('Invalid release secret - milestone verification failed. Please check the secret provided by the patient.');
          } else if (response.status === 401) {
            toast.error('Invalid provider signature. Please ensure you are the designated provider for this escrow.');
          } else {
            toast.error(result.error || 'Failed to release payment');
          }
          return;
        }

        if (result.success) {
          toast.success(
            <div className="flex flex-col space-y-2">
              <div className="flex items-center gap-2">
                <span className="bg-green-100 text-green-800 text-xs font-medium px-2 py-1 rounded-full">
                  ✓ Payment Released
                </span>
              </div>
              <div className="text-sm">
                Shielded payment released successfully!
              </div>
              <a 
                href={`https://explorer.solana.com/tx/${result.txid}?cluster=devnet`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-800 underline text-xs flex items-center gap-1"
              >
                View Transaction →
              </a>
            </div>,
            {
              duration: 6000
            }
          );
          setSelectedPayment(null);
          setReleaseSecret('');
          setProviderSignature('');
          fetchPayments(); // Refresh the table
        } else {
          toast.error(result.error || 'Failed to release payment');
        }
      }, 3000); // Bulletproofs animation duration

    } catch (error) {
      console.error('Release failed:', error);
      toast.error('Network error occurred while releasing payment. Please try again.');
    } finally {
      setTimeout(() => {
        setIsReleasing(false);
        setShowBulletproofsLoader(false);
      }, 3500);
    }
  };

  const generateComplianceReceipt = (payment: EscrowPayment) => {
    if (!payment.auditKey) {
      toast.error('No audit key available for this transaction');
      return;
    }

    // Convert payment to EscrowDetails format
    const escrowDetails: EscrowDetails = {
      escrowId: payment.escrowId,
      amount: payment.amount,
      milestoneHash: payment.milestoneHash,
      createdAt: payment.createdAt,
      providerWallet: payment.providerWallet,
      status: payment.status,
      txSignature: payment.txSignature,
      auditKey: payment.auditKey
    };

    // Generate the compliance receipt
    const receipt = generateShieldedReceipt(escrowDetails, payment.auditKey);
    
    // Generate printable HTML receipt
    const printableReceipt = generatePrintableReceipt(escrowDetails, payment.auditKey);
    
    // Generate insurance claim summary
    const claimSummary = generateInsuranceClaimSummary(escrowDetails, payment.auditKey);

    // Log to console for development
    console.log('=== COMPLIANCE RECEIPT ===');
    console.log('JSON Format:', JSON.stringify(receipt, null, 2));
    console.log('\n=== INSURANCE CLAIM SUMMARY ===');
    console.log(claimSummary);
    console.log('\n=== PRINTABLE RECEIPT ===');
    console.log('HTML Length:', printableReceipt.length, 'characters');
    console.log('Receipt Number:', receipt.header.receipt_number);
    console.log('Audit Hash:', receipt.verification_proof.audit_hash);
    console.log('========================');

    // Create and download the printable receipt
    const blob = new Blob([printableReceipt], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `receipt_${receipt.header.receipt_number}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast.success(
      `Compliance receipt generated! Receipt #${receipt.header.receipt_number} downloaded.`,
      {
        duration: 5000,
        description: 'Check console for detailed receipt data'
      }
    );
  };

  const truncateEscrowId = (escrowId: string) => {
    return `${escrowId.substring(0, 8)}...${escrowId.substring(escrowId.length - 8)}`;
  };

  const truncateMilestoneHash = (hash: string) => {
    return `${hash.substring(0, 12)}...`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <Shield className="h-8 w-8 animate-pulse mx-auto mb-4 text-blue-600" />
          <p className="text-gray-600">Loading shielded payments...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Escrow ID</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Milestone</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Created</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {payments.map((payment) => (
            <TableRow key={payment.id}>
              <TableCell className="font-mono text-sm">
                {truncateEscrowId(payment.escrowId)}
              </TableCell>
              <TableCell>
                {getStatusBadge(payment.status)}
              </TableCell>
              <TableCell className="font-mono text-sm">
                {truncateMilestoneHash(payment.milestoneHash)}
              </TableCell>
              <TableCell className="font-semibold">
                ${payment.amount.toFixed(2)}
              </TableCell>
              <TableCell className="text-sm text-gray-600">
                {new Date(payment.createdAt).toLocaleDateString()}
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  {payment.status === ESCROW_STATES.LOCKED && (
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button 
                          size="sm" 
                          onClick={() => setSelectedPayment(payment)}
                          className="bg-blue-600 hover:bg-blue-700"
                        >
                          <Unlock className="w-4 h-4 mr-1" />
                          Verify & Release
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-md">
                        <DialogHeader>
                          <DialogTitle>Release Shielded Payment</DialogTitle>
                          <DialogDescription>
                            Enter the release secret provided by the patient to verify the milestone and release the payment.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <Label htmlFor="escrow-id">Escrow ID</Label>
                            <Input
                              id="escrow-id"
                              value={selectedPayment?.escrowId || ''}
                              readOnly
                              className="font-mono text-sm"
                            />
                          </div>
                          <div>
                            <Label htmlFor="release-secret">Release Secret</Label>
                            <Textarea
                              id="release-secret"
                              placeholder="Enter the release secret from patient..."
                              value={releaseSecret}
                              onChange={(e) => setReleaseSecret(e.target.value)}
                              className="font-mono text-sm"
                            />
                          </div>
                          <div>
                            <Label htmlFor="provider-signature">Provider Signature</Label>
                            <Textarea
                              id="provider-signature"
                              placeholder="Enter your Ed25519 signature..."
                              value={providerSignature}
                              onChange={(e) => setProviderSignature(e.target.value)}
                              className="font-mono text-sm"
                            />
                          </div>
                          <Button 
                            onClick={handleRelease} 
                            disabled={isReleasing || !releaseSecret || !providerSignature}
                            className="w-full"
                          >
                            {isReleasing ? 'Releasing...' : 'Release Payment'}
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                  )}
                  
                  {payment.status === ESCROW_STATES.RELEASED && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => generateComplianceReceipt(payment)}
                    >
                      <FileText className="w-4 h-4 mr-1" />
                      Compliance
                    </Button>
                  )}
                  
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      toast.info(`Escrow ID: ${payment.escrowId}`);
                    }}
                  >
                    <Eye className="w-4 h-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {payments.length === 0 && (
        <div className="text-center py-12">
          <Shield className="h-12 w-12 mx-auto mb-4 text-gray-400" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No shielded payments</h3>
          <p className="text-gray-600">No privacy-protected payments found.</p>
        </div>
      )}

      {/* Bulletproofs Loader Modal */}
      <BulletproofsLoader 
        isVisible={showBulletproofsLoader}
        duration={3000}
        onComplete={() => {
          console.log('Bulletproofs generation completed - processing release...');
        }}
      />
    </div>
  );
}
