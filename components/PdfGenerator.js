import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';

// Helper function untuk format tanggal
const formatTanggal = (dateString) => {
  if (!dateString) return '-';
  try {
    return format(new Date(dateString), 'dd MMMM yyyy', { locale: localeId });
  } catch (error) {
    return '-';
  }
};

// Helper function untuk format jam
const formatJam = (dateString) => {
  if (!dateString) return '-';
  try {
    return format(new Date(dateString), 'HH:mm', { locale: localeId });
  } catch (error) {
    return '-';
  }
};

// Generate PDF Surat Masuk
export const generateLaporanSuratMasuk = (data, { start, end }) => {
  const doc = new jsPDF('landscape', 'mm', 'a4');
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  
  // Colors
  const primaryColor = [41, 98, 255]; // Blue
  const headerBgColor = [52, 73, 94]; // Dark blue-gray
  const textDark = [44, 62, 80];
  
  // Add Header/Kop Surat
  const addHeader = () => {
    // Header background
    doc.setFillColor(headerBgColor[0], headerBgColor[1], headerBgColor[2]);
    doc.rect(0, 0, pageWidth, 35, 'F');
    
    // Title
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('LAPORAN DATA SURAT MASUK', pageWidth / 2, 12, { align: 'center' });
    
    // Subtitle
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text('DISKOMINFO KABUPATEN KENDAL', pageWidth / 2, 20, { align: 'center' });
    
    // Date printed
    doc.setFontSize(9);
    const now = new Date();
    const printDate = `Dicetak: ${format(now, 'dd MMMM yyyy, HH:mm', { locale: localeId })} WIB`;
    doc.text(printDate, pageWidth / 2, 28, { align: 'center' });
    
    // Reset text color
    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
  };
  
  addHeader();
  
  // Prepare table data
  const tableData = data.map((item, index) => [
    index + 1,
    item.no_surat || '-',
    item.tanggal_surat ? formatTanggal(item.tanggal_surat) : '-',
    item.tanggal_diterima ? formatTanggal(item.tanggal_diterima) : '-',
    item.asal_surat || '-',
    item.perihal || '-',
    item.status || '-',
  ]);
  
  // Add table - PERBAIKAN: gunakan autoTable langsung, bukan doc.autoTable
  autoTable(doc, {
    startY: 40,
    head: [['No', 'Nomor Surat', 'Tanggal Surat', 'Tanggal Diterima', 'Asal Surat', 'Perihal', 'Status']],
    body: tableData,
    theme: 'grid',
    headStyles: {
      fillColor: headerBgColor,
      textColor: [255, 255, 255],
      fontSize: 9,
      fontStyle: 'bold',
      halign: 'center',
      valign: 'middle',
      lineWidth: 0.1,
      lineColor: [200, 200, 200],
    },
    bodyStyles: {
      fontSize: 8,
      textColor: textDark,
      lineWidth: 0.1,
      lineColor: [200, 200, 200],
    },
    alternateRowStyles: {
      fillColor: [248, 249, 250],
    },
    columnStyles: {
      0: { halign: 'center', cellWidth: 10 }, // No
      1: { halign: 'center', cellWidth: 35 }, // Nomor Surat
      2: { halign: 'center', cellWidth: 30 }, // Tanggal Surat
      3: { halign: 'center', cellWidth: 30 }, // Tanggal Diterima
      4: { halign: 'left', cellWidth: 45 },   // Asal Surat
      5: { halign: 'left', cellWidth: 80 },   // Perihal
      6: { halign: 'center', cellWidth: 25 }, // Status
    },
    margin: { top: 40, left: 10, right: 10 },
    didDrawPage: (data) => {
      // Add footer on each page
      const pageCount = doc.internal.getNumberOfPages();
      const currentPage = doc.internal.getCurrentPageInfo().pageNumber;
      
      // Footer line
      doc.setDrawColor(200, 200, 200);
      doc.line(10, pageHeight - 15, pageWidth - 10, pageHeight - 15);
      
      // Footer text
      doc.setFontSize(8);
      doc.setTextColor(128, 128, 128);
      doc.text(
        `Total Surat: ${tableData.length} | Dicetak oleh: ${typeof window !== 'undefined' && localStorage.getItem('userName') || 'Admin'}`,
        10,
        pageHeight - 10
      );
      doc.text(
        `Halaman ${currentPage} dari ${pageCount}`,
        pageWidth - 10,
        pageHeight - 10,
        { align: 'right' }
      );
      
      // Copyright
      doc.setFontSize(7);
      doc.text(
        '© 2026 DISKOMINFO KABUPATEN KENDAL - Sistem Manajemen Surat',
        pageWidth / 2,
        pageHeight - 5,
        { align: 'center' }
      );
    },
  });
  
  // Save PDF
  const fileName = `Laporan_Surat_Masuk_${format(new Date(), 'yyyyMMdd_HHmmss')}.pdf`;
  doc.save(fileName);
};

