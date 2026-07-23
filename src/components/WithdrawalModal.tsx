import React, { useState } from 'react';
import { VendorWallet } from '../types';
import { DollarSign, Wallet, ArrowUpRight, CheckCircle2, AlertTriangle } from 'lucide-react';

interface WithdrawalModalProps {
  isOpen: boolean;
  onClose: () => void;
  wallet: VendorWallet;
  onRequestWithdrawal: (
    amount: number,
    paymentMethod: 'bKash' | 'Nagad' | 'Bank Transfer',
    accountDetails: string
  ) => void;
}

export const WithdrawalModal: React.FC<WithdrawalModalProps> = ({
  isOpen,
  onClose,
  wallet,
  onRequestWithdrawal,
}) => {
  const [amount, setAmount] = useState<number>(Math.min(wallet.availableBalance, 1000));
  const [paymentMethod, setPaymentMethod] = useState<'bKash' | 'Nagad' | 'Bank Transfer'>('bKash');
  const [accountDetails, setAccountDetails] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (amount <= 0) {
      setErrorMsg('Withdrawal amount must be greater than ৳0');
      return;
    }

    // Rule-6: Wallet balance cannot be negative
    if (amount > wallet.availableBalance) {
      setErrorMsg(`Cannot withdraw ৳${amount}. Available balance is ৳${wallet.availableBalance.toFixed(2)}`);
      return;
    }

    if (!accountDetails.trim()) {
      setErrorMsg('Please enter valid account details (e.g. Mobile number or Bank A/C)');
      return;
    }

    onRequestWithdrawal(Number(amount), paymentMethod, accountDetails.trim());
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-6 shadow-xl text-slate-900 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-purple-100 text-purple-700 rounded-xl">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Request Wallet Settlement</h3>
              <p className="text-[11px] text-slate-500">Submit payout request to DGHS Admin</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-lg">✕</button>
        </div>

        {/* Available Balance Box */}
        <div className="bg-gradient-to-br from-purple-50 to-indigo-50 border border-purple-200 rounded-2xl p-4 flex items-center justify-between">
          <div>
            <div className="text-[10px] text-purple-700 font-bold uppercase tracking-wider">Available Receivable Balance</div>
            <div className="text-2xl font-black text-purple-950 mt-0.5">৳{wallet.availableBalance.toFixed(2)}</div>
          </div>
          <span className="text-xs bg-purple-200 text-purple-800 font-bold px-2.5 py-1 rounded-full">
            No Fees
          </span>
        </div>

        {errorMsg && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs font-bold text-rose-700 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label className="block text-[10px] text-slate-500 mb-1 font-semibold">Withdrawal Amount (BDT)</label>
            <input
              type="number"
              min={100}
              max={wallet.availableBalance}
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              required
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-sm text-slate-900 font-bold focus:bg-white focus:border-purple-600"
            />
          </div>

          <div>
            <label className="block text-[10px] text-slate-500 mb-1 font-semibold">Payout Channel</label>
            <div className="grid grid-cols-3 gap-2">
              {(['bKash', 'Nagad', 'Bank Transfer'] as const).map((method) => (
                <button
                  type="button"
                  key={method}
                  onClick={() => setPaymentMethod(method)}
                  className={`p-2.5 rounded-xl border text-center font-bold text-xs transition ${
                    paymentMethod === method
                      ? 'bg-purple-600 text-white border-purple-600 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {method}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[10px] text-slate-500 mb-1 font-semibold">Account / Mobile Number</label>
            <input
              type="text"
              placeholder={paymentMethod === 'Bank Transfer' ? 'e.g. DBBL A/C 110-120-9988' : 'e.g. 01711-223344'}
              value={accountDetails}
              onChange={(e) => setAccountDetails(e.target.value)}
              required
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-900 focus:bg-white focus:border-purple-600 font-mono"
            />
          </div>

          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-[10px] text-slate-500">
            *Settlement payouts are audited and transferred by Admin within 24 business hours. Rule-6 guarantees wallet balance never drops below zero.
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-100 text-slate-600 rounded-xl font-semibold hover:bg-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={wallet.availableBalance <= 0}
              className="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl disabled:opacity-50 flex items-center gap-1.5 shadow-md"
            >
              <ArrowUpRight className="w-4 h-4" />
              <span>Submit Request</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
