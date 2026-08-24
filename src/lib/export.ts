import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

export interface ExportColumn {
  header: string;
  dataKey: string;
}

export function exportToCSV(filename: string, columns: ExportColumn[], data: any[]) {
  if (!data || data.length === 0) {
    alert('No data available to export.');
    return;
  }

  const headers = columns.map(c => `"${c.header.replace(/"/g, '""')}"`).join(',');
  const rows = data.map(row => {
    return columns
      .map(col => {
        const val = row[col.dataKey] ?? '';
        const stringVal = typeof val === 'object' ? JSON.stringify(val) : String(val);
        return `"${stringVal.replace(/"/g, '""')}"`;
      })
      .join(',');
  });

  const csvContent = [headers, ...rows].join('\n');
  const blob = new Blob([`\ufeff${csvContent}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function exportToExcel(filename: string, sheetName: string, columns: ExportColumn[], data: any[]) {
  if (!data || data.length === 0) {
    alert('No data available to export.');
    return;
  }

  const formattedData = data.map(row => {
    const item: Record<string, any> = {};
    columns.forEach(col => {
      item[col.header] = row[col.dataKey] ?? '';
    });
    return item;
  });

  const worksheet = XLSX.utils.json_to_sheet(formattedData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName || 'Data');

  const colWidths = columns.map(col => {
    const maxLen = Math.max(
      col.header.length,
      ...data.map(d => String(d[col.dataKey] ?? '').length)
    );
    return { wch: Math.min(Math.max(maxLen + 2, 10), 40) };
  });
  worksheet['!cols'] = colWidths;

  XLSX.writeFile(workbook, `${filename}_${new Date().toISOString().slice(0, 10)}.xlsx`);
}

export function exportToPDF(
  title: string,
  subtitle: string,
  columns: ExportColumn[],
  data: any[],
  filename?: string
) {
  if (!data || data.length === 0) {
    alert('No data available to export.');
    return;
  }

  const doc = new jsPDF('landscape', 'pt', 'a4');

  // Brand Header Banner
  doc.setFillColor(11, 141, 116); // Saeed Dairies Emerald #0B8D74
  doc.rect(0, 0, doc.internal.pageSize.getWidth(), 65, 'F');

  // Brand Name & Subtitle
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('SAEED DAIRIES', 40, 32);

  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text('Smart Dairy Farm Management & Production System', 40, 48);

  // Document Title & Timestamp
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text(title, 40, 95);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text(`${subtitle} | Generated on: ${new Date().toLocaleString()}`, 40, 110);

  // Table Body preparation
  const tableHeaders = columns.map(c => c.header);
  const tableRows = data.map(row => {
    return columns.map(c => {
      const val = row[c.dataKey];
      if (val === null || val === undefined) return '-';
      if (typeof val === 'boolean') return val ? 'Yes' : 'No';
      if (typeof val === 'number') return val.toLocaleString();
      return String(val);
    });
  });

  autoTable(doc, {
    startY: 125,
    head: [tableHeaders],
    body: tableRows,
    theme: 'grid',
    headStyles: {
      fillColor: [11, 141, 116],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 9,
      cellPadding: 6,
    },
    bodyStyles: {
      fontSize: 8.5,
      textColor: [51, 65, 85],
      cellPadding: 5,
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    margin: { left: 40, right: 40, bottom: 40 },
    didDrawPage: dataInfo => {
      const str = `Page ${dataInfo.pageNumber} of ${doc.getNumberOfPages()} - Saeed Dairies Confidential`;
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);
      doc.text(
        str,
        doc.internal.pageSize.getWidth() / 2,
        doc.internal.pageSize.getHeight() - 20,
        { align: 'center' }
      );
    },
  });

  const outName = filename || title.toLowerCase().replace(/\s+/g, '_');
  doc.save(`${outName}_${new Date().toISOString().slice(0, 10)}.pdf`);
}

export function generateSalarySlipPDF(
  employee: any,
  monthYear: string,
  adjustments?: { bonus?: number; deductions?: number }
) {
  const doc = new jsPDF('portrait', 'pt', 'a4');
  const bonus = adjustments?.bonus || 0;
  const deductions = adjustments?.deductions || 0;
  const netPay = (employee.monthlySalary || 0) + bonus - deductions;

  // Header Banner
  doc.setFillColor(11, 141, 116);
  doc.rect(0, 0, doc.internal.pageSize.getWidth(), 80, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('SAEED DAIRIES', 40, 38);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Official Monthly Payroll & Salary Disbursement Voucher', 40, 56);

  // Employee details section
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(`Salary Slip: ${monthYear}`, 40, 120);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Employee Name: ${employee.name}`, 40, 145);
  doc.text(`Designation: ${employee.role}`, 40, 162);
  doc.text(`CNIC #: ${employee.cnic || 'On file'}`, 40, 179);
  doc.text(`Phone: ${employee.phone}`, 320, 145);
  doc.text(`Joining Date: ${employee.joiningDate}`, 320, 162);
  doc.text(`Attendance Rate: ${employee.attendanceRate || 95}%`, 320, 179);

  // Salary Table
  autoTable(doc, {
    startY: 210,
    head: [['Description', 'Earnings (PKR)', 'Deductions (PKR)']],
    body: [
      ['Basic Monthly Salary', `PKR ${(employee.monthlySalary || 0).toLocaleString()}`, '—'],
      ['Performance & Overtime Bonus', bonus > 0 ? `PKR ${bonus.toLocaleString()}` : '—', '—'],
      ['Advance & Tax Deductions', '—', deductions > 0 ? `PKR ${deductions.toLocaleString()}` : '—'],
      [
        { content: 'Net Disbursed Payable', styles: { fontStyle: 'bold' } },
        { content: `PKR ${netPay.toLocaleString()}`, styles: { fontStyle: 'bold', textColor: [11, 141, 116] } },
        '',
      ],
    ],
    theme: 'grid',
    headStyles: { fillColor: [11, 141, 116], textColor: [255, 255, 255], fontStyle: 'bold' },
    margin: { left: 40, right: 40 },
  });

  // Signatures
  const finalY = (doc as any).lastAutoTable.finalY + 70;
  doc.setDrawColor(203, 213, 225);
  doc.line(40, finalY, 200, finalY);
  doc.line(340, finalY, 500, finalY);

  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text('Employee Signature', 80, finalY + 15);
  doc.text('Authorised Signatory (Saeed Iqbal)', 350, finalY + 15);

  doc.save(`salary_slip_${employee.name.toLowerCase().replace(/\s+/g, '_')}_${monthYear}.pdf`);
}
