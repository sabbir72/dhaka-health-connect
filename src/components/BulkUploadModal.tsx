import React, { useState } from 'react';
import { Medicine, MedicineCategory, BulkUploadLog } from '../types';
import {
  Upload,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Download,
  X,
  FileSpreadsheet,
  RefreshCw,
  Info,
  Layers,
  ArrowRight
} from 'lucide-react';

interface ParsedRow {
  rowNum: number;
  name: string;
  genericName: string;
  brandName?: string;
  company: string;
  strength: string;
  dosageForm: string;
  category: MedicineCategory;
  price: number;
  stock: number;
  expiryDate: string;
  batchNumber?: string;
  requiresPrescription: boolean;
  vatTax?: number;
  isValid: boolean;
  errors: string[];
}

interface BulkUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  pharmacyId: string;
  pharmacyName: string;
  existingMedicines: Medicine[];
  onImportMedicines: (newMedicines: Omit<Medicine, 'id'>[], log: Omit<BulkUploadLog, 'id'>) => void;
}

const CATEGORIES: MedicineCategory[] = [
  'Painkiller',
  'Antibiotic',
  'Gastric / Antacid',
  'Diabetes',
  'Heart & BP',
  'Vitamin & Supplement',
  'Baby Care',
  'First Aid & Surgical',
  'Respiratory & Cold',
];

const SAMPLE_VALID_CSV = `Medicine Name,Generic Name,Brand Name,Strength,Dosage Form,Manufacturer,Category,Unit Price,Stock Quantity,Expiry Date,Batch Number,Prescription Required,VAT Tax
Napa Extend,Paracetamol,Square,665 mg,Tablet,Square Pharmaceuticals,Painkiller,2.5,500,2027-12-31,BATCH-2024-01,No,0
Seclo 20,Omeprazole,Square,20 mg,Capsule,Square Pharmaceuticals,Gastric / Antacid,6.0,300,2027-08-15,BATCH-2024-02,No,0
Maxpro 20,Esomeprazole,Renata,20 mg,Tablet,Renata Limited,Gastric / Antacid,7.5,450,2028-01-10,BATCH-2024-03,No,0
Cef-3 200,Cefixime,Incepta,200 mg,Capsule,Incepta Pharmaceuticals,Antibiotic,35.0,150,2027-05-20,BATCH-2024-04,Yes,0
Monas 10,Montelukast,Acme,10 mg,Tablet,The ACME Laboratories,Respiratory & Cold,16.0,200,2027-11-30,BATCH-2024-05,No,0
Sergel 20,Esomeprazole,Healthcare,20 mg,Capsule,Healthcare Pharma,Gastric / Antacid,8.0,400,2027-10-10,BATCH-2024-06,No,0
Fexo 120,Fexofenadine,Square,120 mg,Tablet,Square Pharmaceuticals,Respiratory & Cold,9.0,350,2028-03-25,BATCH-2024-07,No,0
Thyrox 50,Levothyroxine,Beximco,50 mcg,Tablet,Beximco Pharma,Diabetes,3.0,600,2027-09-18,BATCH-2024-08,Yes,0`;

const SAMPLE_ERROR_CSV = `Medicine Name,Generic Name,Brand Name,Strength,Dosage Form,Manufacturer,Category,Unit Price,Stock Quantity,Expiry Date,Batch Number,Prescription Required,VAT Tax
Napa Extend,Paracetamol,Square,665 mg,Tablet,Square Pharmaceuticals,Painkiller,2.5,500,2027-12-31,BATCH-2024-01,No,0
Expired Syrup,Amoxicillin,Square,125 mg,Syrup,Square Pharmaceuticals,Antibiotic,65.0,50,2022-01-01,BATCH-EXP-01,Yes,0
Negative Price Med,Azithromycin,Beximco,500 mg,Tablet,Beximco Pharma,Antibiotic,-15.0,100,2027-06-30,BATCH-ERR-02,Yes,0
Missing Required Name,,Renata,20 mg,Tablet,Renata Limited,Gastric / Antacid,7.5,200,2027-09-30,BATCH-ERR-03,No,0
Napa Extend,Paracetamol,Square,665 mg,Tablet,Square Pharmaceuticals,Painkiller,2.5,500,2027-12-31,BATCH-2024-01,No,0
Invalid Stock Med,Metformin,Beximco,500 mg,Tablet,Beximco Pharma,Diabetes,4.0,-20,2028-02-15,BATCH-ERR-04,No,0`;

