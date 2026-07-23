import React, { useState } from 'react';
import { PrescriptionRequest, PrescriptionQuotation, PrescriptionQuotationItem, Medicine, Pharmacy } from '../types';
import {
  FileText,
  X,
  CheckCircle2,
  XCircle,
  Plus,
  Trash2,
  AlertTriangle,
  Send,
  Building2,
  Clock,
  DollarSign,
  Search,
  Sparkles,
  Info
} from 'lucide-react';

interface PrescriptionQuotationModalProps {
  isOpen: boolean;
  onClose: () => void;
  request: PrescriptionRequest | null;
  pharmacy: Pharmacy;
  pharmacyMedicines: Medicine[];
  onSubmitQuotation: (requestId: string, quotation: Omit<PrescriptionQuotation, 'id' | 'createdAt'>) => void;
}

export const PrescriptionQuotationModal: React.FC<PrescriptionQuotationModalProps> = ({
  isOpen,
  onClose,
  request,
  pharmacy,
  pharmacyMedicines,
  onSubmitQuotation,
}) => {
  if (!isOpen || !request) return null;

  // Initial quotation items from request special instructions or sample matches
  const [items, setItems] = useState<Omit<PrescriptionQuotationItem, 'id'>[]>([
    {
      medicineName: 'Napa Extend 665mg',
      genericName: 'Paracetamol',
      strength: '665 mg',
      quantity: 2,
      unitPrice: 2.5,
      totalPrice: 5.0,
      isAvailable: true,
      alternativeNotes: '',
    },
    {
      medicineName: 'Seclo 20mg Capsule',
      genericName: 'Omeprazole',
      strength: '20 mg',
      quantity: 1,
      unitPrice: 6.0,
      totalPrice: 6.0,
      isAvailable: true,
      alternativeNotes: '',
    },
    {
      medicineName: 'Cef-3 200mg Capsule',
      genericName: 'Cefixime',
      strength: '200 mg',
      quantity: 1,
      unitPrice: 35.0,
      totalPrice: 35.0,
      isAvailable: false,
      isAlternativeSuggested: true,
      alternativeNotes: 'Cef-3 Out of Stock -> Suggested Generic Alternative: Trijex 200mg at ৳32.0',
    }
  ]);

  const [deliveryFee, setDeliveryFee] = useState<number>(40);
  const [estimatedDeliveryMinutes, setEstimatedDeliveryMinutes] = useState<number>(35);
  const [pharmacyNotes, setPharmacyNotes] = useState('All medicines verified by A-Grade Licensed Pharmacist. Fast 35-min doorstep delivery.');
  const [searchQuery, setSearchQuery] = useState('');

  // BRD Rule-3 Check
  const calculateDaysOld = (pDateStr: string) => {
    if (!pDateStr) return 0;
    const pDate = new Date(pDateStr);
    const today = new Date();
    return Math.floor((today.getTime() - pDate.getTime()) / (1000 * 3600 * 24));
  };

  const daysOld = calculateDaysOld(request.prescriptionDate);
  const isExpired = daysOld > 30;

  const handleAddItemFromCatalog = (med: Medicine) => {
    setItems([
      ...items,
      {
        medicineId: med.id,
        medicineName: `${med.name} ${med.strength}`,
        genericName: med.genericName,
        strength: med.strength,
        quantity: 1,
        unitPrice: med.price,
        totalPrice: med.price,
        isAvailable: med.stock > 0,
      }
    ]);
  };

  const handleRemoveItem = (index: number) => {
    setItems(items.filter((_, idx) => idx !== index));
  };

  const handleUpdateItem = (index: number, field: keyof Omit<PrescriptionQuotationItem, 'id'>, value: any) => {
    const updated = [...items];
    const current = { ...updated[index], [field]: value };

    if (field === 'quantity' || field === 'unitPrice') {
      current.totalPrice = (current.quantity || 1) * (current.unitPrice || 0);
    }

    updated[index] = current;
    setItems(updated);
  };

  const subtotal = items.reduce((acc, it) => acc + (it.isAvailable ? it.totalPrice : 0), 0);
  const totalPrice = subtotal + Number(deliveryFee);

  const handleSendQuotation = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) {
      alert('Please add at least one medicine item to the quotation.');
      return;
    }

    onSubmitQuotation(request.id, {
      requestId: request.id,
      pharmacyId: pharmacy.id,
      pharmacyName: pharmacy.name,
      items: items.map((it, idx) => ({ ...it, id: `item_${idx}_${Date.now()}` })),
      subtotal,
      deliveryFee: Number(deliveryFee),
      totalPrice,
      estimatedDeliveryMinutes,
      notes: pharmacyNotes,
      status: 'Sent',
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-5xl w-full border border-slate-200 shadow-2xl flex flex-col max-h-[92vh] overflow-hidden">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-200 bg-slate-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white">Prepare Prescription Quotation</h3>
                <span className="text-[10px] font-bold bg-blue-500/30 text-blue-300 border border-blue-400/30 px-2 py-0.5 rounded">
                  {request.patientName}
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Match medicines from inventory, suggest generic alternatives, & calculate delivery cost
              </p>
            </div>
          </div>

          <button onClick={onClose} className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Split View */}
        <div className="flex flex-col lg:flex-row flex-1 overflow-hidden">
          
          {/* Left Column: Prescription Document Preview */}
          <div className="lg:w-1/3 bg-slate-100 p-4 border-r border-slate-200 flex flex-col space-y-3 overflow-y-auto shrink-0">
            <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs space-y-2 text-xs">
              <h4 className="font-bold text-slate-900 border-b border-slate-200 pb-1">Prescription Document Info</h4>
              <p>👤 Patient: <strong className="text-slate-900">{request.patientName}</strong> ({request.patientPhone})</p>
              <p>📍 Address: <span className="text-slate-700">{request.deliveryAddress}</span></p>
              <p>👨‍⚕️ Doctor: <strong className="text-slate-900">{request.doctorName || 'Not specified'}</strong></p>
              <p>📅 Date: <span className="text-slate-800">{request.prescriptionDate}</span></p>
              
              {/* BRD Rule 3 Status */}
              {isExpired ? (
                <div className="p-2 bg-rose-50 border border-rose-200 rounded-lg text-rose-800 font-bold text-[11px] flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>Rule-3 Alert: {daysOld} days old (Older than 30 days)</span>
                </div>
              ) : (
                <div className="p-2 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 font-bold text-[11px] flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Rule-3 Compliant (Valid)</span>
                </div>
              )}

              {request.specialInstructions && (
                <div className="p-2 bg-amber-50 border border-amber-200 rounded-lg text-amber-900 text-[11px]">
                  <strong>Patient Instructions:</strong> {request.specialInstructions}
                </div>
              )}
            </div>

            {/* Prescription File Preview */}
            <div className="bg-white p-2 rounded-xl border border-slate-200 flex-1 flex flex-col">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2 block px-1">Prescription Document:</span>
              <div className="rounded-lg overflow-hidden border border-slate-200 bg-slate-950 flex items-center justify-center flex-1 min-h-[220px]">
                <img
                  src={request.prescriptionUrl}
                  alt="Prescription"
                  className="max-h-[300px] w-auto object-contain hover:scale-105 transition duration-300 cursor-zoom-in"
                />
              </div>
            </div>
          </div>

          {/* Right Column: Quotation Items Builder */}
          <div className="lg:w-2/3 p-5 overflow-y-auto space-y-4 flex-1 text-xs text-slate-800">
            
            {/* Quick Add from Inventory */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 flex items-center gap-1.5">
                  <Search className="w-4 h-4 text-blue-600" />
                  <span>Search & Quick-Add from {pharmacy.name} Inventory</span>
                </span>
                <span className="text-[10px] text-slate-500">{pharmacyMedicines.length} Medicines Available</span>
              </div>

              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search medicine by name or generic (e.g. Napa, Omeprazole)..."
                className="w-full bg-white border border-slate-300 rounded-lg p-2 font-medium text-slate-900 focus:outline-none focus:border-blue-600 text-xs"
              />

              {searchQuery.length > 0 && (
                <div className="max-h-36 overflow-y-auto bg-white border border-slate-200 rounded-lg divide-y divide-slate-100 shadow-2xs">
                  {pharmacyMedicines
                    .filter((m) =>
                      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                      m.genericName.toLowerCase().includes(searchQuery.toLowerCase())
                    )
                    .map((m) => (
                      <div key={m.id} className="p-2 hover:bg-blue-50/50 flex items-center justify-between">
                        <div>
                          <strong className="text-slate-900">{m.name} {m.strength}</strong> ({m.genericName})
                          <span className="text-[10px] text-slate-500 block">Stock: {m.stock} • Price: ৳{m.price}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            handleAddItemFromCatalog(m);
                            setSearchQuery('');
                          }}
                          className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px] rounded-lg transition"
                        >
                          + Add Item
                        </button>
                      </div>
                    ))}
                </div>
              )}
            </div>

            {/* Quotation Items Table */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-slate-900 text-sm">Quotation Items ({items.length})</h4>
                <button
                  type="button"
                  onClick={() =>
                    setItems([
                      ...items,
                      {
                        medicineName: 'New Medicine Item',
                        genericName: 'Generic Name',
                        strength: '500 mg',
                        quantity: 1,
                        unitPrice: 10,
                        totalPrice: 10,
                        isAvailable: true,
                      },
                    ])
                  }
                  className="text-blue-700 hover:text-blue-800 font-bold text-xs flex items-center gap-1 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Custom Item</span>
                </button>
              </div>

              <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-200">
                {items.map((it, idx) => (
                  <div key={idx} className={`p-3 space-y-2 transition ${it.isAvailable ? 'bg-white' : 'bg-rose-50/40'}`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                        <input
                          type="text"
                          value={it.medicineName}
                          onChange={(e) => handleUpdateItem(idx, 'medicineName', e.target.value)}
                          className="font-bold text-slate-900 bg-slate-50 border border-slate-300 rounded-lg px-2 py-1 text-xs w-full"
                          placeholder="Medicine Name & Strength"
                        />
                      </div>

                      <div className="flex items-center gap-2">
                        {/* Availability Toggle */}
                        <button
                          type="button"
                          onClick={() => handleUpdateItem(idx, 'isAvailable', !it.isAvailable)}
                          className={`px-2.5 py-1 rounded-lg font-bold text-[11px] flex items-center gap-1 transition ${
                            it.isAvailable ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' : 'bg-rose-100 text-rose-800 border border-rose-300'
                          }`}
                        >
                          {it.isAvailable ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                          <span>{it.isAvailable ? 'Available' : 'Out of Stock'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleRemoveItem(idx)}
                          className="text-slate-400 hover:text-rose-600 p-1 rounded hover:bg-slate-100 transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      <div>
                        <span className="text-[10px] text-slate-500 font-semibold block">Generic Name</span>
                        <input
                          type="text"
                          value={it.genericName}
                          onChange={(e) => handleUpdateItem(idx, 'genericName', e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1 text-xs"
                        />
                      </div>

                      <div>
                        <span className="text-[10px] text-slate-500 font-semibold block">Qty</span>
                        <input
                          type="number"
                          min="1"
                          value={it.quantity}
                          onChange={(e) => handleUpdateItem(idx, 'quantity', parseInt(e.target.value, 10))}
                          className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1 text-xs font-bold"
                        />
                      </div>

                      <div>
                        <span className="text-[10px] text-slate-500 font-semibold block">Unit Price (৳)</span>
                        <input
                          type="number"
                          step="0.5"
                          value={it.unitPrice}
                          onChange={(e) => handleUpdateItem(idx, 'unitPrice', parseFloat(e.target.value))}
                          className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1 text-xs font-bold"
                        />
                      </div>

                      <div>
                        <span className="text-[10px] text-slate-500 font-semibold block">Total Price</span>
                        <span className="text-sm font-bold text-slate-900 block py-1">
                          ৳{it.isAvailable ? it.totalPrice : 0}
                        </span>
                      </div>
                    </div>

                    {/* Generic Alternative Suggestion Field */}
                    {!it.isAvailable && (
                      <div className="bg-amber-50 p-2 rounded-lg border border-amber-200 space-y-1">
                        <span className="text-[10px] font-bold text-amber-900 flex items-center gap-1">
                          <Sparkles className="w-3 h-3 text-amber-600" />
                          <span>Generic Alternative Substitution Suggestion:</span>
                        </span>
                        <input
                          type="text"
                          value={it.alternativeNotes || ''}
                          onChange={(e) => {
                            handleUpdateItem(idx, 'alternativeNotes', e.target.value);
                            handleUpdateItem(idx, 'isAlternativeSuggested', true);
                          }}
                          placeholder="e.g. Napa Out of Stock -> Suggested Ace 500mg available at ৳2.5"
                          className="w-full bg-white border border-amber-300 rounded px-2 py-1 text-xs font-medium text-slate-900"
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Pricing Summary & Delivery Charges */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Delivery Charge (৳)</label>
                  <input
                    type="number"
                    value={deliveryFee}
                    onChange={(e) => setDeliveryFee(Number(e.target.value))}
                    className="w-full bg-white border border-slate-300 rounded-xl p-2 font-bold text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Est. Delivery Time (Mins)</label>
                  <input
                    type="number"
                    value={estimatedDeliveryMinutes}
                    onChange={(e) => setEstimatedDeliveryMinutes(Number(e.target.value))}
                    className="w-full bg-white border border-slate-300 rounded-xl p-2 font-bold text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Pharmacist Note to Patient</label>
                <input
                  type="text"
                  value={pharmacyNotes}
                  onChange={(e) => setPharmacyNotes(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl p-2 font-medium text-slate-900"
                />
              </div>

              <div className="border-t border-slate-200 pt-2 flex items-center justify-between text-sm">
                <span className="font-bold text-slate-700">Subtotal: ৳{subtotal} + Delivery ৳{deliveryFee}</span>
                <span className="font-extrabold text-blue-700 text-lg">Total Quotation: ৳{totalPrice}</span>
              </div>
            </div>

          </div>

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-xs rounded-xl transition"
          >
            Cancel
          </button>

          <button
            onClick={handleSendQuotation}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl transition shadow-xs flex items-center gap-2"
          >
            <Send className="w-4 h-4" />
            <span>Send Quotation to Patient</span>
          </button>
        </div>

      </div>
    </div>
  );
};
