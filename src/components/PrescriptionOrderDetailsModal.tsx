import React, { useState } from 'react';
import { PrescriptionRequest, PrescriptionQuotation } from '../types';
import {
  FileText,
  X,
  CheckCircle2,
  XCircle,
  Building2,
  Clock,
  ShieldCheck,
  AlertTriangle,
  Sparkles,
  CreditCard,
  DollarSign
} from 'lucide-react';

interface PrescriptionOrderDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  request: PrescriptionRequest | null;
  onAcceptQuotation: (requestId: string, paymentMethod: 'bKash' | 'Nagad' | 'COD' | 'Card') => void;
  onRejectQuotation: (requestId: string) => void;
}

export const PrescriptionOrderDetailsModal: React.FC<PrescriptionOrderDetailsModalProps> = ({
  isOpen,
  onClose,
  request,
  onAcceptQuotation,
  onRejectQuotation,
}) => {
  const [paymentMethod, setPaymentMethod] = useState<'bKash' | 'Nagad' | 'COD' | 'Card'>('bKash');
  const [isCheckoutStep, setIsCheckoutStep] = useState(false);

  if (!isOpen || !request) return null;

  const quote = request.quotation;

  const handleAccept = () => {
    onAcceptQuotation(request.id, paymentMethod);
    onClose();
  };

  const handleReject = () => {
    if (window.confirm('Are you sure you want to decline this pharmacy quotation?')) {
      onRejectQuotation(request.id);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-2xl w-full border border-slate-200 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-200 bg-slate-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white">Prescription Quotation Details</h3>
                <span className="text-[10px] font-bold bg-blue-500/30 text-blue-300 border border-blue-400/30 px-2 py-0.5 rounded uppercase">
                  {request.status}
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Review matched medicines, generic suggestions, & total cost from Pharmacy
              </p>
            </div>
          </div>

          <button onClick={onClose} className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 overflow-y-auto space-y-4 text-xs text-slate-800 flex-1">
          
          {/* Pharmacy Info Banner */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-sm">{quote?.pharmacyName || request.selectedPharmacyName || 'Pharmacy Quote'}</h4>
                <p className="text-[11px] text-slate-500">
                  ⚡ Est. Delivery: <strong className="text-slate-800">{quote?.estimatedDeliveryMinutes || 30} Mins</strong> • DGDA Verified Partner
                </p>
              </div>
            </div>

            <div className="text-right">
              <span className="text-[10px] text-slate-500 font-semibold uppercase block">Total Quotation</span>
              <strong className="text-lg font-extrabold text-blue-700">৳{quote?.totalPrice || 0}</strong>
            </div>
          </div>

          {!isCheckoutStep ? (
            <>
              {/* Itemized Medicine Matches */}
              <div className="space-y-2">
                <h4 className="font-bold text-slate-900 border-b border-slate-200 pb-1 text-xs">
                  Matched Medicines & Generic Suggestions ({quote?.items.length || 0} Items)
                </h4>

                <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-200">
                  {quote?.items.map((it, idx) => (
                    <div key={idx} className={`p-3 space-y-1.5 ${it.isAvailable ? 'bg-white' : 'bg-rose-50/30'}`}>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {it.isAvailable ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full border border-emerald-300">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Available
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-rose-100 text-rose-800 px-2 py-0.5 rounded-full border border-rose-300">
                              <XCircle className="w-3 h-3 text-rose-600" /> Out of Stock
                            </span>
                          )}
                          <strong className="text-slate-900 text-xs">{it.medicineName}</strong>
                        </div>

                        <span className="font-bold text-slate-900">
                          {it.isAvailable ? `৳${it.unitPrice} x ${it.quantity} = ৳${it.totalPrice}` : '৳0'}
                        </span>
                      </div>

                      <div className="text-[11px] text-slate-600">
                        Generic: <span className="font-semibold text-slate-800">{it.genericName}</span> ({it.strength})
                      </div>

                      {/* Generic Substitution Suggestion */}
                      {it.alternativeNotes && (
                        <div className="bg-amber-50 p-2 rounded-lg border border-amber-200 text-amber-950 font-medium text-[11px] flex items-start gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                          <div>
                            <strong className="text-amber-900">Pharmacist Alternative Suggestion:</strong> {it.alternativeNotes}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Price Breakdown */}
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Medicines Subtotal</span>
                  <span className="font-bold text-slate-900">৳{quote?.subtotal || 0}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Delivery Charge</span>
                  <span className="font-bold text-slate-900">৳{quote?.deliveryFee || 0}</span>
                </div>
                <div className="border-t border-slate-200 pt-1.5 flex justify-between font-bold text-sm text-slate-900">
                  <span>Grand Total</span>
                  <span className="text-blue-700 font-extrabold">৳{quote?.totalPrice || 0}</span>
                </div>
              </div>

              {quote?.notes && (
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-blue-950 text-xs">
                  <strong>Pharmacy Note:</strong> {quote.notes}
                </div>
              )}
            </>
          ) : (
            /* Checkout Step */
            <div className="space-y-4">
              <h4 className="font-bold text-slate-900 text-sm">Select Payment Method to Confirm Order</h4>

              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'bKash', label: 'bKash Online', desc: 'Instant 16% cashback', color: 'bg-pink-50 border-pink-300 text-pink-900' },
                  { id: 'Nagad', label: 'Nagad Wallet', desc: 'Instant confirmation', color: 'bg-orange-50 border-orange-300 text-orange-900' },
                  { id: 'COD', label: 'Cash on Delivery', desc: 'Pay when delivered', color: 'bg-emerald-50 border-emerald-300 text-emerald-900' },
                  { id: 'Card', label: 'Debit / Credit Card', desc: 'Visa, Mastercard', color: 'bg-blue-50 border-blue-300 text-blue-900' },
                ].map((pm) => (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => setPaymentMethod(pm.id as any)}
                    className={`p-3 rounded-xl border text-left font-bold transition ${
                      paymentMethod === pm.id
                        ? 'ring-2 ring-blue-600 shadow-2xs ' + pm.color
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <p className="font-bold text-xs">{pm.label}</p>
                    <p className="text-[10px] opacity-80 font-normal">{pm.desc}</p>
                  </button>
                ))}
              </div>

              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-900 text-xs flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>
                  By accepting this quotation, your medicine order will be dispatched immediately by <strong className="font-bold">{quote?.pharmacyName}</strong>.
                </span>
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between shrink-0">
          {!isCheckoutStep ? (
            <>
              <button
                onClick={handleReject}
                className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs rounded-xl transition"
              >
                Reject Quotation
              </button>

              <button
                onClick={() => setIsCheckoutStep(true)}
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl transition shadow-xs flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Accept Quotation (৳{quote?.totalPrice})</span>
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setIsCheckoutStep(false)}
                className="px-4 py-2 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-xs rounded-xl transition"
              >
                Back to Details
              </button>

              <button
                onClick={handleAccept}
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition shadow-xs flex items-center gap-2"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Pay ৳{quote?.totalPrice} & Place Order</span>
              </button>
            </>
          )}
        </div>

      </div>
    </div>
  );
};
