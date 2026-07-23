export type UserRole = 'customer' | 'pharmacy' | 'nurse' | 'admin' | 'superadmin';

export type District = 'Dhaka' | 'Chittagong' | 'Sylhet' | 'Rajshahi' | 'Khulna' | 'Barishal' | 'Rangpur' | 'Mymensingh';

export type ThanaDhaka = 'Dhanmondi' | 'Gulshan' | 'Mirpur' | 'Uttara' | 'Mohammadpur' | 'Savar' | 'Keraniganj' | 'Old Dhaka' | 'Badda' | 'Tejgaon';

export type NurseServiceType =
  | 'Injection'
  | 'Saline Push'
  | 'Blood Pressure'
  | 'Blood Sugar Test'
  | 'Dressing'
  | 'Catheter Care'
  | 'Elderly Care'
  | 'Home Visit'
  | 'Baby Care'
  | 'Post Operation Care'
  | 'ICU Support (Home)';

export type MedicineCategory =
  | 'Painkiller'
  | 'Antibiotic'
  | 'Gastric / Antacid'
  | 'Diabetes'
  | 'Heart & BP'
  | 'Vitamin & Supplement'
  | 'Baby Care'
  | 'First Aid & Surgical'
  | 'Respiratory & Cold';

export interface Medicine {
  id: string;
  pharmacyId: string;
  pharmacyName: string;
  name: string;
  genericName: string;
  brandName?: string;
  company: string; // Manufacturer
  strength: string; // e.g. "500 mg"
  dosageForm?: 'Tablet' | 'Capsule' | 'Syrup' | 'Injection' | 'Ointment' | 'Eye Drops' | 'Suspension' | 'Inhaler' | 'Surgical' | 'Other';
  category: MedicineCategory;
  price: number; // Unit Price in BDT
  discountPercent: number;
  stock: number; // Stock Quantity
  expiryDate: string; // YYYY-MM-DD
  batchNumber?: string;
  requiresPrescription: boolean;
  vatTax?: number;
  isDiscontinued?: boolean;
  image?: string;
  isBlocked?: boolean;
}

export interface BulkUploadLog {
  id: string;
  pharmacyId: string;
  pharmacyName: string;
  fileName: string;
  fileType: 'Excel (.xlsx)' | 'CSV (.csv)';
  uploadDate: string;
  totalRows: number;
  successCount: number;
  errorCount: number;
  status: 'Completed' | 'Completed with Errors' | 'Failed';
  errorReportUrl?: string;
  errorsList?: { row: number; medicineName: string; error: string }[];
}

export interface PrescriptionQuotationItem {
  id: string;
  medicineId?: string;
  medicineName: string;
  genericName: string;
  strength: string;
  dosageForm?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  isAvailable: boolean;
  isAlternativeSuggested?: boolean;
  alternativeNotes?: string;
}

export interface PrescriptionQuotation {
  id: string;
  requestId: string;
  pharmacyId: string;
  pharmacyName: string;
  items: PrescriptionQuotationItem[];
  subtotal: number;
  deliveryFee: number;
  totalPrice: number;
  estimatedDeliveryMinutes: number;
  notes?: string;
  createdAt: string;
  status: 'Draft' | 'Sent' | 'Accepted' | 'Rejected';
}

export interface PrescriptionRequest {
  id: string;
  patientName: string;
  patientPhone: string;
  deliveryAddress: string;
  thana: string;
  district: District;
  prescriptionUrl: string;
  prescriptionFileName: string;
  prescriptionDate: string; // YYYY-MM-DD (Used for 30-day validity check)
  doctorName?: string;
  specialInstructions?: string;
  selectedPharmacyId: string; // 'all' for nearby broadcast or specific pharmacy ID
  selectedPharmacyName?: string;
  createdAt: string;
  status: 'Pending' | 'Quoted' | 'Accepted' | 'Rejected' | 'Pending Review' | 'Quotation Received' | 'Quotation Accepted' | 'Quotation Rejected' | 'Delivered' | 'Cancelled';
  quotation?: PrescriptionQuotation;
}

export interface Pharmacy {
  id: string;
  name: string;
  logo: string;
  address: string;
  thana: string;
  district: District;
  distanceKm: number;
  contact: string;
  openingHours: string;
  licenseNo: string;
  status: 'pending' | 'approved' | 'rejected' | 'suspended';
  rating: number;
  totalReviews: number;
  lat: number;
  lng: number;
  isFollowed?: boolean;
}

export interface NurseScheduleSlot {
  day: string; // 'Monday', 'Tuesday', etc.
  slots: string[]; // e.g. ['08:00 AM - 09:00 AM', '09:00 AM - 10:00 AM', ...]
  isClosed?: boolean;
}

