'use client';

import React, { useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useQuery, useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { formatINR } from '@/lib/utils';
import {
  CreditCard,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Loader2,
  Lock,
  Building,
  Smartphone,
} from 'lucide-react';
import { toast } from 'sonner';

function PaymentSimulationContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId');

  const [paymentMode, setPaymentMode] = useState<'CARD' | 'UPI' | 'NETBANKING'>('CARD');
  const [isProcessing, setIsProcessing] = useState(false);
  const [cardNumber, setCardNumber] = useState('4532 •••• •••• 8821');
  const [expiry, setExpiry] = useState('08/29');
  const [cvv, setCvv] = useState('321');
  const [upiId, setUpiId] = useState('artisan.patron@upi');

  // Fetch order details
  const { data: order, isLoading, isError } = useQuery({
    queryKey: ['order-payment-details', orderId],
    queryFn: async () => {
      if (!orderId) return null;
      const res = await api.get(`/customer/orders/${orderId}`);
      return res.data.data;
    },
    enabled: Boolean(orderId),
  });

  const handleSimulateSuccess = async () => {
    setIsProcessing(true);
    try {
      // Simulate verification delay
      await new Promise((resolve) => setTimeout(resolve, 1000));
      toast.success('Payment simulation successful!');
      router.push(`/orders/success/${orderId}`);
    } catch (err: any) {
      toast.error('Payment simulation failed');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSimulateFailure = () => {
    toast.error('Simulation: Payment was declined by issuing bank (Demo).');
  };

  if (!orderId) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
        <h2 className="font-serif text-2xl font-bold text-deep-navy mb-2">No Order Reference Provided</h2>
        <p className="text-warm-stone text-sm mb-6">Return to your shopping bag or account to inspect active orders.</p>
        <Link href="/cart" className="px-5 py-2.5 bg-terracotta text-white rounded-md text-sm font-medium">
          View Shopping Bag
        </Link>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-terracotta" />
      </div>
    );
  }

  const totalAmount = order?.totalAmount || 0;

  return (
    <div className="bg-canvas min-h-screen py-12">
      <div className="max-w-xl mx-auto px-4 sm:px-6">
        {/* Academic Demo Banner */}
        <div className="mb-6 p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-amber-700 flex-shrink-0" />
          <span>
            <strong>BCA BCSP-064 Academic Simulation Gateway:</strong> No real bank transactions or monetary deductions occur here.
          </span>
        </div>

        <div className="bg-white rounded-2xl border border-border shadow-md overflow-hidden">
          {/* Header */}
          <div className="bg-deep-navy text-white p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs uppercase tracking-widest text-sand/80 font-medium">Craftora Pay Sim</span>
              <span className="text-xs font-mono bg-white/10 px-2.5 py-0.5 rounded text-white">Order #{orderId}</span>
            </div>
            <div className="flex items-baseline justify-between mt-3">
              <span className="text-sm text-sand/90">Amount Payable:</span>
              <span className="font-serif text-3xl font-bold text-sand font-mono">{formatINR(totalAmount)}</span>
            </div>
          </div>

          <div className="p-6">
            {/* Tabs */}
            <div className="flex border-b border-border mb-6">
              <button
                type="button"
                onClick={() => setPaymentMode('CARD')}
                className={`flex-1 py-3 text-xs font-semibold flex items-center justify-center gap-2 border-b-2 transition ${
                  paymentMode === 'CARD'
                    ? 'border-terracotta text-terracotta'
                    : 'border-transparent text-warm-stone hover:text-deep-navy'
                }`}
              >
                <CreditCard className="w-4 h-4" /> Card
              </button>
              <button
                type="button"
                onClick={() => setPaymentMode('UPI')}
                className={`flex-1 py-3 text-xs font-semibold flex items-center justify-center gap-2 border-b-2 transition ${
                  paymentMode === 'UPI'
                    ? 'border-terracotta text-terracotta'
                    : 'border-transparent text-warm-stone hover:text-deep-navy'
                }`}
              >
                <Smartphone className="w-4 h-4" /> UPI / QR
              </button>
              <button
                type="button"
                onClick={() => setPaymentMode('NETBANKING')}
                className={`flex-1 py-3 text-xs font-semibold flex items-center justify-center gap-2 border-b-2 transition ${
                  paymentMode === 'NETBANKING'
                    ? 'border-terracotta text-terracotta'
                    : 'border-transparent text-warm-stone hover:text-deep-navy'
                }`}
              >
                <Building className="w-4 h-4" /> Net Banking
              </button>
            </div>

            {/* Mode Content */}
            {paymentMode === 'CARD' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-deep-navy mb-1">Card Number</label>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    className="w-full text-sm font-mono px-3 py-2 border border-border rounded-lg bg-canvas focus:ring-1 focus:ring-terracotta focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-deep-navy mb-1">Expires End</label>
                    <input
                      type="text"
                      value={expiry}
                      onChange={(e) => setExpiry(e.target.value)}
                      className="w-full text-sm font-mono px-3 py-2 border border-border rounded-lg bg-canvas focus:ring-1 focus:ring-terracotta focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-deep-navy mb-1">CVV / CVC</label>
                    <input
                      type="password"
                      value={cvv}
                      onChange={(e) => setCvv(e.target.value)}
                      className="w-full text-sm font-mono px-3 py-2 border border-border rounded-lg bg-canvas focus:ring-1 focus:ring-terracotta focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {paymentMode === 'UPI' && (
              <div className="space-y-4 text-center py-2">
                <div className="w-32 h-32 mx-auto bg-sand/30 border border-border rounded-xl flex items-center justify-center p-3">
                  <div className="text-[10px] text-warm-stone font-mono">DEMO QR CODE</div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-deep-navy mb-1">Or Enter Virtual Payment Address (VPA)</label>
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    className="w-full text-sm font-mono px-3 py-2 border border-border rounded-lg bg-canvas focus:ring-1 focus:ring-terracotta focus:outline-none text-center"
                  />
                </div>
              </div>
            )}

            {paymentMode === 'NETBANKING' && (
              <div className="space-y-3">
                <label className="block text-xs font-medium text-deep-navy">Select Demo Bank</label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {['State Bank of India', 'HDFC Bank', 'ICICI Bank', 'Axis Bank'].map((b, i) => (
                    <div
                      key={b}
                      className={`p-3 border rounded-lg cursor-pointer transition ${
                        i === 0 ? 'border-terracotta bg-sand/20 font-semibold text-deep-navy' : 'border-border text-warm-stone'
                      }`}
                    >
                      {b}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="mt-8 space-y-3">
              <button
                type="button"
                onClick={handleSimulateSuccess}
                disabled={isProcessing}
                className="w-full py-3 px-4 bg-emerald-700 text-white font-medium text-sm rounded-lg hover:bg-emerald-800 transition shadow-sm flex items-center justify-center gap-2"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Authorizing Simulated Payment...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" /> Authorize Simulated Payment ({formatINR(totalAmount)})
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleSimulateFailure}
                disabled={isProcessing}
                className="w-full py-2.5 px-4 bg-white border border-rose-300 text-rose-700 font-medium text-xs rounded-lg hover:bg-rose-50 transition"
              >
                Simulate Payment Failure
              </button>
            </div>

            <div className="mt-6 pt-4 border-t border-border flex items-center justify-center gap-2 text-xs text-warm-stone">
              <Lock className="w-3.5 h-3.5 text-deep-navy" />
              <span>TLS 1.3 256-Bit Encrypted Sandbox Protocol</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PaymentSimulationPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-terracotta" />
        </div>
      }
    >
      <PaymentSimulationContent />
    </Suspense>
  );
}
