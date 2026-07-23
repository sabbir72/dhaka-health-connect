import React, { useState } from 'react';
import { PermissionMatrixItem, UserRole } from '../types';
import { ShieldCheck, X, Check, Lock, User, Building2, UserCheck, Key, ShieldAlert, Sparkles, Filter } from 'lucide-react';

interface RoleMatrixModalProps {
  isOpen: boolean;
  onClose: () => void;
  matrixData: PermissionMatrixItem[];
  onUpdateMatrix?: (newMatrix: PermissionMatrixItem[]) => void;
  currentRole?: UserRole;
}

export const RoleMatrixModal: React.FC<RoleMatrixModalProps> = ({
  isOpen,
  onClose,
  matrixData,
  onUpdateMatrix,
  currentRole = 'customer',
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  
  // Map UserRole to filter role string
  const roleToFilterMap: Record<UserRole, 'patient' | 'pharmacy' | 'nurse' | 'admin' | 'superAdmin'> = {
    customer: 'patient',
    pharmacy: 'pharmacy',
    nurse: 'nurse',
    admin: 'admin',
    superadmin: 'superAdmin',
  };

  const [filterRole, setFilterRole] = useState<'all' | 'patient' | 'pharmacy' | 'nurse' | 'admin' | 'superAdmin'>('all');

  if (!isOpen) return null;

  const activeRoleKey = roleToFilterMap[currentRole] || 'patient';

  const filteredMatrix = matrixData.filter((item) =>
    item.module.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.patient.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.pharmacy.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.nurse.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.admin.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.superAdmin.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-5xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="bg-slate-900 text-white p-5 sm:p-6 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-black text-white">Dynamic Permission Matrix (BRD V2.0 Section 4)</h2>
                <span className="text-[10px] font-black bg-amber-500/20 text-amber-300 border border-amber-400/30 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                  Live Enforced
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Role-based access matrix across Patient, Pharmacy, Nurse, Admin & Super Admin tiers.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Current Role Active Context Banner */}
        <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white px-5 py-3 border-b border-slate-800 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              Active Login Session Role: <strong className="text-amber-300 uppercase">{currentRole}</strong> — Matrix highlighted below.
            </span>
          </div>

          <button
            onClick={() => setFilterRole(activeRoleKey)}
            className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-black px-3 py-1 rounded-lg text-[11px] transition shadow-xs cursor-pointer flex items-center gap-1"
          >
            <Filter className="w-3 h-3" />
            <span>Filter My Role ({currentRole})</span>
          </button>
        </div>

        {/* Search & Role Filter Tabs */}
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1 overflow-x-auto text-xs font-bold scrollbar-none py-1">
            <button
              onClick={() => setFilterRole('all')}
              className={`px-3 py-1.5 rounded-xl transition ${
                filterRole === 'all'
                  ? 'bg-slate-900 text-white'
                  : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
              }`}
            >
              All 5 Roles
            </button>
            <button
              onClick={() => setFilterRole('patient')}
              className={`px-3 py-1.5 rounded-xl transition ${
                filterRole === 'patient'
                  ? 'bg-blue-600 text-white'
                  : activeRoleKey === 'patient'
                  ? 'bg-blue-50 text-blue-700 border border-blue-300'
                  : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
              }`}
            >
              Patient {activeRoleKey === 'patient' && '★'}
            </button>
            <button
              onClick={() => setFilterRole('pharmacy')}
              className={`px-3 py-1.5 rounded-xl transition ${
                filterRole === 'pharmacy'
                  ? 'bg-purple-600 text-white'
                  : activeRoleKey === 'pharmacy'
                  ? 'bg-purple-50 text-purple-700 border border-purple-300'
                  : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
              }`}
            >
              Pharmacy {activeRoleKey === 'pharmacy' && '★'}
            </button>
            <button
              onClick={() => setFilterRole('nurse')}
              className={`px-3 py-1.5 rounded-xl transition ${
                filterRole === 'nurse'
                  ? 'bg-emerald-600 text-white'
                  : activeRoleKey === 'nurse'
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-300'
                  : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
              }`}
            >
              Nurse {activeRoleKey === 'nurse' && '★'}
            </button>
            <button
              onClick={() => setFilterRole('admin')}
              className={`px-3 py-1.5 rounded-xl transition ${
                filterRole === 'admin'
                  ? 'bg-amber-600 text-white'
                  : activeRoleKey === 'admin'
                  ? 'bg-amber-50 text-amber-700 border border-amber-300'
                  : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
              }`}
            >
              Admin {activeRoleKey === 'admin' && '★'}
            </button>
            <button
              onClick={() => setFilterRole('superAdmin')}
              className={`px-3 py-1.5 rounded-xl transition ${
                filterRole === 'superAdmin'
                  ? 'bg-red-600 text-white'
                  : activeRoleKey === 'superAdmin'
                  ? 'bg-red-50 text-red-700 border border-red-300'
                  : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
              }`}
            >
              Super Admin {activeRoleKey === 'superAdmin' && '★'}
            </button>
          </div>

          <input
            type="text"
            placeholder="Search module or rule..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-white border border-slate-300 rounded-xl px-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-blue-600 w-full sm:w-56"
          />
        </div>

        {/* Matrix Table */}
        <div className="flex-1 overflow-auto p-4 bg-slate-50">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 uppercase tracking-wider font-extrabold text-[11px]">
                <th className="p-3 bg-white rounded-l-xl">Module</th>
                {(filterRole === 'all' || filterRole === 'patient') && (
                  <th className={`p-3 ${activeRoleKey === 'patient' ? 'bg-blue-100 text-blue-900 font-black' : 'bg-white'}`}>
                    Patient Tier
                  </th>
                )}
                {(filterRole === 'all' || filterRole === 'pharmacy') && (
                  <th className={`p-3 ${activeRoleKey === 'pharmacy' ? 'bg-purple-100 text-purple-900 font-black' : 'bg-white'}`}>
                    Pharmacy Tier
                  </th>
                )}
                {(filterRole === 'all' || filterRole === 'nurse') && (
                  <th className={`p-3 ${activeRoleKey === 'nurse' ? 'bg-emerald-100 text-emerald-900 font-black' : 'bg-white'}`}>
                    Nurse Tier
                  </th>
                )}
                {(filterRole === 'all' || filterRole === 'admin') && (
                  <th className={`p-3 ${activeRoleKey === 'admin' ? 'bg-amber-100 text-amber-900 font-black' : 'bg-white'}`}>
                    Admin Tier
                  </th>
                )}
                {(filterRole === 'all' || filterRole === 'superAdmin') && (
                  <th className={`p-3 rounded-r-xl ${activeRoleKey === 'superAdmin' ? 'bg-red-100 text-red-900 font-black' : 'bg-white'}`}>
                    Super Admin Tier
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredMatrix.map((item, idx) => (
                <tr key={idx} className="hover:bg-white transition font-medium">
                  <td className="p-3 font-bold text-slate-900 bg-white/80">{item.module}</td>

                  {(filterRole === 'all' || filterRole === 'patient') && (
                    <td className={`p-3 ${activeRoleKey === 'patient' ? 'bg-blue-50/60 font-semibold' : ''}`}>
                      <span className={`inline-block px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${
                        item.patient.includes('No Access')
                          ? 'bg-red-50 text-red-600 border-red-200'
                          : 'bg-blue-50 text-blue-800 border-blue-200'
                      }`}>
                        {item.patient}
                      </span>
                    </td>
                  )}

                  {(filterRole === 'all' || filterRole === 'pharmacy') && (
                    <td className={`p-3 ${activeRoleKey === 'pharmacy' ? 'bg-purple-50/60 font-semibold' : ''}`}>
                      <span className={`inline-block px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${
                        item.pharmacy.includes('No Access')
                          ? 'bg-red-50 text-red-600 border-red-200'
                          : 'bg-purple-50 text-purple-800 border-purple-200'
                      }`}>
                        {item.pharmacy}
                      </span>
                    </td>
                  )}

                  {(filterRole === 'all' || filterRole === 'nurse') && (
                    <td className={`p-3 ${activeRoleKey === 'nurse' ? 'bg-emerald-50/60 font-semibold' : ''}`}>
                      <span className={`inline-block px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${
                        item.nurse.includes('No Access')
                          ? 'bg-red-50 text-red-600 border-red-200'
                          : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      }`}>
                        {item.nurse}
                      </span>
                    </td>
                  )}

                  {(filterRole === 'all' || filterRole === 'admin') && (
                    <td className={`p-3 ${activeRoleKey === 'admin' ? 'bg-amber-50/60 font-semibold' : ''}`}>
                      <span className={`inline-block px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${
                        item.admin.includes('No Access')
                          ? 'bg-red-50 text-red-600 border-red-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}>
                        {item.admin}
                      </span>
                    </td>
                  )}

                  {(filterRole === 'all' || filterRole === 'superAdmin') && (
                    <td className={`p-3 ${activeRoleKey === 'superAdmin' ? 'bg-red-50/60 font-semibold' : ''}`}>
                      <span className="inline-block px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-red-50 text-red-800 border border-red-200">
                        {item.superAdmin}
                      </span>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="bg-slate-50 border-t border-slate-200 p-4 flex items-center justify-between text-xs text-slate-500">
          <div>
            Showing <strong className="text-slate-800">{filteredMatrix.length}</strong> SRS permission rules
          </div>
          <button
            onClick={onClose}
            className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-5 py-2 rounded-xl transition"
          >
            Close Matrix Inspector
          </button>
        </div>

      </div>
    </div>
  );
};