export interface NurseAvailabilityConfig {
  workingDays: string[]; // ['Monday', 'Tuesday', ...]
  startTime: string; // '08:00 AM'
  endTime: string; // '08:00 PM'
  breakStartTime?: string; // '01:00 PM'
  breakEndTime?: string; // '02:00 PM'
  slotDurationMinutes: number; // 60
  maxDailyBookings: number; // 5
  manualBlockedSlots?: Record<string, string[]>; // { '2026-07-23': ['02:00 PM - 03:00 PM'] }
}

export interface Nurse {
  id: string;
  name: string;
  gender: 'Male' | 'Female';
  photo: string;
  nidNo: string;
  licenseNo: string;
  experienceYears: number;
  specialization: string;
  services: NurseServiceType[];
  hourlyRate: number; // in BDT
  thana: string;
  district: District;
  distanceKm: number;
  rating: number;
  totalReviews: number;
  status: 'pending' | 'approved' | 'rejected' | 'suspended';
  isOnline?: boolean;
  isAvailable?: boolean;
  schedule: NurseScheduleSlot[];
  availabilityConfig?: NurseAvailabilityConfig;
}

export type MedicineOrderStatus = 'Pending' | 'Accepted' | 'Packed' | 'Out for Delivery' | 'Delivered' | 'Cancelled';

export type NurseBookingStatus = 'Pending' | 'Accepted' | 'On the Way' | 'In Service' | 'Completed' | 'Cancelled';

export interface InstantNurseOffer {
  id: string;
  requestId: string;
  nurseId: string;
  nurseName: string;
  nursePhoto: string;
  nurseRating: number;
  nurseExperience: number;
  distanceKm: number;
  serviceCharge: number;
  estimatedArrivalTime: string; // e.g. "15-20 Mins"
  message?: string;
  createdAt: string;
}

export interface InstantNurseRequest {
  id: string;
  patientName: string;
  patientPhone: string;
  patientAge?: number;
  patientGender?: 'Male' | 'Female' | 'Other';
  serviceCategory: NurseServiceType;
  problemDescription: string;
  lat: number;
  lng: number;
  fullAddress: string;
  district: District;
  thana: string;
  prescriptionUrl?: string;
  prescriptionFileName?: string;
  medicalReportUrl?: string;
  imageUrl?: string;
  voiceNoteUrl?: string;
  status:
    | 'Searching Nurse'
    | 'Offers Received'
    | 'Patient Selected Nurse'
    | 'Booking Confirmed'
    | 'Nurse On The Way'
    | 'Service Started'
    | 'Service Completed'
    | 'Payment Completed'
    | 'Cancelled';
  offers: InstantNurseOffer[];
  selectedNurseId?: string;
  selectedOffer?: InstantNurseOffer;
  createdAt: string;
}

export interface NurseContract {
  id: string;
  customerName: string;
  customerPhone: string;
  patientAddress: string;
  thana: string;
  district: District;
  nurseId: string;
  nurseName: string;
  nursePhoto: string;
  serviceType: NurseServiceType;
  startDate: string;
  endDate: string;
  visitFrequency: 'Daily' | 'Weekly' | 'Monthly' | 'Custom';
  dailyVisitTime: string;
  durationHours: number;
  totalVisits: number;
  completedVisits: number;
  missedVisits: number;
  totalCost: number;
  paymentMethod: 'bKash' | 'Nagad' | 'Rocket' | 'Card';
  paymentStatus: 'Paid' | 'Partially Paid' | 'Pending';
  status: 'Active' | 'Completed' | 'Terminated';
  createdAt: string;
}

export interface CartItem {
  medicine: Medicine;
  quantity: number;
}

export interface MedicineOrder {
  id: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  thana: string;
  district: District;
  pharmacyId: string;
  pharmacyName: string;
  items: CartItem[];
  subtotal: number;
  discountTotal: number;
  deliveryFee: number;
  totalPrice: number;
  paymentMethod: 'bKash' | 'Nagad' | 'Rocket' | 'Card' | 'COD';
  paymentStatus: 'Paid' | 'Pending COD' | 'Failed' | 'Refund Requested' | 'Refunded';
  prescriptionUrl?: string;
  prescriptionFileName?: string;
  status: MedicineOrderStatus;
  createdAt: string;
  estimatedDeliveryMinutes: number;
}

export interface NurseBooking {
  id: string;
  customerName: string;
  customerPhone: string;
  patientAddress: string;
  thana: string;
  district: District;
  nurseId: string;
  nurseName: string;
  nursePhoto: string;
  nursePhone: string;
  serviceType: NurseServiceType;
  date: string;
  timeSlot: string;
  durationHours: number;
  totalAmount: number;
  paymentMethod: 'bKash' | 'Nagad' | 'Rocket' | 'Card';
  paymentStatus: 'Paid' | 'Refunded';
  status: NurseBookingStatus;
  createdAt: string;
  notes?: string;
  reminderSms?: boolean;
  reminderWhatsapp?: boolean;
  calendarSynced?: boolean;
}

