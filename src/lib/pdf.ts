import { jsPDF } from 'jspdf';
import type { Student } from './constants';
import {
  ADMISSION_LABELS,
  EDUCATION_LEVEL_LABELS,
  VERIFICATION_LABELS,
  formatDate,
} from './constants';
import type { PublicStatRow } from './usePublicStats';

const BLUE: [number, number, number] = [29, 78, 216];
const DARK: [number, number, number] = [15, 23, 42];
const GREY: [number, number, number] = [100, 116, 139];
const LIGHT: [number, number, number] = [226, 232, 240];

const PAGE_MARGIN = 15;
const PAGE_WIDTH = 210;
const CONTENT_WIDTH = PAGE_WIDTH - PAGE_MARGIN * 2;

function header(doc: jsPDF, title: string, subtitle: string) {
  doc.setFillColor(...BLUE);
  doc.rect(0, 0, PAGE_WIDTH, 30, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('Shiksha Setu', PAGE_MARGIN, 13);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('Every Child Deserves Education', PAGE_MARGIN, 20);
  doc.setFontSize(10);
  doc.text(new Date().toLocaleDateString('en-IN'), PAGE_WIDTH - PAGE_MARGIN, 13, {
    align: 'right',
  });
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(title, PAGE_WIDTH - PAGE_MARGIN, 20, { align: 'right' });

  doc.setTextColor(...GREY);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(subtitle, PAGE_MARGIN, 40);
}

function footer(doc: jsPDF) {
  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setDrawColor(...LIGHT);
    doc.line(PAGE_MARGIN, 285, PAGE_WIDTH - PAGE_MARGIN, 285);
    doc.setTextColor(...GREY);
    doc.setFontSize(8);
    doc.text(
      'Shiksha Setu · Demonstration report with fictional data · Page ' + i + ' of ' + pages,
      PAGE_WIDTH / 2,
      291,
      { align: 'center' }
    );
  }
}

function sectionTitle(doc: jsPDF, text: string, y: number): number {
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...BLUE);
  doc.text(text.toUpperCase(), PAGE_MARGIN, y);
  doc.setDrawColor(...LIGHT);
  doc.line(PAGE_MARGIN, y + 2.5, PAGE_WIDTH - PAGE_MARGIN, y + 2.5);
  return y + 9;
}

