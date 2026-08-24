'use client';

import React, { useState, useMemo } from 'react';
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
} from 'lucide-react';
import { useI18n } from '@/lib/i18n/context';
import { useTheme } from '@/lib/theme/context';
import { useData } from '@/lib/data/context';
import { Employee, DateRangeFilter } from '@/lib/types';
import { ViewToggle, ViewMode } from '../common/ViewToggle';
import { DateRangePicker } from '../common/DateRangePicker';
import { ExportButtons } from '../common/ExportButtons';
import { ExportColumn, generateSalarySlipPDF } from '@/lib/export';

export function EmployeeModule() {
  const { t } = useI18n();
  const { activeColor } = useTheme();
  const { employees, addEmployee, updateEmployee, deleteEmployee } = useData();

  // List view by default
  const [viewMode, setViewMode] = useState<ViewMode>('list');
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

  // Form State
  const [formName, setFormName] = useState('');
  const [formRole, setFormRole] = useState('Senior Milker');
  const [formSalary, setFormSalary] = useState<number>(35000);
  const [formPhone, setFormPhone] = useState('+92 300 1234567');
  const [formCnic, setFormCnic] = useState('37405-1234567-1');
  const [formJoined, setFormJoined] = useState(new Date().toISOString().slice(0, 10));
  const [formAttendance, setFormAttendance] = useState<number>(98);

  const filteredEmployees = useMemo(() => {
    return employees.filter(e => {
      const matchSearch =
        e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (e.phone && e.phone.includes(searchQuery)) ||
        (e.cnic && e.cnic.includes(searchQuery));
      const matchRole = roleFilter === 'all' || e.role === roleFilter;
      return matchSearch && matchRole;
    });
  }, [employees, searchQuery, roleFilter]);

  const totalPages = Math.ceil(filteredEmployees.length / pageSize) || 1;
  const paginatedEmployees = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredEmployees.slice(start, start + pageSize);
  }, [filteredEmployees, currentPage, pageSize]);

  const totalPayroll = employees.reduce((s, e) => s + e.monthlySalary, 0);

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
    setFormPhone(emp.phone);
    setFormCnic(emp.cnic || '');
    setFormJoined(emp.joiningDate);
    setFormAttendance(emp.attendanceRate || 95);
  };

  const handleSaveAdd = (e: React.FormEvent) => {
    e.preventDefault();
    addEmployee({
      name: formName,
      role: formRole,
      phone: formPhone,
      cnic: formCnic,
      joiningDate: formJoined,
      monthlySalary: Number(formSalary),
      attendanceRate: Number(formAttendance),
      status: 'Active',
    });
    setIsAddModalOpen(false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEmp) return;

    updateEmployee(editingEmp.id, {
      name: formName,
      role: formRole,
      phone: formPhone,
      cnic: formCnic,
      joiningDate: formJoined,
      monthlySalary: Number(formSalary),
      attendanceRate: Number(formAttendance),
    });

    setEditingEmp(null);
    if (viewingEmp?.id === editingEmp.id) {
      setViewingEmp({
        ...viewingEmp,
        name: formName,
        role: formRole,
        phone: formPhone,
        cnic: formCnic,
        joiningDate: formJoined,
        monthlySalary: Number(formSalary),
        attendanceRate: Number(formAttendance),
      });
    }
  };

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`Delete employee record for ${name}?`)) {
      deleteEmployee(id);
      if (viewingEmp?.id === id) setViewingEmp(null);
      if (editingEmp?.id === id) setEditingEmp(null);
    }
  };

  const handlePrintSlip = (emp: Employee) => {
    generateSalarySlipPDF(
      emp,
      new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      { bonus: 2000, deductions: 500 }
    );
  };

  return (
    <div className="space-y-5 pb-12">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-sm"
              style={{ backgroundColor: activeColor.primary }}
            >
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                {t.modules.employees}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Staff directory, attendance & 1-click official printable salary slips
              </p>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <ViewToggle mode={viewMode} onChange={setViewMode} />
          <DateRangePicker value={dateFilter} onChange={setDateFilter} />
          <ExportButtons
            title="Saeed Dairies - Employee Master Register & Payroll"
            subtitle="Staff designations, CNIC numbers, monthly compensation and attendance logs"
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

      {/* Minimal Stat Bar */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-white p-3.5 shadow-sm dark:bg-slate-900">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Staff</span>
          <h3 className="mt-0.5 text-xl font-black text-slate-900 dark:text-white">{employees.length} Members</h3>
        </div>
        <div className="rounded-2xl border border-border bg-white p-3.5 shadow-sm dark:bg-slate-900">
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">Monthly Payroll</span>
          <h3 className="mt-0.5 text-xl font-black text-emerald-600">PKR {totalPayroll.toLocaleString()}</h3>
        </div>
        <div className="rounded-2xl border border-border bg-white p-3.5 shadow-sm dark:bg-slate-900">
          <span className="text-[10px] font-bold uppercase tracking-wider text-sky-600">Avg Attendance</span>
          <h3 className="mt-0.5 text-xl font-black text-sky-600">96.5%</h3>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="relative">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={e => {
            setSearchQuery(e.target.value);
            setCurrentPage(1);
          }}
          placeholder="Search by name, designation, phone, or CNIC..."
          className="w-full rounded-2xl border border-border bg-white py-2 pl-9 pr-3 text-xs shadow-sm dark:bg-slate-900 text-slate-800 dark:text-slate-200"
        />
      </div>

      {/* Main Content: LIST VIEW (Default) */}
      {viewMode === 'list' ? (
        <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
              <thead className="border-b border-border bg-slate-50 text-[11px] font-bold text-slate-700 uppercase tracking-wider dark:bg-slate-800 dark:text-slate-300">
                <tr>
                  <th className="px-4 py-3">Employee Name</th>
                  <th className="px-4 py-3">Designation</th>
                  <th className="px-4 py-3">Contact Phone</th>
                  <th className="px-4 py-3">CNIC #</th>
                  <th className="px-4 py-3">Salary (PKR)</th>
                  <th className="px-4 py-3">Attendance</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {paginatedEmployees.map(emp => (
                  <tr
                    key={emp.id}
                    onClick={() => setViewingEmp(emp)}
                    className="cursor-pointer hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition"
                  >
                    <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">
                      {emp.name}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold dark:bg-slate-800">
                        {emp.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-500">{emp.phone}</td>
                    <td className="px-4 py-3 font-mono text-slate-400">{emp.cnic || '—'}</td>
                    <td className="px-4 py-3 font-bold text-emerald-600">PKR {emp.monthlySalary.toLocaleString()}</td>
                    <td className="px-4 py-3 font-semibold">{emp.attendanceRate || 95}%</td>
                    <td className="px-4 py-3 text-right" onClick={e => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handlePrintSlip(emp)}
                          title="Generate Salary Slip PDF"
                          className="rounded-lg p-1.5 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-slate-800"
                        >
                          <Printer className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => setViewingEmp(emp)}
                          title="View Details"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleOpenEdit(emp)}
                          title="Edit Profile"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-emerald-600 dark:hover:bg-slate-800"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(emp.id, emp.name)}
                          title="Delete Employee"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-slate-800"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between border-t border-border px-4 py-3 text-xs text-slate-500">
            <div>Showing {paginatedEmployees.length} of {filteredEmployees.length} employees</div>
            <div className="flex items-center gap-2">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                className="rounded-lg border border-border p-1.5 disabled:opacity-30 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="font-semibold">Page {currentPage} of {totalPages}</span>
              <button
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                className="rounded-lg border border-border p-1.5 disabled:opacity-30 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Grid View */
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {paginatedEmployees.map(emp => (
            <div
              key={emp.id}
              onClick={() => setViewingEmp(emp)}
              className="cursor-pointer rounded-2xl border border-border bg-white p-5 shadow-sm transition hover:shadow-md dark:bg-slate-900 card-hover-glow flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div
                    className="flex h-9 w-9 items-center justify-center rounded-xl text-white font-bold text-xs shadow-sm"
                    style={{ backgroundColor: activeColor.primary }}
                  >
                    {emp.name.charAt(0)}
                  </div>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold dark:bg-slate-800">
                    {emp.role}
                  </span>
                </div>
                <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                  {emp.name}
                </h3>
                <p className="text-xs text-slate-400 font-mono">{emp.phone}</p>

                <div className="mt-3 flex justify-between items-center rounded-xl bg-slate-50 p-2.5 text-xs dark:bg-slate-800/60">
                  <span className="text-slate-400">Salary:</span>
                  <span className="font-bold text-emerald-600">PKR {emp.monthlySalary.toLocaleString()}/mo</span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-[11px]" onClick={e => e.stopPropagation()}>
                <button onClick={() => handlePrintSlip(emp)} className="flex items-center gap-1 font-bold text-emerald-600 hover:underline">
                  <Printer className="h-3.5 w-3.5" />
                  <span>Salary Slip PDF</span>
                </button>
                <div className="flex items-center gap-2">
                  <button onClick={() => handleOpenEdit(emp)} className="text-emerald-600 hover:underline font-semibold">
                    Edit
                  </button>
                  <button onClick={() => handleDelete(emp.id, emp.name)} className="text-rose-500 hover:text-rose-700">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* FULL DETAILS VIEW MODAL */}
      {viewingEmp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-xl rounded-3xl border border-border bg-white p-6 shadow-2xl dark:bg-slate-900 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div className="flex items-center gap-3">
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-2xl text-white font-bold text-sm shadow-sm"
                  style={{ backgroundColor: activeColor.primary }}
                >
                  {viewingEmp.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-black text-lg text-slate-900 dark:text-white">
                    {viewingEmp.name}
                  </h3>
                  <p className="text-xs text-slate-500">{viewingEmp.role}</p>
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
                <p className="font-bold text-base text-emerald-600 mt-0.5">PKR {viewingEmp.monthlySalary.toLocaleString()} / month</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Attendance Record</span>
                <p className="font-bold text-base text-slate-900 dark:text-white mt-0.5">{viewingEmp.attendanceRate || 95}% Active</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Phone Number</span>
                <p className="font-mono font-semibold text-slate-900 dark:text-white mt-0.5">{viewingEmp.phone}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">CNIC National ID</span>
                <p className="font-mono font-semibold text-slate-900 dark:text-white mt-0.5">{viewingEmp.cnic || 'On file'}</p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-border pt-4">
              <button
                onClick={() => handlePrintSlip(viewingEmp)}
                className="flex items-center gap-1.5 rounded-xl border border-emerald-600 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300"
              >
                <Printer className="h-4 w-4" />
                <span>Generate Official Salary Slip (PDF)</span>
              </button>

              <div className="flex gap-2">
                <button
                  onClick={() => handleOpenEdit(viewingEmp)}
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

      {/* EDIT MODAL */}
      {editingEmp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg rounded-3xl border border-border bg-white p-6 shadow-2xl dark:bg-slate-900 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                Edit Employee Profile ({editingEmp.name})
              </h3>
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
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Role / Designation</label>
                  <input
                    type="text"
                    value={formRole}
                    onChange={e => setFormRole(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Monthly Salary (PKR) *</label>
                  <input
                    type="number"
                    required
                    value={formSalary}
                    onChange={e => setFormSalary(parseFloat(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Phone Number</label>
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
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Attendance Rate %</label>
                  <input
                    type="number"
                    value={formAttendance}
                    onChange={e => setFormAttendance(parseFloat(e.target.value))}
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
                  className="rounded-xl px-5 py-2 font-bold text-white shadow-md"
                  style={{ backgroundColor: activeColor.primary }}
                >
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD EMPLOYEE MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg rounded-3xl border border-border bg-white p-6 shadow-2xl dark:bg-slate-900 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                {t.employees.addEmployee}
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAdd} className="mt-4 space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={e => setFormName(e.target.value)}
                  placeholder="e.g. Aslam Khan"
                  className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Designation</label>
                  <select
                    value={formRole}
                    onChange={e => setFormRole(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <option value="Senior Milker">Senior Milker</option>
                    <option value="Veterinary Assistant">Veterinary Assistant</option>
                    <option value="Herd Feeder">Herd Feeder</option>
                    <option value="Security Guard">Security Guard</option>
                    <option value="Tractor Operator">Tractor Operator</option>
                    <option value="Farm Supervisor">Farm Supervisor</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Monthly Salary (PKR) *</label>
                  <input
                    type="number"
                    required
                    value={formSalary}
                    onChange={e => setFormSalary(parseFloat(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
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
                  className="rounded-xl px-5 py-2 font-bold text-white shadow-md"
                  style={{ backgroundColor: activeColor.primary }}
                >
                  Register Employee
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
