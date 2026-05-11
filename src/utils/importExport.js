import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { parseExcelDate, calculateAgeInMonths, getAgeCategory, formatDate } from './helpers';

export function exportToExcel(children, filename = 'children_data') {
  const data = children.map((c, i) => ({
    '#': i + 1,
    Name: c.name,
    Gender: c.gender,
    'Date of Birth': c.dob,
    'Age (months)': c.ageMonths,
    'Age Category': c.ageCategory,
    'Parent/Guardian': c.parentName || '',
    Location: c.location || '',
    Notes: c.notes || '',
  }));

  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Children');
  XLSX.writeFile(wb, `${filename}.xlsx`);
}

export function exportToPDF(children, filename = 'children_data') {
  const doc = new jsPDF('l', 'mm', 'a4');

  doc.setFontSize(18);
  doc.setTextColor(79, 70, 229);
  doc.text('Child Records Report', 14, 20);

  doc.setFontSize(10);
  doc.setTextColor(107, 114, 128);
  doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 28);
  doc.text(`Total Records: ${children.length}`, 14, 34);

  const males = children.filter((c) => c.gender === 'Male').length;
  const females = children.filter((c) => c.gender === 'Female').length;
  doc.text(`Male: ${males} | Female: ${females}`, 14, 40);

  const tableData = children.map((c, i) => [
    i + 1,
    c.name,
    c.gender,
    formatDate(c.dob),
    c.ageMonths,
    c.ageCategory,
    c.parentName || '—',
    c.location || '—',
  ]);

  autoTable(doc, {
    startY: 46,
    head: [['#', 'Name', 'Gender', 'DOB', 'Age (mo)', 'Category', 'Parent', 'Location']],
    body: tableData,
    styles: { fontSize: 9, cellPadding: 3 },
    headStyles: { fillColor: [79, 70, 229], textColor: 255 },
    alternateRowStyles: { fillColor: [245, 245, 255] },
  });

  doc.save(`${filename}.pdf`);
}

export function importFromExcel(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const workbook = XLSX.read(e.target.result, { type: 'array' });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(sheet);

        const children = rows
          .map((row) => {
            const name = row['Name'] || row['name'] || '';
            const gender = row['Gender'] || row['gender'] || '';
            const dobRaw = row['Date of Birth'] || row['dob'] || row['DOB'] || '';
            const dob = parseExcelDate(dobRaw);
            const parentName = row['Parent/Guardian'] || row['parentName'] || row['Parent'] || '';
            const location = row['Location'] || row['location'] || '';
            const notes = row['Notes'] || row['notes'] || '';

            if (!name || !gender || !dob) return null;

            const ageMonths = calculateAgeInMonths(dob);
            return {
              name,
              gender: gender.charAt(0).toUpperCase() + gender.slice(1).toLowerCase(),
              dob,
              ageMonths,
              ageCategory: getAgeCategory(ageMonths),
              parentName,
              location,
              notes,
            };
          })
          .filter(Boolean);

        resolve(children);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
}
