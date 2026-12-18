import { jsPDF } from 'jspdf';
import type { CertificateRecord } from '../types/lms';

export function downloadCertificatePdf(cert: CertificateRecord): void {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'pt',
    format: 'a4',
  });

  const width = doc.internal.pageSize.getWidth();
  const height = doc.internal.pageSize.getHeight();

  // Crisp academic white canvas
  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, width, height, 'F');

  // Outer navy border & inner sky hairline
  doc.setDrawColor(11, 31, 58);
  doc.setLineWidth(4);
  doc.rect(28, 28, width - 56, height - 56);

  doc.setDrawColor(2, 132, 199);
  doc.setLineWidth(1.2);
  doc.rect(38, 38, width - 76, height - 76);

  // Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(2, 132, 199);
  doc.text('MERIDIAN ACADEMY · OFFICIAL ACADEMIC CREDENTIAL', width / 2, 92, {
    align: 'center',
  });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(34);
  doc.setTextColor(11, 31, 58);
  doc.text('Certificate of Completion', width / 2, 145, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(14);
  doc.setTextColor(71, 85, 105);
  doc.text('This is to formally certify that', width / 2, 198, { align: 'center' });

  // Student Name
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(28);
  doc.setTextColor(11, 31, 58);
  doc.text(cert.studentName, width / 2, 245, { align: 'center' });

  // Divider under name
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(1);
  doc.line(width / 2 - 180, 260, width / 2 + 180, 260);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(14);
  doc.setTextColor(71, 85, 105);
  doc.text('has successfully fulfilled all curriculum, examination, and project requirements for', width / 2, 295, {
    align: 'center',
  });

  // Course Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(2, 132, 199);
  doc.text(cert.courseTitle, width / 2, 336, { align: 'center' });

  // Metadata footer blocks
  const bottomY = 445;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(11, 31, 58);
  doc.text(cert.instructorName || 'Faculty Committee', 140, bottomY, { align: 'center' });
  doc.setDrawColor(148, 163, 184);
  doc.line(70, bottomY + 8, 210, bottomY + 8);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text('Lead Course Instructor', 140, bottomY + 24, { align: 'center' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(11, 31, 58);
  doc.text(cert.completionDate, width / 2, bottomY, { align: 'center' });
  doc.line(width / 2 - 70, bottomY + 8, width / 2 + 70, bottomY + 8);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text('Date of Completion', width / 2, bottomY + 24, { align: 'center' });

  doc.setFont('courier', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(11, 31, 58);
  doc.text(cert.certificateCode, width - 145, bottomY, { align: 'center' });
  doc.line(width - 220, bottomY + 8, width - 70, bottomY + 8);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text(`Status: ${cert.status.toUpperCase()}`, width - 145, bottomY + 24, { align: 'center' });

  doc.save(`Meridian-Certificate-${cert.certificateCode}.pdf`);
}