// Generate PDF Surat Keluar
export const generateLaporanSuratKeluar = (data, { start, end }) => {
  const doc = new jsPDF('landscape', 'mm', 'a4');
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  
  // Colors
  const primaryColor = [41, 98, 255];
  const headerBgColor = [52, 73, 94];
  const textDark = [44, 62, 80];
  
  // Add Header/Kop Surat
  const addHeader = () => {
    // Header background
    doc.setFillColor(headerBgColor[0], headerBgColor[1], headerBgColor[2]);
    doc.rect(0, 0, pageWidth, 35, 'F');
    
    // Title
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('LAPORAN DATA SURAT KELUAR', pageWidth / 2, 12, { align: 'center' });
    
    // Subtitle
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text('DISKOMINFO KABUPATEN KENDAL', pageWidth / 2, 20, { align: 'center' });
    
    // Date printed
    doc.setFontSize(9);
    const now = new Date();
    const printDate = `Dicetak: ${format(now, 'dd MMMM yyyy, HH:mm', { locale: localeId })} WIB`;
    doc.text(printDate, pageWidth / 2, 28, { align: 'center' });
    
    // Reset text color
    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
  };
  
  addHeader();
  
  // Prepare table data
  const tableData = data.map((item, index) => [
    index + 1,
    item.no_surat || '-',
    item.tanggal_surat ? formatTanggal(item.tanggal_surat) : '-',
    item.tujuan_surat || '-',
    item.perihal || '-',
    item.status || '-',
  ]);
  
  // Add table - PERBAIKAN: gunakan autoTable langsung, bukan doc.autoTable
  autoTable(doc, {
    startY: 40,
    head: [['No', 'Nomor Surat', 'Tanggal Surat', 'Tujuan Surat', 'Perihal', 'Status']],
    body: tableData,
    theme: 'grid',
    headStyles: {
      fillColor: headerBgColor,
      textColor: [255, 255, 255],
      fontSize: 9,
      fontStyle: 'bold',
      halign: 'center',
      valign: 'middle',
      lineWidth: 0.1,
      lineColor: [200, 200, 200],
    },
    bodyStyles: {
      fontSize: 8,
      textColor: textDark,
      lineWidth: 0.1,
      lineColor: [200, 200, 200],
    },
    alternateRowStyles: {
      fillColor: [248, 249, 250],
    },
    columnStyles: {
      0: { halign: 'center', cellWidth: 10 },  // No
      1: { halign: 'center', cellWidth: 40 },  // Nomor Surat
      2: { halign: 'center', cellWidth: 35 },  // Tanggal Surat
      3: { halign: 'left', cellWidth: 60 },    // Tujuan Surat
      4: { halign: 'left', cellWidth: 100 },   // Perihal
      5: { halign: 'center', cellWidth: 30 },  // Status
    },
    margin: { top: 40, left: 10, right: 10 },
    didDrawPage: (data) => {
      // Add footer on each page
      const pageCount = doc.internal.getNumberOfPages();
      const currentPage = doc.internal.getCurrentPageInfo().pageNumber;
      
      // Footer line
      doc.setDrawColor(200, 200, 200);
      doc.line(10, pageHeight - 15, pageWidth - 10, pageHeight - 15);
      
      // Footer text
      doc.setFontSize(8);
      doc.setTextColor(128, 128, 128);
      doc.text(
        `Total Surat: ${tableData.length} | Dicetak oleh: ${typeof window !== 'undefined' && localStorage.getItem('userName') || 'Admin'}`,
        10,
        pageHeight - 10
      );
      doc.text(
        `Halaman ${currentPage} dari ${pageCount}`,
        pageWidth - 10,
        pageHeight - 10,
        { align: 'right' }
      );
      
      // Copyright
      doc.setFontSize(7);
      doc.text(
        '© 2026 DISKOMINFO KABUPATEN KENDAL - Sistem Manajemen Surat',
        pageWidth / 2,
        pageHeight - 5,
        { align: 'center' }
      );
    },
  });
  
  // Save PDF
  const fileName = `Laporan_Surat_Keluar_${format(new Date(), 'yyyyMMdd_HHmmss')}.pdf`;
  doc.save(fileName);
};