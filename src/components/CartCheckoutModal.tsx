import React, { useState } from 'react';
import { CartItem, District, MedicineOrder } from '../types';
import { ShoppingBag, X, Trash2, Plus, Minus, FileText, Upload, CheckCircle2, ShieldCheck, CreditCard, Banknote, AlertCircle } from 'lucide-react';

interface CartCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (medicineId: string, quantity: number) => void;
  onRemoveItem: (medicineId: string) => void;
  onClearCart: () => void;
  selectedDistrict: District;
  selectedThana: string;
  onPlaceOrder: (orderData: Partial<MedicineOrder>) => void;
}

export const CartCheckoutModal: React.FC<CartCheckoutModalProps> = ({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  selectedDistrict,
  selectedThana,
  onPlaceOrder,
}) => {
  const [customerName, setCustomerName] = useState('Tanvir Ahmed');
  const [customerPhone, setCustomerPhone] = useState('01711223344');
  const [deliveryAddress, setDeliveryAddress] = useState(`House 42, Road 7A, ${selectedThana}, ${selectedDistrict}`);
  const [paymentMethod, setPaymentMethod] = useState<'bKash' | 'Nagad' | 'Rocket' | 'Card' | 'COD'>('bKash');
  const [prescriptionFile, setPrescriptionFile] = useState<{ name: string; url: string } | null>(null);
  const [orderPlacedSuccess, setOrderPlacedSuccess] = useState(false);

  if (!isOpen) return null;

  const subtotal = cartItems.reduce((acc, item) => acc + item.medicine.price * item.quantity, 0);
  const discountTotal = cartItems.reduce(
    (acc, item) => acc + (item.medicine.price * (item.medicine.discountPercent / 100)) * item.quantity,
    0
  );
  const deliveryFee = cartItems.length > 0 ? 40 : 0; // 40 BDT standard district delivery fee
  const totalPrice = Math.max(0, subtotal - discountTotal + deliveryFee);

  const hasRxItem = cartItems.some((item) => item.medicine.requiresPrescription);

  const handlePrescriptionUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPrescriptionFile({
        name: file.name,
        url: URL.createObjectURL(file),
      });
    }
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (hasRxItem && !prescriptionFile) {
      alert('One or more medicines in your cart require a valid Doctor Prescription. Please upload prescription file to proceed.');
      return;
    }

    if (!cartItems.length) return;

    // Group items by pharmacy if needed, or create main order
    const pharmacyId = cartItems[0]?.medicine.pharmacyId || 'ph_1';
    const pharmacyName = cartItems[0]?.medicine.pharmacyName || 'District Health Pharmacy';

    const newOrderData: Partial<MedicineOrder> = {
      customerName,
      customerPhone,
      deliveryAddress,
      thana: selectedThana,
      district: selectedDistrict,
      pharmacyId,
      pharmacyName,
      items: [...cartItems],
      subtotal,
      discountTotal,
      deliveryFee,
      totalPrice,
      paymentMethod,
      paymentStatus: paymentMethod === 'COD' ? 'Pending COD' : 'Paid',
      prescriptionUrl: prescriptionFile?.url,
      prescriptionFileName: prescriptionFile?.name,
      status: 'Pending',
      createdAt: new Date().toLocaleString(),
      estimatedDeliveryMinutes: 25,
    };

    onPlaceOrder(newOrderData);
    setOrderPlacedSuccess(true);
    setTimeout(() => {
      setOrderPlacedSuccess(false);
      onClearCart();
      onClose();
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex justify-end">
      <div className="bg-white border-l border-slate-200 w-full max-w-lg h-full flex flex-col shadow-2xl text-slate-900 overflow-hidden animate-in slide-in-from-right duration-250">
        {/* Header */}
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Your Medicine Cart</h3>
              <p className="text-xs text-slate-500">{cartItems.length} items from {selectedDistrict} District Pharmacy</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        {orderPlacedSuccess ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
            <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mb-4 animate-bounce">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">Order Confirmed!</h3>
            <p className="text-xs text-slate-600 max-w-xs mb-4">
              Your order has been placed with the pharmacy in {selectedDistrict} ({selectedThana}). Est. Delivery: 25 mins.
            </p>
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs text-emerald-700 font-bold">
              Tracking status updated to: <span className="bg-amber-100 text-amber-800 px-2 py-0.5 rounded ml-1">Pending Pharmacy Accept</span>
            </div>
          </div>
        ) : cartItems.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-slate-500">
            <ShoppingBag className="w-16 h-16 text-slate-300 mb-3" />
            <p className="text-sm font-semibold text-slate-800">Your cart is empty</p>
            <p className="text-xs text-slate-500 max-w-xs mt-1">Browse available medicines in {selectedDistrict} and add them to your cart.</p>
          </div>
        ) : (
          <form onSubmit={handleCheckoutSubmit} className="flex-1 flex flex-col overflow-hidden">
            {/* Cart Items List */}
            <div className="p-4 flex-1 overflow-y-auto space-y-3 divide-y divide-slate-100">
              {cartItems.map((item) => (
                <div key={item.medicine.id} className="pt-3 first:pt-0 flex items-center justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-slate-900">{item.medicine.name}</span>
                      <span className="text-[10px] bg-slate-100 text-slate-700 px-1.5 py-0.2 rounded border border-slate-200">
                        {item.medicine.strength}
                      </span>
                      {item.medicine.requiresPrescription && (
                        <span className="text-[10px] bg-red-50 text-red-700 border border-red-200 px-1.5 py-0.2 rounded font-bold">
                          Rx Required
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {item.medicine.genericName} • {item.medicine.company}
                    </div>
                    <div className="text-xs font-semibold text-blue-600 mt-1">
                      ৳{item.medicine.price} <span className="text-[10px] text-slate-400 font-normal">per strip</span>
                    </div>
                  </div>

                  {/* Quantity controls */}
                  <div className="flex items-center gap-2">
                    <div className="flex items-center border border-slate-200 rounded-lg bg-slate-50 overflow-hidden">
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.medicine.id, item.quantity - 1)}
                        className="px-2 py-1 hover:bg-slate-200 text-slate-700"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2 text-xs font-bold text-slate-900">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.medicine.id, item.quantity + 1)}
                        className="px-2 py-1 hover:bg-slate-200 text-slate-700"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.medicine.id)}
                      className="text-slate-400 hover:text-red-600 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}

              {/* Prescription Upload Notice if Rx required */}
              {hasRxItem && (
                <div className="mt-4 p-3.5 bg-red-50 border border-red-200 rounded-xl space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-red-700">
                    <AlertCircle className="w-4 h-4 text-red-600" />
                    <span>Prescription Required for Rx Medicine</span>
                  </div>
                  <p className="text-[11px] text-slate-600">
                    Your cart contains prescription-restricted medicines. Under DGDA guidelines, please upload a clear doctor prescription photo.
                  </p>
                  <div className="pt-1">
                    <label className="cursor-pointer bg-red-100 hover:bg-red-200 text-red-800 border border-red-200 text-xs font-bold px-3 py-1.5 rounded-lg transition inline-flex items-center gap-1.5">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{prescriptionFile ? `Uploaded: ${prescriptionFile.name}` : 'Upload Prescription File'}</span>
                      <input type="file" accept="image/*,.pdf" onChange={handlePrescriptionUpload} className="hidden" />
                    </label>
                  </div>
                </div>
              )}

              {/* Customer Delivery Details */}
              <div className="mt-4 space-y-3 pt-3 border-t border-slate-100">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Delivery Details</h4>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] text-slate-500 mb-1 font-medium">Recipient Name</label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      required
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 focus:bg-white focus:border-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-500 mb-1 font-medium">Phone Number</label>
                    <input
                      type="text"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      required
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 focus:bg-white focus:border-blue-600"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 mb-1 font-medium">Address ({selectedThana}, {selectedDistrict})</label>
                  <input
                    type="text"
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 focus:bg-white focus:border-blue-600"
                  />
                </div>
              </div>

              {/* Payment Gateways */}
              <div className="mt-4 space-y-2 pt-3 border-t border-slate-100">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Payment Gateway</h4>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'bKash', name: 'bKash', bg: 'bg-pink-50 border-pink-200 text-pink-700' },
                    { id: 'Nagad', name: 'Nagad', bg: 'bg-orange-50 border-orange-200 text-orange-700' },
                    { id: 'Rocket', name: 'Rocket', bg: 'bg-purple-50 border-purple-200 text-purple-700' },
                    { id: 'Card', name: 'Credit/Debit Card', bg: 'bg-blue-50 border-blue-200 text-blue-700' },
                    { id: 'COD', name: 'Cash on Delivery', bg: 'bg-slate-50 border-slate-200 text-slate-800' },
                  ].map((gateway) => (
                    <button
                      key={gateway.id}
                      type="button"
                      onClick={() => setPaymentMethod(gateway.id as any)}
                      className={`p-2 rounded-xl border text-[11px] font-bold text-center transition ${
                        paymentMethod === gateway.id
                          ? 'border-blue-600 bg-blue-50 text-blue-700 ring-1 ring-blue-600'
                          : gateway.bg
                      }`}
                    >
                      {gateway.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Price Summary & Checkout Button */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 space-y-3">
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-500">
                  <span>Subtotal</span>
                  <span>৳{subtotal.toFixed(2)}</span>
                </div>
                {discountTotal > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Pharmacy Discount</span>
                    <span>-৳{discountTotal.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-500">
                  <span>District Rider Delivery Fee</span>
                  <span>৳{deliveryFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm font-bold text-slate-900 pt-2 border-t border-slate-200">
                  <span>Total Amount</span>
                  <span className="text-blue-600">৳{totalPrice.toFixed(2)}</span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl transition shadow-xs flex items-center justify-center gap-2"
              >
                <ShieldCheck className="w-5 h-5" />
                <span>Confirm Order via {paymentMethod} (৳{totalPrice.toFixed(0)})</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
