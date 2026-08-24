'use client';

import React, { useState } from 'react';
import {
  Users,
  Plus,
  Search,
  Phone,
  CreditCard,
  CheckSquare,
  Award,
  Trash2,
  X,
  FileText,
  Clock,
  Shield,
} from 'lucide-react';
import { useI18n } from '@/lib/i18n/context';
import { useTheme } from '@/lib/theme/context';
import { useData } from '@/lib/data/context';
import { Employee, DateRangeFilter } from '@/lib/types';
import { ViewToggle, ViewMode } from '../common/ViewToggle';
import { DateRangePicker } from '../common/DateRangePicker';
import { ExportButtons } from '../common/ExportButtons';
import { ExportColumn, exportToPDF } from '@/lib/export';

export function EmployeeModule() {
  const { t } = useI18n();
  const { activeColor } = useTheme();
  const { employees, addEmployee, deleteEmployee } = useData();

  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState<DateRangeFilter>({ preset: 'all' });
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedEmployeeSalary, setSelectedEmployeeSalary] = useState<Employee | null>(null);

  // Form State
  const [formName, setFormName] = useState('');
  const [formRole, setFormRole] = useState('Milking Supervisor');
  const [formCnic, setFormCnic] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formSalary, setFormSalary] = useState<number>(45000);
  const [formShed, setFormShed] = useState('Shed A & Parlour');

  const filteredEmployees = employees.filter(e => {
    const matchSearch =
      e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.phone?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.cnic?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchSearch;
  });

  const totalPayroll = employees.reduce((sum, e) => sum + e.basicSalary + e.allowances, 0);

  const exportColumns: ExportColumn[] = [
    { header: 'Employee Name', dataKey: 'name' },
    { header: 'Role / Designation', dataKey: 'role' },
    { header: 'CNIC', dataKey: 'cnic' },
    { header: 'Phone', dataKey: 'phone' },
    { header: 'Basic Salary (PKR)', dataKey: 'basicSalary' },
    { header: 'Allowances (PKR)', dataKey: 'allowances' },
    { header: 'Joining Date', dataKey: 'joiningDate' },
    { header: 'Assigned Area', dataKey: 'assignedShed' },
    { header: 'Status', dataKey: 'status' },
  ];

  const handleSaveEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    addEmployee({
      name: formName,
      role: formRole,
      cnic: formCnic || '37405-XXXXXXX-X',
      phone: formPhone || '+92 300 0000000',
      email: formEmail,
      basicSalary: Number(formSalary),
      allowances: 5000,
      joiningDate: new Date().toISOString().slice(0, 10),
      status: 'Active',
      performanceRating: 4.8,
      assignedShed: formShed,
    });

    setIsAddModalOpen(false);
    setFormName('');
  };

  const handleGenerateSalarySlip = (emp: Employee) => {
    const slipData = [
      { item: 'Employee Name', value: emp.name },
      { item: 'Designation / Role', value: emp.role },
      { item: 'National CNIC', value: emp.cnic || 'N/A' },
      { item: 'Pay Period', value: 'August 2026' },
      { item: 'Basic Salary', value: `PKR ${emp.basicSalary.toLocaleString()}` },
      { item: 'Monthly Allowances', value: `PKR ${emp.allowances.toLocaleString()}` },
      { item: 'Gross Total', value: `PKR ${(emp.basicSalary + emp.allowances).toLocaleString()}` },
      { item: 'Deductions (Tax/Advance)', value: 'PKR 0' },
      { item: 'Net Payable Salary', value: `PKR ${(emp.basicSalary + emp.allowances).toLocaleString()}` },
      { item: 'Disbursement Status', value: 'Approved & Paid via Bank Transfer' },
    ];

    exportToPDF(
      `Official Salary Slip - ${emp.name}`,
      `Monthly Payroll Statement for Saeed Dairies Workforce`,
      [
        { header: 'Description', dataKey: 'item' },
        { header: 'Details', dataKey: 'value' },
      ],
      slipData,
      `salary_slip_${emp.name.toLowerCase().replace(/\s+/g, '_')}`
    );
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-sm"
              style={{ backgroundColor: activeColor.primary }}
            >
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                {t.modules.employees}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.modules.employeesDesc}
              </p>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <ViewToggle mode={viewMode} onChange={setViewMode} />
          <DateRangePicker value={dateFilter} onChange={setDateFilter} />
          <ExportButtons
            title="Saeed Dairies - Farm Workforce Directory & Payroll Register"
            subtitle="Staff credentials, roles, monthly wages, and performance ratings"
            filename="saeed_dairies_employees"
            columns={exportColumns}
            data={filteredEmployees}
          />
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-md transition hover:opacity-95"
            style={{ backgroundColor: activeColor.primary }}
          >
            <Plus className="h-4 w-4" />
            <span>{t.employees.addEmployee}</span>
          </button>
        </div>
      </div>

      {/* 3 Metric Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-white p-4 shadow-sm dark:bg-slate-900">
          <span className="text-[11px] font-bold text-slate-400 uppercase">Active Workforce</span>
          <h3 className="mt-1 text-2xl font-black text-slate-900 dark:text-white">
            {employees.length} <span className="text-sm font-semibold text-slate-400">Staff Members</span>
          </h3>
          <p className="mt-1 text-xs text-emerald-600 font-medium">100% Attendance Rate This Week</p>
        </div>

        <div className="rounded-2xl border border-border bg-white p-4 shadow-sm dark:bg-slate-900">
          <span className="text-[11px] font-bold text-slate-400 uppercase">Monthly Payroll Budget</span>
          <h3 className="mt-1 text-2xl font-black text-emerald-600 dark:text-emerald-400">
            PKR {totalPayroll.toLocaleString()}
          </h3>
          <p className="mt-1 text-xs text-slate-500 font-medium">Disbursed on 1st of every calendar month</p>
        </div>

        <div className="rounded-2xl border border-border bg-white p-4 shadow-sm dark:bg-slate-900">
          <span className="text-[11px] font-bold text-slate-400 uppercase">Team Productivity Rating</span>
          <h3 className="mt-1 text-2xl font-black text-amber-500">
            4.8 <span className="text-sm font-semibold text-slate-400">/ 5.0</span>
          </h3>
          <p className="mt-1 text-xs text-slate-500 font-medium">Evaluated across Milking, Feeding & Care</p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          placeholder="Search by employee name, role, CNIC, or phone number..."
          className="w-full rounded-2xl border border-border bg-white py-2 pl-9 pr-3 text-xs shadow-sm dark:bg-slate-900 text-slate-800 dark:text-slate-200"
        />
      </div>

      {/* Main View: Grid vs List */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredEmployees.map(emp => (
            <div
              key={emp.id}
              className="rounded-3xl border border-border bg-white p-5 shadow-sm transition hover:shadow-md dark:bg-slate-900 card-hover-glow flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-2xl font-black text-white text-sm"
                      style={{ backgroundColor: activeColor.primary }}
                    >
                      {emp.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-bold text-base text-slate-900 dark:text-white leading-tight">
                        {emp.name}
                      </h3>
                      <p className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold">
                        {emp.role}
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                    {emp.status}
                  </span>
                </div>

                <div className="mt-4 space-y-1.5 rounded-2xl bg-slate-50 p-3 text-xs dark:bg-slate-800/60">
                  <p className="text-slate-600 dark:text-slate-300">
                    <span className="font-semibold text-slate-400">Phone:</span> {emp.phone || 'N/A'}
                  </p>
                  <p className="text-slate-600 dark:text-slate-300">
                    <span className="font-semibold text-slate-400">CNIC:</span> {emp.cnic || 'N/A'}
                  </p>
                  <p className="text-slate-600 dark:text-slate-300">
                    <span className="font-semibold text-slate-400">Assigned Area:</span>{' '}
                    {emp.assignedShed || 'All Farm'}
                  </p>
                  <p className="text-slate-600 dark:text-slate-300">
                    <span className="font-semibold text-slate-400">Monthly Wage:</span>{' '}
                    <span className="font-bold text-slate-900 dark:text-white">
                      PKR {(emp.basicSalary + emp.allowances).toLocaleString()}
                    </span>
                  </p>
                </div>
              </div>

              {/* Card Actions */}
              <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                <button
                  onClick={() => handleGenerateSalarySlip(emp)}
                  className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 hover:underline dark:text-emerald-400"
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>Salary Slip PDF</span>
                </button>

                <button
                  onClick={() => deleteEmployee(emp.id)}
                  className="text-rose-500 hover:text-rose-700 p-1 rounded-lg"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* List / Table View */
        <div className="overflow-hidden rounded-3xl border border-border bg-white shadow-sm dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
              <thead className="border-b border-border bg-slate-50 text-[11px] font-bold text-slate-700 uppercase tracking-wider dark:bg-slate-800 dark:text-slate-300">
                <tr>
                  <th className="px-4 py-3.5">Employee Name</th>
                  <th className="px-4 py-3.5">Role / Designation</th>
                  <th className="px-4 py-3.5">Contact Phone</th>
                  <th className="px-4 py-3.5">CNIC</th>
                  <th className="px-4 py-3.5">Assigned Station</th>
                  <th className="px-4 py-3.5">Monthly Salary</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredEmployees.map(emp => (
                  <tr key={emp.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition">
                    <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">
                      {emp.name}
                    </td>
                    <td className="px-4 py-3 font-medium text-emerald-700 dark:text-emerald-400">
                      {emp.role}
                    </td>
                    <td className="px-4 py-3">{emp.phone}</td>
                    <td className="px-4 py-3 font-mono text-[11px]">{emp.cnic}</td>
                    <td className="px-4 py-3">{emp.assignedShed || 'All Farm'}</td>
                    <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">
                      PKR {(emp.basicSalary + emp.allowances).toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                        {emp.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleGenerateSalarySlip(emp)}
                          className="flex items-center gap-1 rounded bg-slate-100 px-2 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                        >
                          <FileText className="h-3 w-3" />
                          <span>Slip</span>
                        </button>
                        <button
                          onClick={() => deleteEmployee(emp.id)}
                          className="text-rose-500 hover:text-rose-700"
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
        </div>
      )}

      {/* Add Employee Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg rounded-3xl border border-border bg-white p-6 shadow-2xl dark:bg-slate-900 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                {t.employees.addEmployee}
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEmployee} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Employee Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={e => setFormName(e.target.value)}
                  placeholder="e.g. Ghulam Rasool"
                  className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Designation / Role *
                  </label>
                  <select
                    value={formRole}
                    onChange={e => setFormRole(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  >
                    <option value="Farm Manager">Farm Manager</option>
                    <option value="Senior Veterinarian">Senior Veterinarian</option>
                    <option value="Milking Supervisor">Milking Supervisor</option>
                    <option value="Agronomist & Feed Incharge">Agronomist & Feed Incharge</option>
                    <option value="Chief Accountant">Chief Accountant</option>
                    <option value="TMR Machine Operator">TMR Machine Operator</option>
                    <option value="General Farm Worker">General Farm Worker</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Monthly Salary (PKR) *
                  </label>
                  <input
                    type="number"
                    required
                    value={formSalary}
                    onChange={e => setFormSalary(parseFloat(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={formPhone}
                    onChange={e => setFormPhone(e.target.value)}
                    placeholder="e.g. +92 300 1234567"
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    CNIC / ID Card #
                  </label>
                  <input
                    type="text"
                    value={formCnic}
                    onChange={e => setFormCnic(e.target.value)}
                    placeholder="e.g. 37405-1234567-1"
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Assigned Farm Area / Shed
                </label>
                <input
                  type="text"
                  value={formShed}
                  onChange={e => setFormShed(e.target.value)}
                  placeholder="e.g. Shed A & Milking Parlour"
                  className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-border pt-4">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="rounded-xl border border-border px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  className="rounded-xl px-5 py-2 text-xs font-bold text-white shadow-md"
                  style={{ backgroundColor: activeColor.primary }}
                >
                  {t.common.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
