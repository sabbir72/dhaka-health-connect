import {
  CommissionRule,
  CommissionLedgerEntry,
  VendorWallet,
  MedicineOrder,
  NurseBooking,
  InstantNurseRequest
} from '../types';

export function calculateCommission(
  amount: number,
  rule?: CommissionRule
): {
  platformCommission: number;
  platformFee: number;
  vendorReceivable: number;
  rateUsed: number;
  typeUsed: 'Percentage' | 'Fixed Amount';
} {
  const rateUsed = rule ? rule.commissionRate : 15;
  const typeUsed = rule ? rule.commissionType : 'Percentage';
  const platformFee = rule ? rule.platformFee : 30;

  let platformCommission = 0;

  if (typeUsed === 'Percentage') {
    platformCommission = (amount * rateUsed) / 100;
  } else {
    platformCommission = Math.min(amount, rateUsed);
  }

  // 2 Decimal Precision Rounding (Rule-5)
  platformCommission = Math.round(platformCommission * 100) / 100;
  const vendorReceivable = Math.max(0, Math.round((amount - platformCommission) * 100) / 100);

  return {
    platformCommission,
    platformFee,
    vendorReceivable,
    rateUsed,
    typeUsed,
  };
}

/**
  * Process Commission for Completed Nurse Booking
  */
export function processNurseBookingCommission(
  booking: NurseBooking,
  activeRules: CommissionRule[]
): CommissionLedgerEntry | null {
  // Validation: Booking Status = Completed, Payment Status = Paid, Not Cancelled
  if (booking.status !== 'Completed' || booking.paymentStatus !== 'Paid') {
    return null;
  }

  const nurseRule = activeRules.find(
    (r) => r.serviceType === 'Nurse Service' && r.status === 'Active'
  );

  const calc = calculateCommission(booking.totalAmount, nurseRule);

  return {
    id: `CLEDG-NR-${booking.id}`,
    transactionType: 'Nurse Service',
    referenceId: booking.id,
    vendorId: booking.nurseId,
    vendorName: booking.nurseName,
    vendorType: 'Nurse',
    grossAmount: booking.totalAmount,
    commissionRateUsed: calc.rateUsed,
    commissionTypeUsed: calc.typeUsed,
    platformCommission: calc.platformCommission,
    platformFee: calc.platformFee,
    vendorReceivable: calc.vendorReceivable,
    status: 'Completed',
    createdAt: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
  };
}

/**
  * Process Commission for Delivered Pharmacy Order
  */
export function processPharmacyOrderCommission(
  order: MedicineOrder,
  activeRules: CommissionRule[]
): CommissionLedgerEntry | null {
  // Validation: Order Status = Delivered, Payment Status = Paid, Not Cancelled or Returned
  if (order.status !== 'Delivered' || (order.paymentStatus !== 'Paid' && order.paymentMethod !== 'COD')) {
    return null;
  }

  const pharmacyRule = activeRules.find(
    (r) => r.serviceType === 'Pharmacy Order' && r.status === 'Active'
  );

  // Commission is on subtotal (or totalPrice without delivery fee if delivery fee belongs to rider)
  const orderAmount = order.subtotal - order.discountTotal;
  const calc = calculateCommission(orderAmount, pharmacyRule);

  return {
    id: `CLEDG-PH-${order.id}`,
    transactionType: 'Pharmacy Order',
    referenceId: order.id,
    vendorId: order.pharmacyId,
    vendorName: order.pharmacyName,
    vendorType: 'Pharmacy',
    grossAmount: orderAmount,
    commissionRateUsed: calc.rateUsed,
    commissionTypeUsed: calc.typeUsed,
    platformCommission: calc.platformCommission,
    platformFee: calc.platformFee,
    vendorReceivable: calc.vendorReceivable,
    status: 'Completed',
    createdAt: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
  };
}

/**
  * Recalculate Vendor Wallet (Rule-6: Never negative balance)
  */
export function calculateVendorWallet(
  vendorId: string,
  vendorType: 'Nurse' | 'Pharmacy',
  vendorName: string,
  ledgerEntries: CommissionLedgerEntry[],
  settlements: { vendorId: string; amount: number; status: string }[]
): VendorWallet {
  const vendorLedger = ledgerEntries.filter(
    (e) => e.vendorId === vendorId && e.status === 'Completed'
  );

  const totalGrossSales = vendorLedger.reduce((acc, e) => acc + e.grossAmount, 0);
  const totalCommissionDeducted = vendorLedger.reduce((acc, e) => acc + e.platformCommission, 0);

  const vendorApprovedSettlements = settlements
    .filter((s) => s.vendorId === vendorId && s.status === 'Approved & Paid')
    .reduce((acc, s) => acc + s.amount, 0);

  const vendorPendingSettlements = settlements
    .filter((s) => s.vendorId === vendorId && s.status === 'Pending Admin Approval')
    .reduce((acc, s) => acc + s.amount, 0);

  const netEarned = totalGrossSales - totalCommissionDeducted;
  const rawAvailable = netEarned - vendorApprovedSettlements - vendorPendingSettlements;

  // Rule-6: Wallet Balance cannot be negative
  const availableBalance = Math.max(0, Math.round(rawAvailable * 100) / 100);

  return {
    vendorId,
    vendorType,
    vendorName,
    totalGrossSales: Math.round(totalGrossSales * 100) / 100,
    totalCommissionDeducted: Math.round(totalCommissionDeducted * 100) / 100,
    totalWithdrawn: Math.round(vendorApprovedSettlements * 100) / 100,
    pendingWithdrawal: Math.round(vendorPendingSettlements * 100) / 100,
    availableBalance,
  };
}
