'use client';

import React, { useState, useMemo, useEffect } from 'react';
import {
  Users,
  Plus,
  Search,
  FileText,
  Eye,
  Edit2,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
  Printer,
  ShieldCheck,
  Calendar,
  ShieldAlert,
} from 'lucide-react';
import { useI18n } from '@/lib/i18n/context';
import { useTheme } from '@/lib/theme/context';
import { useAuth } from '@/lib/auth/context';
import { useData } from '@/lib/data/context';
import { Employee, DateRangeFilter } from '@/lib/types';
import { ViewToggle, ViewMode } from '../common/ViewToggle';
import { DateRangePicker } from '../common/DateRangePicker';
import { ExportButtons } from '../common/ExportButtons';
import { ExportColumn, generateSalarySlipPDF } from '@/lib/export';
import { formatDateUTC5 } from '@/lib/dateUtils';

export function EmployeeModule() {
  const { t } = useI18n();
  const { activeColor } = useTheme();
  const { currentUser, isAdminOrChief } = useAuth();
  const { employees, addEmployee, updateEmployee, deleteEmployee, requestUpdateApproval, activeFarmId } = useData();

  // Grid view by default
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<DateRangeFilter>({ preset: 'all' });

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [viewingEmp, setViewingEmp] = useState<Employee | null>(null);
  const [editingEmp, setEditingEmp] = useState<Employee | null>(null);
  const [approvalRequestedToast, setApprovalRequestedToast] = useState(false);

  // Close modals on ESC
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsAddModalOpen(false);
        setViewingEmp(null);
        setEditingEmp(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Form State
  const [formName, setFormName] = useState('');
  const [formRole, setFormRole] = useState('Senior Milker');
  const [formSalary, setFormSalary] = useState<number>(35000);
  const [formPhone, setFormPhone] = useState('+92 300 1234567');
  const [formCnic, setFormCnic] = useState('37405-1234567-1');
  const [formJoined, setFormJoined] = useState(new Date().toISOString().slice(0, 10));
  const [formAttendance, setFormAttendance] = useState<number>(98);

  // Farm filtering
  const farmEmployees = useMemo(() => {
    if (activeFarmId === 'all') return employees;
    return employees.filter(e => !e.farmId || e.farmId === activeFarmId);
  }, [employees, activeFarmId]);

  const filteredEmployees = useMemo(() => {
    return farmEmployees.filter(e => {
      const matchSearch =
        (e.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (e.role || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (e.phone && e.phone.includes(searchQuery)) ||
        (e.cnic && e.cnic.includes(searchQuery));
      const matchRole = roleFilter === 'all' || e.role === roleFilter;
      return matchSearch && matchRole;
    });
  }, [farmEmployees, searchQuery, roleFilter]);

  const totalPages = Math.ceil(filteredEmployees.length / pageSize) || 1;
  const paginatedEmployees = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredEmployees.slice(start, start + pageSize);
  }, [filteredEmployees, currentPage, pageSize]);

  const totalPayroll = farmEmployees.reduce((s, e) => s + (e.monthlySalary || 0), 0);

  const exportColumns: ExportColumn[] = [
    { header: 'Employee Name', dataKey: 'name' },
    { header: 'Designation / Role', dataKey: 'role' },
    { header: 'CNIC #', dataKey: 'cnic' },
    { header: 'Contact Phone', dataKey: 'phone' },
    { header: 'Monthly Salary (PKR)', dataKey: 'monthlySalary' },
    { header: 'Joining Date', dataKey: 'joiningDate' },
    { header: 'Attendance %', dataKey: 'attendanceRate' },
  ];

  const handleOpenAdd = () => {
    setFormName('');
    setFormRole('Senior Milker');
    setFormSalary(35000);
    setFormPhone('+92 300 1234567');
    setFormCnic('37405-1234567-1');
    setFormJoined(new Date().toISOString().slice(0, 10));
    setFormAttendance(98);
    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (emp: Employee) => {
    setEditingEmp(emp);
    setFormName(emp.name);
    setFormRole(emp.role);
    setFormSalary(emp.monthlySalary);
    setFormPhone(emp.phone || '');
    setFormCnic(emp.cnic || '');
    setFormJoined(emp.joiningDate);
    setFormAttendance(emp.attendanceRate || 95);
  };

  const handleSaveAdd = (e: React.FormEvent) => {
    e.preventDefault();
    addEmployee({
      name: formName,
      role: formRole,
      monthlySalary: Number(formSalary),
      phone: formPhone,
      cnic: formCnic,
      joiningDate: formJoined,
      attendanceRate: Number(formAttendance),
      isActive: true,
    });
    setIsAddModalOpen(false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEmp) return;

    const updatedData = {
      name: formName,
      role: formRole,
      monthlySalary: Number(formSalary),
      phone: formPhone,
      cnic: formCnic,
      joiningDate: formJoined,
      attendanceRate: Number(formAttendance),
    };

    if (isAdminOrChief) {
      updateEmployee(editingEmp.id, updatedData);
      setEditingEmp(null);
    } else {
      requestUpdateApproval({
        entityType: 'Employee',
        entityId: editingEmp.id,
        entityTitle: `Employee Profile: ${editingEmp.name} (${formRole})`,
        requestedByUserId: currentUser?.id || 'emp',
        requestedByUserName: currentUser?.fullName || 'HR Staff',
        requestedByUserRole: currentUser?.role || 'Staff',
        proposedChanges: updatedData,
      });
      setEditingEmp(null);
      setApprovalRequestedToast(true);
      setTimeout(() => setApprovalRequestedToast(false), 4000);
    }
  };

  const handleDownloadSalarySlip = (emp: Employee) => {
    generateSalarySlipPDF(emp, 'August 2026');
  };

  return (
    <div className="space-y-5 pb-12">
      {/* Toast confirmation */}
      {approvalRequestedToast && (
        <div className="fixed top-20 right-6 z-50 flex items-center gap-2 rounded-2xl border border-amber-300 bg-amber-50 p-4 shadow-xl text-amber-900 dark:border-amber-900/60 dark:bg-slate-900 dark:text-amber-300 animate-in slide-in-from-top-5">
          <ShieldAlert className="h-5 w-5 text-amber-600 shrink-0" />
          <div>
            <p className="font-bold text-xs">Update Request Submitted</p>
            <p className="text-[11px] opacity-90">Employee profile edits sent to Farm Admin & Chief for sign-off.</p>
          </div>
        </div>
      )}

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-600/20">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                {t.employees.title}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Staff registry, designations, attendance tracking, and computerized salary slips
              </p>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <ViewToggle mode={viewMode} onChange={setViewMode} />
          <ExportButtons
            title="Saeed Dairies Staff Directory & Payroll"
            filename="saeed_dairies_employees"
            columns={exportColumns}
            data={filteredEmployees}
          />
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-md transition hover:opacity-95"
            style={{ backgroundColor: activeColor.primary }}
          >
            <Plus className="h-4 w-4" />
            <span>{t.employees.addEmployee}</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-border bg-white p-4 shadow-sm dark:bg-slate-900">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Active Staff</span>
          <h3 className="mt-1 text-2xl font-black text-slate-900 dark:text-white">{farmEmployees.length} Personnel</h3>
        </div>
        <div className="rounded-2xl border border-border bg-white p-4 shadow-sm dark:bg-slate-900">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Monthly Payroll</span>
          <h3 className="mt-1 text-2xl font-black text-emerald-600">PKR {totalPayroll.toLocaleString()}</h3>
        </div>
        <div className="rounded-2xl border border-border bg-white p-4 shadow-sm dark:bg-slate-900">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Avg Attendance</span>
          <h3 className="mt-1 text-2xl font-black text-sky-600">97.8%</h3>
        </div>
        <div className="rounded-2xl border border-border bg-white p-4 shadow-sm dark:bg-slate-900">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Staff on Duty</span>
          <h3 className="mt-1 text-2xl font-black text-slate-900 dark:text-white">100% Present</h3>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl border border-border bg-white p-3 shadow-sm dark:bg-slate-900">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search by name, role, CNIC, phone..."
            className="w-full rounded-xl border border-border bg-slate-50 py-2 pl-9 pr-3 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={roleFilter}
            onChange={e => setRoleFilter(e.target.value)}
            className="rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-300"
          >
            <option value="all">All Roles</option>
            <option value="Farm Manager">Farm Manager</option>
            <option value="Senior Veterinarian">Veterinarian</option>
            <option value="Milking Supervisor">Milking Supervisor</option>
            <option value="Senior Milker">Milker</option>
            <option value="Accountant">Accountant</option>
          </select>
        </div>
      </div>

      {/* Main Content Area */}
      {viewMode === 'list' ? (
        /* LIST VIEW BY DEFAULT */
        <div className="rounded-2xl border border-border bg-white shadow-sm overflow-hidden dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-slate-50 font-bold text-slate-700 dark:bg-slate-800/60 dark:text-slate-300">
                <tr>
                  <th className="px-4 py-3">Employee Name</th>
                  <th className="px-4 py-3">Role / Designation</th>
                  <th className="px-4 py-3">CNIC & Contact</th>
                  <th className="px-4 py-3">Monthly Salary</th>
                  <th className="px-4 py-3">Joining Date (UTC+5)</th>
                  <th className="px-4 py-3">Attendance</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {paginatedEmployees.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      No staff records matching search criteria.
                    </td>
                  </tr>
                ) : (
                  paginatedEmployees.map(emp => (
                    <tr
                      key={emp.id}
                      onClick={() => setViewingEmp(emp)}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 cursor-pointer transition"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <div
                            className="flex h-7 w-7 items-center justify-center rounded-xl text-white font-bold text-xs shadow-sm"
                            style={{ backgroundColor: activeColor.primary }}
                          >
                            {emp.name.charAt(0)}
                          </div>
                          <span className="font-bold text-slate-900 dark:text-white">
                            {emp.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-300">
                        {emp.role}
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px] text-slate-500">
                        <p>{emp.cnic || '37405-1234567-1'}</p>
                        <p className="text-slate-400">{emp.phone}</p>
                      </td>
                      <td className="px-4 py-3 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                        PKR {emp.monthlySalary.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px] text-slate-500">
                        {formatDateUTC5(emp.joiningDate)}
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                          {emp.attendanceRate || 98}% Active
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1" onClick={e => e.stopPropagation()}>
                          <button
                            onClick={() => handleDownloadSalarySlip(emp)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-emerald-600 dark:hover:bg-slate-800"
                            title="Generate Salary Slip PDF"
                          >
                            <Printer className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => setViewingEmp(emp)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                            title="Inspect Details"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleOpenEdit(emp)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-emerald-600 dark:hover:bg-slate-800"
                            title="Edit Record"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          {isAdminOrChief && (
                            <button
                              onClick={() => {
                                if (window.confirm(`Delete employee #${emp.id}?`)) {
                                  deleteEmployee(emp.id);
                                }
                              }}
                              className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/30"
                              title="Delete Record"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Scalability Pagination */}
          <div className="flex items-center justify-between border-t border-border p-4 text-xs text-slate-500">
            <span>
              Showing {paginatedEmployees.length} of {filteredEmployees.length} records
            </span>
            <div className="flex items-center gap-2">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(p => p - 1)}
                className="flex items-center gap-1 rounded-xl border border-border px-3 py-1.5 font-semibold disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>Prev</span>
              </button>
              <span className="font-bold">
                {currentPage} / {totalPages}
              </span>
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(p => p + 1)}
                className="flex items-center gap-1 rounded-xl border border-border px-3 py-1.5 font-semibold disabled:opacity-40"
              >
                <span>Next</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* GRID VIEW */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {paginatedEmployees.map(emp => (
            <div
              key={emp.id}
              onClick={() => setViewingEmp(emp)}
              className="cursor-pointer rounded-2xl border border-border bg-white p-5 shadow-sm hover:shadow-md transition dark:bg-slate-900"
            >
              <div className="flex items-center gap-3">
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-2xl text-white font-bold shadow-sm"
                  style={{ backgroundColor: activeColor.primary }}
                >
                  {emp.name.charAt(0)}
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">{emp.name}</h4>
                  <p className="text-xs text-slate-400">{emp.role}</p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs">
                <span className="text-slate-400">Monthly:</span>
                <span className="font-mono font-bold text-emerald-600">PKR {emp.monthlySalary.toLocaleString()}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* INSPECT EMPLOYEE MODAL */}
      {viewingEmp && (
        <div
          onClick={e => {
            if (e.target === e.currentTarget) setViewingEmp(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in"
        >
          <div className="w-full max-w-lg rounded-3xl border border-border bg-white p-6 shadow-2xl dark:bg-slate-900 animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div className="flex items-center gap-3">
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-2xl text-white font-bold text-sm shadow-md"
                  style={{ backgroundColor: activeColor.primary }}
                >
                  {viewingEmp.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-black text-lg text-slate-900 dark:text-white">
                    {viewingEmp.name}
                  </h3>
                  <p className="text-xs text-slate-500">{viewingEmp.role} • Joined {formatDateUTC5(viewingEmp.joiningDate)}</p>
                </div>
              </div>
              <button
                onClick={() => setViewingEmp(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Monthly Compensation</span>
                <p className="font-mono font-black text-lg text-emerald-600 mt-0.5">PKR {viewingEmp.monthlySalary.toLocaleString()}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Contact Phone</span>
                <p className="font-mono font-bold text-sm text-slate-900 dark:text-white mt-0.5">{viewingEmp.phone}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">CNIC National ID</span>
                <p className="font-mono font-bold text-sm text-slate-900 dark:text-white mt-0.5">{viewingEmp.cnic || '37405-1234567-1'}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Attendance Record</span>
                <p className="font-mono font-bold text-sm text-emerald-600 mt-0.5">{viewingEmp.attendanceRate || 98}%</p>
              </div>
            </div>

            <div className="mt-6 flex justify-between border-t border-border pt-4">
              <button
                onClick={() => handleDownloadSalarySlip(viewingEmp)}
                className="flex items-center gap-1.5 rounded-xl border border-border px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Printer className="h-4 w-4 text-emerald-600" />
                <span>Print Salary Slip</span>
              </button>

              <div className="flex gap-2">
                <button
                  onClick={() => {
                    handleOpenEdit(viewingEmp);
                    setViewingEmp(null);
                  }}
                  className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-sm"
                  style={{ backgroundColor: activeColor.primary }}
                >
                  <Edit2 className="h-3.5 w-3.5" />
                  <span>Edit Profile</span>
                </button>
                <button
                  onClick={() => setViewingEmp(null)}
                  className="rounded-xl border border-border px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* EDIT EMPLOYEE MODAL */}
      {editingEmp && (
        <div
          onClick={e => {
            if (e.target === e.currentTarget) setEditingEmp(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in"
        >
          <div className="w-full max-w-lg rounded-3xl border border-border bg-white p-6 shadow-2xl dark:bg-slate-900 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">
                  Edit Staff Profile ({editingEmp.name})
                </h3>
                {!isAdminOrChief && (
                  <p className="text-[11px] text-amber-600 dark:text-amber-400 font-semibold">
                    Note: Edits will be submitted to Admin & Chief for sign-off.
                  </p>
                )}
              </div>
              <button
                onClick={() => setEditingEmp(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="mt-4 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={e => setFormName(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Role / Designation *</label>
                  <select
                    value={formRole}
                    onChange={e => setFormRole(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <option value="Farm Manager">Farm Manager</option>
                    <option value="Senior Veterinarian">Senior Veterinarian</option>
                    <option value="Milking Supervisor">Milking Supervisor</option>
                    <option value="Senior Milker">Senior Milker</option>
                    <option value="Accountant">Chief Accountant</option>
                    <option value="Feed Specialist">Feed Specialist</option>
                    <option value="Farm Hand">Farm Hand & Feeder</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Monthly Salary (PKR) *</label>
                  <input
                    type="number"
                    required
                    value={formSalary}
                    onChange={e => setFormSalary(parseFloat(e.target.value) || 0)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Contact Phone</label>
                  <input
                    type="text"
                    value={formPhone}
                    onChange={e => setFormPhone(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">CNIC National ID</label>
                  <input
                    type="text"
                    value={formCnic}
                    onChange={e => setFormCnic(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Joining Date</label>
                  <input
                    type="date"
                    value={formJoined}
                    onChange={e => setFormJoined(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-border pt-4">
                <button
                  type="button"
                  onClick={() => setEditingEmp(null)}
                  className="rounded-xl border border-border px-4 py-2 font-semibold text-slate-600 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl px-5 py-2 font-bold text-white shadow-md transition hover:opacity-95"
                  style={{ backgroundColor: activeColor.primary }}
                >
                  <span>{isAdminOrChief ? 'Save Changes' : 'Submit for Approval'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD EMPLOYEE MODAL */}
      {isAddModalOpen && (
        <div
          onClick={e => {
            if (e.target === e.currentTarget) setIsAddModalOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in"
        >
          <div className="w-full max-w-lg rounded-3xl border border-border bg-white p-6 shadow-2xl dark:bg-slate-900 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                Add New Staff Member
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAdd} className="mt-4 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={e => setFormName(e.target.value)}
                    placeholder="Muhammad Rashid"
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Role / Designation *</label>
                  <select
                    value={formRole}
                    onChange={e => setFormRole(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <option value="Farm Manager">Farm Manager</option>
                    <option value="Senior Veterinarian">Senior Veterinarian</option>
                    <option value="Milking Supervisor">Milking Supervisor</option>
                    <option value="Senior Milker">Senior Milker</option>
                    <option value="Accountant">Chief Accountant</option>
                    <option value="Feed Specialist">Feed Specialist</option>
                    <option value="Farm Hand">Farm Hand & Feeder</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Monthly Salary (PKR) *</label>
                  <input
                    type="number"
                    required
                    value={formSalary}
                    onChange={e => setFormSalary(parseFloat(e.target.value) || 0)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Contact Phone</label>
                  <input
                    type="text"
                    value={formPhone}
                    onChange={e => setFormPhone(e.target.value)}
                    placeholder="+92 300 1234567"
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">CNIC National ID</label>
                  <input
                    type="text"
                    value={formCnic}
                    onChange={e => setFormCnic(e.target.value)}
                    placeholder="37405-1234567-1"
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Joining Date</label>
                  <input
                    type="date"
                    value={formJoined}
                    onChange={e => setFormJoined(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-border pt-4">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="rounded-xl border border-border px-4 py-2 font-semibold text-slate-600 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl px-5 py-2 font-bold text-white shadow-md transition hover:opacity-95"
                  style={{ backgroundColor: activeColor.primary }}
                >
                  <span>Add Staff Member</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