function table(
  doc: jsPDF,
  columns: { label: string; width: number; align?: 'left' | 'right' | 'center' }[],
  rows: (string | number)[][],
  startY: number
): number {
  const rowHeight = 8;
  const headHeight = 9;
  let y = startY;
  const drawHead = () => {
    doc.setFillColor(...BLUE);
    doc.rect(PAGE_MARGIN, y, CONTENT_WIDTH, headHeight, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    let x = PAGE_MARGIN + 2;
    columns.forEach((c) => {
      doc.text(c.label, c.align === 'right' ? x + c.width - 4 : x, y + 6, {
        align: c.align === 'right' ? 'right' : 'left',
      });
      x += c.width;
    });
    y += headHeight;
  };
  drawHead();

  doc.setFont('helvetica', 'normal');
  rows.forEach((row, i) => {
    if (y + rowHeight > 282) {
      doc.addPage();
      y = PAGE_MARGIN;
      drawHead();
      doc.setFont('helvetica', 'normal');
    }
    if (i % 2 === 1) {
      doc.setFillColor(248, 250, 252);
      doc.rect(PAGE_MARGIN, y, CONTENT_WIDTH, rowHeight, 'F');
    }
    doc.setTextColor(...DARK);
    doc.setFontSize(8.5);
    let x = PAGE_MARGIN + 2;
    row.forEach((cell, ci) => {
      const c = columns[ci];
      doc.text(String(cell), c.align === 'right' ? x + c.width - 4 : x, y + 5.5, {
        align: c.align === 'right' ? 'right' : 'left',
      });
      x += c.width;
    });
    y += rowHeight;
  });

  doc.setDrawColor(...LIGHT);
  doc.rect(PAGE_MARGIN, startY, CONTENT_WIDTH, y - startY);
  return y + 6;
}

function wrap(text: string, width: number): string[] {
  return docSplitText(text, width);
}

function docSplitText(text: string, width: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const candidate = line ? line + ' ' + w : w;
    if (candidate.length * 1.75 > width) {
      if (line) lines.push(line);
      line = w;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function kvGrid(
  doc: jsPDF,
  entries: [string, string][],
  y: number,
  cols = 2
): number {
  const colWidth = CONTENT_WIDTH / cols;
  let rowY = y;
  entries.forEach(([k, v], i) => {
    const col = i % cols;
    if (col === 0 && i > 0) rowY += 12;
    const x = PAGE_MARGIN + col * colWidth;
    doc.setTextColor(...GREY);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.text(k.toUpperCase(), x, rowY);
    doc.setTextColor(...DARK);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    const lines = docSplitText(v, colWidth - 6).slice(0, 2);
    lines.forEach((l, li) => doc.text(l, x, rowY + 5 + li * 4.5));
  });
  return rowY + 12;
}

export function generateDistrictReport(
  stats: PublicStatRow[],
  scopeLabel: string
) {
  const doc = new jsPDF();
  header(
    doc,
    'District-wise Report',
    `${scopeLabel} · Anonymous aggregate statistics · No personal data included`
  );

  const totals = stats.reduce(
    (acc, r) => ({
      total: acc.total + r.total,
      verified: acc.verified + r.verified,
      pending: acc.pending + r.pending,
      enrolled: acc.enrolled + r.enrolled,
      girls: acc.girls + r.girls,
      boys: acc.boys + r.boys,
      special_needs: acc.special_needs + r.special_needs,
    }),
    { total: 0, verified: 0, pending: 0, enrolled: 0, girls: 0, boys: 0, special_needs: 0 }
  );

  let y = sectionTitle(doc, 'Overall Summary', 50);
  y = table(
    doc,
    [
      { label: 'Registered', width: 34 },
      { label: 'Verified', width: 30 },
      { label: 'Pending', width: 30 },
      { label: 'Enrolled', width: 30 },
      { label: 'Girls', width: 28 },
      { label: 'Boys', width: 28 },
      { label: 'Special Needs', width: 30 },
    ],
    [[totals.total, totals.verified, totals.pending, totals.enrolled, totals.girls, totals.boys, totals.special_needs]],
    y
  );

  y = sectionTitle(doc, 'District Breakdown', y + 4);
  y = table(
    doc,
    [
      { label: 'District', width: 44 },
      { label: 'Registered', width: 26, align: 'right' },
      { label: 'Verified', width: 24, align: 'right' },
      { label: 'Pending', width: 24, align: 'right' },
      { label: 'Enrolled', width: 24, align: 'right' },
      { label: 'Girls', width: 22, align: 'right' },
      { label: 'Boys', width: 22, align: 'right' },
      { label: 'Success %', width: 24, align: 'right' },
    ],
    stats.map((r) => [
      r.district,
      r.total,
      r.verified,
      r.pending,
      r.enrolled,
      r.girls,
      r.boys,
      r.verified > 0 ? Math.round((r.enrolled / r.verified) * 100) + '%' : '-',
    ]),
    y
  );

  footer(doc);
  doc.save('shiksha-setu-district-report.pdf');
}

export function generateStudentListReport(students: Student[], scopeLabel: string) {
  const doc = new jsPDF();
  header(
    doc,
    'Student Case Report',
    `${scopeLabel} · Confidential: contains children's personal information`
  );

  let y = sectionTitle(doc, 'Case Directory', 50);
  y = table(
    doc,
    [
      { label: 'Reg. Code', width: 26 },
      { label: 'Name', width: 34 },
      { label: 'District', width: 26 },
      { label: 'Age Group', width: 20 },
      { label: 'Status', width: 24 },
      { label: 'Admission', width: 40 },
    ],
    students.map((s) => [
      s.registration_code,
      s.full_name,
      s.district,
      s.age_group,
      VERIFICATION_LABELS[s.verification_status],
      ADMISSION_LABELS[s.admission_status],
    ]),
    y
  );

  footer(doc);
  doc.save('shiksha-setu-student-list.pdf');
}

export function generateStudentProfile(student: Student) {
  const doc = new jsPDF();
  header(
    doc,
    'Student Profile',
    `${student.registration_code} · Confidential: for authorised staff use only`
  );

  let y = sectionTitle(doc, 'Child', 50);
  y = kvGrid(
    doc,
    [
      ['Full Name', student.full_name],
      ['Date of Birth', formatDate(student.date_of_birth)],
      ['Gender', student.gender.charAt(0).toUpperCase() + student.gender.slice(1)],
      ['Age Group', student.age_group],
      ['Education Status', EDUCATION_LEVEL_LABELS[student.current_education_level]],
      ['Preferred School', student.school_type_interest === 'government' ? 'Government' : 'Government-Aided'],
      ['Special Needs', student.special_needs ?? 'None'],
      ['Registered On', formatDate(student.created_at)],
    ],
    y
  );

  y = sectionTitle(doc, 'Guardian & Home', y + 4);
  y = kvGrid(
    doc,
    [
      ['Guardian', student.guardian_name],
      ['Contact Phone', student.contact_phone],
      ['District', student.district],
      ['Block', student.block ?? '-'],
      ['Village / Locality', student.village ?? '-'],
      [
        'Annual Income',
        student.family_income_annual != null
          ? 'Rs ' + Number(student.family_income_annual).toLocaleString('en-IN')
          : 'Not provided',
      ],
      ['Address', student.address ?? '-'],
    ],
    y
  );

  y = sectionTitle(doc, 'Verification & Admission', y + 4);
  y = kvGrid(
    doc,
    [
      ['Verification', VERIFICATION_LABELS[student.verification_status]],
      ['Verified By', student.verified_by ?? '-'],
      ['Verified On', student.verified_at ? formatDate(student.verified_at) : '-'],
      ['Admission Stage', ADMISSION_LABELS[student.admission_status]],
      ['School', student.admission_school ?? '-'],
      ['Class', student.admission_class ?? '-'],
      ['Admission Date', student.admission_date ? formatDate(student.admission_date) : '-'],
    ],
    y
  );

  if (student.notes) {
    y = sectionTitle(doc, 'Notes', y + 4);
    doc.setTextColor(...DARK);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    wrap(student.notes, CONTENT_WIDTH - 4).forEach((line, i) => {
      doc.text(line, PAGE_MARGIN, y + i * 5);
    });
  }

  footer(doc);
  doc.save(`${student.registration_code}-profile.pdf`);
}