export interface Review {
  id: string;
  targetType: 'pharmacy' | 'nurse';
  targetId: string;
  customerName: string;
  rating: number;
  comment: string;
  photoUrl?: string;
  date: string;
}

export interface Complaint {
  id: string;
  userType: 'Customer' | 'Pharmacy' | 'Nurse';
  userName: string;
  phone: string;
  issue: string;
  status: 'Open' | 'In Progress' | 'Resolved';
  date: string;
}

export interface UserProfile {
  id: string;
  name: string;
  phone: string;
  email: string;
  role: UserRole;
  district: District;
  thana: string;
  address: string;
}

export interface UserAddress {
  id: string;
  title: string;
  address: string;
  thana: string;
  district: District;
  isDefault?: boolean;
}

export interface CustomerProfile {
  id: string;
  name: string;
  phone: string;
  email: string;
  avatar: string;
  bloodGroup: string;
  allergies: string;
  medicalConditions: string;
  emergencyContact: string;
  status: 'active' | 'suspended';
  addresses: UserAddress[];
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'superadmin';
  permissions: string[];
  status: 'active' | 'inactive';
  lastLogin: string;
}

export interface PermissionMatrixItem {
  module: string;
  patient: string;
  pharmacy: string;
  nurse: string;
  admin: string;
  superAdmin: string;
}

export interface SystemSettings {
  districtConfig: string[];
  serviceArea: string;
  commissionRatePercent: number;
  customerPlatformFee: number;
  taxPercent: number;
  currency: string;
  timeZone: string;
  maintenanceMode: boolean;
  prescriptionValidityDays?: number; // Default 30 days
  genericSubstitutionAllowed?: boolean; // Default true
  maxUploadSizeMB?: number; // Default 10 MB
  maxMedicinesPerUpload?: number; // Default 5000
}

export interface CommissionRule {
  id: string;
  serviceType: 'Nurse Service' | 'Pharmacy Order' | 'Doctor' | 'Lab' | 'Ambulance';
  commissionType: 'Percentage' | 'Fixed Amount';
  commissionRate: number; // e.g., 15 for 15% or fixed taka
  platformFee: number; // Customer Platform Fee (e.g. 30 ৳)
  effectiveDate: string;
  status: 'Active' | 'Inactive';
  createdBy: string;
  createdAt: string;
}

export interface CommissionLedgerEntry {
  id: string;
  transactionType: 'Nurse Service' | 'Pharmacy Order';
  referenceId: string; // Booking or Order ID
  vendorId: string;
  vendorName: string;
  vendorType: 'Nurse' | 'Pharmacy';
  grossAmount: number;
  commissionRateUsed: number;
  commissionTypeUsed: 'Percentage' | 'Fixed Amount';
  platformCommission: number; // Rounded to 2 decimals
  platformFee: number; // Separate revenue head
  vendorReceivable: number; // Rounded to 2 decimals
  status: 'Completed' | 'Refund Reversed';
  createdAt: string;
}

export interface VendorWallet {
  vendorId: string;
  vendorType: 'Nurse' | 'Pharmacy';
  vendorName: string;
  totalGrossSales: number;
  totalCommissionDeducted: number;
  totalWithdrawn: number;
  pendingWithdrawal: number;
  availableBalance: number;
}

export interface SettlementPayout {
  id: string;
  vendorId: string;
  vendorName: string;
  vendorType: 'Nurse' | 'Pharmacy';
  amount: number;
  paymentMethod: 'bKash' | 'Nagad' | 'Bank Transfer';
  accountDetails: string;
  status: 'Pending Admin Approval' | 'Approved & Paid' | 'Rejected';
  requestedAt: string;
  processedAt?: string;
  processedBy?: string;
  notes?: string;
}

export interface PaymentSettings {
  bKashEnabled: boolean;
  nagadEnabled: boolean;
  sslCommerzEnabled: boolean;
  refundRules: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  role: UserRole;
  action: string;
  module: string;
  details: string;
  status: 'Success' | 'Warning' | 'Error';
}

export interface CMSItem {
  id: string;
  type: 'banner' | 'notice' | 'faq' | 'tip';
  title: string;
  content: string;
  active: boolean;
}

export interface PolicyDocument {
  id: string;
  category: 'General' | 'Patient' | 'Nurse' | 'Pharmacy' | 'Legal';
  title: string;
  slug: string;
  version: string;
  updatedAt: string;
  publishedBy: string;
  contentBangla: string;
  isMandatoryForLogin?: boolean;
}

export interface PolicyAcceptanceLog {
  id: string;
  userId: string;
  userName: string;
  role: UserRole;
  policyVersion: string;
  timestamp: string;
  ipAddress: string;
  deviceInfo: string;
}