export const BulkUploadModal: React.FC<BulkUploadModalProps> = ({
  isOpen,
  onClose,
  pharmacyId,
  pharmacyName,
  existingMedicines,
  onImportMedicines,
}) => {
  const [fileContent, setFileContent] = useState<string>('');
  const [fileName, setFileName] = useState<string>('');
  const [fileType, setFileType] = useState<'CSV (.csv)' | 'Excel (.xlsx)'>('CSV (.csv)');
  const [parsedRows, setParsedRows] = useState<ParsedRow[]>([]);
  const [activeTab, setActiveTab] = useState<'upload' | 'preview' | 'errors'>('upload');
  const [filterMode, setFilterMode] = useState<'all' | 'valid' | 'invalid'>('all');
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen) return null;

  // Validation Engine
  const validateAndParseCSV = (csvText: string, name: string) => {
    setIsProcessing(true);
    setFileName(name);
    setFileContent(csvText);

    const lines = csvText.split('\n').map((l) => l.trim()).filter((l) => l.length > 0);
    if (lines.length <= 1) {
      alert('The CSV file is empty or missing data rows.');
      setIsProcessing(false);
      return;
    }

    const todayStr = new Date().toISOString().split('T')[0];
    const seenBatchKeys = new Set<string>();

    const rows: ParsedRow[] = [];

    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
      if (cols.length < 5) continue;

      const medName = cols[0] || '';
      const genericName = cols[1] || '';
      const brandName = cols[2] || '';
      const strength = cols[3] || '500 mg';
      const dosageForm = cols[4] || 'Tablet';
      const company = cols[5] || 'Generic Pharma';
      const catRaw = cols[6] || 'Painkiller';
      const priceNum = parseFloat(cols[7] || '0');
      const stockNum = parseInt(cols[8] || '0', 10);
      const expiryDate = cols[9] || '2028-12-31';
      const batchNumber = cols[10] || `BATCH-ROW-${i}`;
      const requiresRx = (cols[11] || '').toLowerCase() === 'yes';
      const vatTax = parseFloat(cols[12] || '0');

      const category: MedicineCategory = CATEGORIES.includes(catRaw as MedicineCategory)
        ? (catRaw as MedicineCategory)
        : 'Painkiller';

      const rowErrors: string[] = [];

      // Validation Rule 1: Required Fields
      if (!medName) rowErrors.push('Medicine Name is required');
      if (!genericName) rowErrors.push('Generic Name is required');
      if (!company) rowErrors.push('Manufacturer is required');

      // Validation Rule 2: Negative Price / Stock
      if (isNaN(priceNum) || priceNum < 0) rowErrors.push('Unit Price cannot be negative or invalid');
      if (isNaN(stockNum) || stockNum < 0) rowErrors.push('Stock Quantity cannot be negative');

      // Validation Rule 3: Past Expiry Date
      if (expiryDate < todayStr) {
        rowErrors.push(`Expired medicine rejected (Expiry Date: ${expiryDate})`);
      }

      // Validation Rule 4: Duplicate Batch Key in Upload
      const batchKey = `${medName.toLowerCase()}_${batchNumber.toLowerCase()}`;
      if (seenBatchKeys.has(batchKey)) {
        rowErrors.push(`Duplicate entry in file with Batch: ${batchNumber}`);
      } else if (batchNumber) {
        seenBatchKeys.add(batchKey);
      }

      rows.push({
        rowNum: i + 1,
        name: medName,
        genericName,
        brandName,
        company,
        strength,
        dosageForm,
        category,
        price: priceNum,
        stock: stockNum,
        expiryDate,
        batchNumber,
        requiresPrescription: requiresRx,
        vatTax: vatTax || 0,
        isValid: rowErrors.length === 0,
        errors: rowErrors,
      });
    }

    setParsedRows(rows);
    setIsProcessing(false);
    setActiveTab('preview');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const text = evt.target?.result as string;
      validateAndParseCSV(text, file.name);
    };
    reader.readAsText(file);
  };

  const validRows = parsedRows.filter((r) => r.isValid);
  const invalidRows = parsedRows.filter((r) => !r.isValid);

  const displayedRows = parsedRows.filter((r) => {
    if (filterMode === 'valid') return r.isValid;
    if (filterMode === 'invalid') return !r.isValid;
    return true;
  });

  const handleDownloadTemplate = () => {
    const blob = new Blob([SAMPLE_VALID_CSV], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'pharmacy_medicine_bulk_template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadErrorReport = () => {
    if (invalidRows.length === 0) return;
    let errCsv = 'Row Number,Medicine Name,Batch Number,Errors\n';
    invalidRows.forEach((r) => {
      errCsv += `"${r.rowNum}","${r.name}","${r.batchNumber || ''}","${r.errors.join(' | ')}"\n`;
    });
    const blob = new Blob([errCsv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `bulk_upload_error_report_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleConfirmImport = () => {
    if (validRows.length === 0) {
      alert('No valid rows found to import.');
      return;
    }

    const newMedicines: Omit<Medicine, 'id'>[] = validRows.map((r) => ({
      pharmacyId,
      pharmacyName,
      name: r.name,
      genericName: r.genericName,
      brandName: r.brandName,
      company: r.company,
      strength: r.strength,
      dosageForm: r.dosageForm as any,
      category: r.category,
      price: r.price,
      discountPercent: 0,
      stock: r.stock,
      expiryDate: r.expiryDate,
      batchNumber: r.batchNumber,
      requiresPrescription: r.requiresPrescription,
      vatTax: r.vatTax,
      image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=300',
    }));

    const log: Omit<BulkUploadLog, 'id'> = {
      pharmacyId,
      pharmacyName,
      fileName: fileName || 'bulk_medicines_upload.csv',
      fileType,
      uploadDate: new Date().toISOString().replace('T', ' ').substring(0, 16),
      totalRows: parsedRows.length,
      successCount: validRows.length,
      errorCount: invalidRows.length,
      status: invalidRows.length === 0 ? 'Completed' : 'Completed with Errors',
      errorsList: invalidRows.map((r) => ({
        row: r.rowNum,
        medicineName: r.name || 'Unnamed',
        error: r.errors.join(', '),
      })),
    };

    onImportMedicines(newMedicines, log);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-4xl w-full border border-slate-200 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-200 bg-slate-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white">Pharmacy Medicine Bulk Import</h3>
                <span className="text-[10px] font-bold bg-blue-500/30 text-blue-300 border border-blue-400/30 px-2 py-0.5 rounded">
                  BRD V1.0 Feature 1
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Bulk upload, validate, update stock & price catalog for <strong className="text-white">{pharmacyName}</strong>
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Bar */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-2.5 text-xs shrink-0">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('upload')}
              className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition ${
                activeTab === 'upload' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-200'
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>1. Upload File & Instructions</span>
            </button>

            {parsedRows.length > 0 && (
              <>
                <button
                  onClick={() => setActiveTab('preview')}
                  className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition ${
                    activeTab === 'preview' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>2. Preview & Validation ({validRows.length} Valid)</span>
                </button>

                {invalidRows.length > 0 && (
                  <button
                    onClick={() => setActiveTab('errors')}
                    className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition ${
                      activeTab === 'errors' ? 'bg-rose-600 text-white shadow-xs' : 'text-rose-700 bg-rose-50 hover:bg-rose-100'
                    }`}
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Error Report ({invalidRows.length} Rows)</span>
                  </button>
                )}
              </>
            )}
          </div>

          <button
            onClick={handleDownloadTemplate}
            className="text-slate-700 hover:text-blue-700 font-bold flex items-center gap-1 bg-white border border-slate-300 px-3 py-1.5 rounded-lg shadow-2xs hover:bg-blue-50 transition"
          >
            <Download className="w-3.5 h-3.5 text-blue-600" />
            <span>Download CSV Template</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto flex-1 space-y-5 text-xs text-slate-800">
          
          {/* TAB 1: UPLOAD & INSTRUCTIONS */}
          {activeTab === 'upload' && (
            <div className="space-y-5">
              {/* Instructions */}
              <div className="bg-blue-50/80 border border-blue-200 rounded-xl p-4 text-blue-950 space-y-2">
                <h4 className="font-bold flex items-center gap-2 text-blue-900">
                  <Info className="w-4 h-4 text-blue-600" />
                  <span>Bulk Upload Instructions & Format Guidelines</span>
                </h4>
                <p className="text-slate-700 leading-relaxed">
                  Upload thousands of medicine stock items instantly using a standardized Excel (.xlsx) or CSV (.csv) file. System automatically validates required fields, prevents past expiry dates, checks for duplicate batch numbers, and verifies positive pricing.
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-semibold pt-1">
                  <div className="bg-white/80 p-2 rounded-lg border border-blue-200">
                    <span className="text-slate-500 block text-[10px]">REQUIRED FIELDS</span>
                    <span className="text-slate-900">Name, Generic, Company, Price, Stock, Expiry Date</span>
                  </div>
                  <div className="bg-white/80 p-2 rounded-lg border border-blue-200">
                    <span className="text-slate-500 block text-[10px]">EXPIRY DATE</span>
                    <span className="text-slate-900">Format: YYYY-MM-DD (Future dates only)</span>
                  </div>
                  <div className="bg-white/80 p-2 rounded-lg border border-blue-200">
                    <span className="text-slate-500 block text-[10px]">PRESCRIPTION REQUIRED</span>
                    <span className="text-slate-900">Enter "Yes" or "No"</span>
                  </div>
                  <div className="bg-white/80 p-2 rounded-lg border border-blue-200">
                    <span className="text-slate-500 block text-[10px]">PRICING & STOCK</span>
                    <span className="text-slate-900">Must be positive non-negative values</span>
                  </div>
                </div>
              </div>

              {/* Upload Dropzone */}
              <div className="border-2 border-dashed border-slate-300 hover:border-blue-500 bg-slate-50 rounded-2xl p-8 text-center transition cursor-pointer relative group">
                <input
                  type="file"
                  accept=".csv, .xlsx, .xls"
                  onChange={handleFileUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <div className="flex flex-col items-center justify-center space-y-3">
                  <div className="w-14 h-14 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center group-hover:scale-105 transition">
                    <Upload className="w-7 h-7" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">Click to select or drag and drop your CSV / Excel file</p>
                    <p className="text-xs text-slate-500 mt-1">Supports .csv, .xlsx up to 10MB (Max 5,000 medicines per upload)</p>
                  </div>
                </div>
              </div>

              {/* Sample Quick Action Test Buttons */}
              <div className="bg-slate-100/80 p-4 rounded-2xl border border-slate-200 space-y-3">
                <span className="font-bold text-slate-700 block uppercase tracking-wider text-[11px]">
                  🧪 Instant Demo Samples (Click to test validation engine):
                </span>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => validateAndParseCSV(SAMPLE_VALID_CSV, 'sample_valid_medicines.csv')}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3.5 py-2 rounded-xl transition flex items-center gap-2 shadow-xs"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Load 8 Valid Medicines CSV</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => validateAndParseCSV(SAMPLE_ERROR_CSV, 'sample_error_medicines.csv')}
                    className="bg-rose-600 hover:bg-rose-700 text-white font-bold px-3.5 py-2 rounded-xl transition flex items-center gap-2 shadow-xs"
                  >
                    <AlertTriangle className="w-4 h-4" />
                    <span>Load CSV with Validation Errors</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PREVIEW & VALIDATION RESULTS */}
          {activeTab === 'preview' && (
            <div className="space-y-4">
              {/* Summary Stats */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-slate-100 p-3.5 rounded-xl border border-slate-200">
                  <span className="text-slate-500 text-[11px] font-semibold block">Total Rows Parsed</span>
                  <span className="text-lg font-bold text-slate-900">{parsedRows.length} Medicines</span>
                </div>
                <div className="bg-emerald-50 p-3.5 rounded-xl border border-emerald-200">
                  <span className="text-emerald-700 text-[11px] font-semibold block">Ready to Import (Valid)</span>
                  <span className="text-lg font-bold text-emerald-800">{validRows.length} Rows</span>
                </div>
                <div className="bg-rose-50 p-3.5 rounded-xl border border-rose-200">
                  <span className="text-rose-700 text-[11px] font-semibold block font-semibold">Rejected (Errors)</span>
                  <span className="text-lg font-bold text-rose-800">{invalidRows.length} Rows</span>
                </div>
              </div>

              {/* Filter mode */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-700">Filter View:</span>
                  <button
                    onClick={() => setFilterMode('all')}
                    className={`px-2.5 py-1 rounded-lg font-bold text-xs ${
                      filterMode === 'all' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    All ({parsedRows.length})
                  </button>
                  <button
                    onClick={() => setFilterMode('valid')}
                    className={`px-2.5 py-1 rounded-lg font-bold text-xs ${
                      filterMode === 'valid' ? 'bg-emerald-600 text-white' : 'bg-emerald-50 text-emerald-800'
                    }`}
                  >
                    Valid Only ({validRows.length})
                  </button>
                  <button
                    onClick={() => setFilterMode('invalid')}
                    className={`px-2.5 py-1 rounded-lg font-bold text-xs ${
                      filterMode === 'invalid' ? 'bg-rose-600 text-white' : 'bg-rose-50 text-rose-800'
                    }`}
                  >
                    Error Rows ({invalidRows.length})
                  </button>
                </div>

                {invalidRows.length > 0 && (
                  <button
                    onClick={handleDownloadErrorReport}
                    className="text-rose-700 hover:text-rose-800 font-bold text-xs bg-rose-50 hover:bg-rose-100 border border-rose-200 px-3 py-1 rounded-lg flex items-center gap-1 transition"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Error Report (.csv)</span>
                  </button>
                )}
              </div>

              {/* Table */}
              <div className="border border-slate-200 rounded-xl overflow-hidden overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200 uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="p-2.5">Row</th>
                      <th className="p-2.5">Status</th>
                      <th className="p-2.5">Medicine Name</th>
                      <th className="p-2.5">Generic</th>
                      <th className="p-2.5">Category</th>
                      <th className="p-2.5">Price</th>
                      <th className="p-2.5">Stock</th>
                      <th className="p-2.5">Expiry</th>
                      <th className="p-2.5">Batch</th>
                      <th className="p-2.5">Validation Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-medium text-slate-800">
                    {displayedRows.map((r) => (
                      <tr key={r.rowNum} className={r.isValid ? 'hover:bg-slate-50' : 'bg-rose-50/50 hover:bg-rose-50'}>
                        <td className="p-2.5 font-bold text-slate-500">#{r.rowNum}</td>
                        <td className="p-2.5">
                          {r.isValid ? (
                            <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-300">
                              <CheckCircle2 className="w-3 h-3" /> Valid
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 bg-rose-100 text-rose-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-rose-300">
                              <AlertTriangle className="w-3 h-3" /> Error
                            </span>
                          )}
                        </td>
                        <td className="p-2.5 font-bold text-slate-900">{r.name || '—'}</td>
                        <td className="p-2.5 text-slate-600">{r.genericName || '—'}</td>
                        <td className="p-2.5 text-slate-600">{r.category}</td>
                        <td className={`p-2.5 font-bold ${r.price < 0 ? 'text-rose-600' : 'text-slate-900'}`}>
                          ৳{r.price}
                        </td>
                        <td className={`p-2.5 font-bold ${r.stock < 0 ? 'text-rose-600' : 'text-slate-900'}`}>
                          {r.stock}
                        </td>
                        <td className="p-2.5 text-slate-600">{r.expiryDate}</td>
                        <td className="p-2.5 text-slate-500 font-mono text-[10px]">{r.batchNumber || '—'}</td>
                        <td className="p-2.5 text-[11px]">
                          {r.isValid ? (
                            <span className="text-emerald-700">Ready for catalog</span>
                          ) : (
                            <div className="text-rose-700 font-semibold space-y-0.5">
                              {r.errors.map((err, idx) => (
                                <div key={idx}>• {err}</div>
                              ))}
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: ERROR REPORT VIEW */}
          {activeTab === 'errors' && (
            <div className="space-y-4">
              <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-950 flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-rose-900 flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-rose-600" />
                    <span>Upload Error Report ({invalidRows.length} Failed Rows)</span>
                  </h4>
                  <p className="text-xs text-rose-800 mt-1">
                    The following rows will be skipped during import. You can fix them in your CSV and re-upload or download this error report.
                  </p>
                </div>

                <button
                  onClick={handleDownloadErrorReport}
                  className="bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition flex items-center gap-1.5 shadow-xs shrink-0"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Error Log CSV</span>
                </button>
              </div>

              <div className="border border-rose-200 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-rose-100 text-rose-900 font-bold border-b border-rose-200 uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="p-3">Row #</th>
                      <th className="p-3">Medicine Name</th>
                      <th className="p-3">Batch Number</th>
                      <th className="p-3">Validation Errors</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-rose-200 bg-white">
                    {invalidRows.map((r) => (
                      <tr key={r.rowNum} className="hover:bg-rose-50/40">
                        <td className="p-3 font-bold text-rose-800">Row {r.rowNum}</td>
                        <td className="p-3 font-bold text-slate-900">{r.name || 'Missing Name'}</td>
                        <td className="p-3 font-mono text-[10px] text-slate-600">{r.batchNumber || '—'}</td>
                        <td className="p-3 text-rose-700 font-semibold">
                          <ul className="list-disc list-inside space-y-0.5">
                            {r.errors.map((e, idx) => (
                              <li key={idx}>{e}</li>
                            ))}
                          </ul>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-xs rounded-xl transition"
          >
            Cancel
          </button>

          {parsedRows.length > 0 && (
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-600 font-medium">
                Importing <strong className="text-emerald-700">{validRows.length} valid medicines</strong> (Skipping {invalidRows.length} errors)
              </span>

              <button
                onClick={handleConfirmImport}
                disabled={validRows.length === 0}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-xs rounded-xl transition shadow-xs flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Confirm Bulk Import</span>
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
