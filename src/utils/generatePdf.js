import jsPDF from 'jspdf';

export function generatePdf({ billTitle, items, people, allocations, taxPercent, servicePercent, summary, grandTotal }) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  const contentWidth = pageWidth - margin * 2;
  let y = margin;

  const formatRupiah = (num) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(num);
  };

  const checkPageBreak = (needed) => {
    if (y + needed > doc.internal.pageSize.getHeight() - margin) {
      doc.addPage();
      y = margin;
    }
  };

  // ===== HEADER =====
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42); // slate-900
  doc.text(billTitle || 'Split Bill', pageWidth / 2, y, { align: 'center' });
  y += 7;

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139); // slate-500
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  doc.text(dateStr, pageWidth / 2, y, { align: 'center' });
  y += 9;

  // Divider
  doc.setDrawColor(226, 232, 240); // slate-200
  doc.setLineWidth(0.5);
  doc.line(margin, y, pageWidth - margin, y);
  y += 8;

  // ===== ITEM LIST =====
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('Order Items', margin, y);
  y += 6;

  // Table header
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(100, 116, 139);
  doc.text('ITEM', margin, y);
  doc.text('QTY', margin + contentWidth * 0.45, y, { align: 'center' });
  doc.text('PRICE', margin + contentWidth * 0.68, y, { align: 'right' });
  doc.text('SUBTOTAL', margin + contentWidth, y, { align: 'right' });
  y += 2.5;
  doc.setDrawColor(226, 232, 240);
  doc.line(margin, y, pageWidth - margin, y);
  y += 5;

  // Table body
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(51, 65, 85);
  doc.setFontSize(8.5);

  let itemsTotal = 0;
  items.forEach((item) => {
    checkPageBreak(8);
    const subtotal = item.quantity * item.price;
    itemsTotal += subtotal;

    doc.setFont('helvetica', 'normal');
    doc.text(item.name, margin, y);
    doc.text(item.quantity.toString(), margin + contentWidth * 0.45, y, { align: 'center' });
    doc.text(formatRupiah(item.price), margin + contentWidth * 0.68, y, { align: 'right' });
    doc.setFont('helvetica', 'bold');
    doc.text(formatRupiah(subtotal), margin + contentWidth, y, { align: 'right' });
    y += 5.5;
  });

  // Items total
  doc.setDrawColor(226, 232, 240);
  doc.line(margin, y, pageWidth - margin, y);
  y += 5;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text('Order Total', margin, y);
  doc.setTextColor(220, 38, 38); // red-600
  doc.text(formatRupiah(itemsTotal), margin + contentWidth, y, { align: 'right' });
  y += 10;

  // ===== PER PERSON BREAKDOWN =====
  checkPageBreak(15);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('Breakdown Per Person', margin, y);
  y += 7;

  const personEntries = Object.entries(summary);

  personEntries.forEach(([personId, data]) => {
    checkPageBreak(30);

    // Person name with background bar
    doc.setFillColor(241, 245, 249); // slate-100
    doc.roundedRect(margin, y - 4, contentWidth, 8, 1.5, 1.5, 'F');
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text(data.name, margin + 4, y + 1.5);
    y += 8;

    // Items for this person
    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);

    if (data.items.length > 0) {
      data.items.forEach((item) => {
        checkPageBreak(7);
        let label = item.name;
        if (item.sharedWith > 1) {
          label += ` (split among ${item.sharedWith} people)`;
        }
        doc.text(label, margin + 4, y);
        doc.text(formatRupiah(item.yourShare), margin + contentWidth - 4, y, { align: 'right' });
        y += 5;
      });
    } else {
      doc.setTextColor(148, 163, 184);
      doc.text('No items allocated', margin + 4, y);
      y += 5;
    }

    // Subtotals
    checkPageBreak(20);
    doc.setDrawColor(226, 232, 240);
    doc.line(margin + 4, y, pageWidth - margin - 4, y);
    y += 4;
    doc.setFontSize(8.5);

    // Subtotal
    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'normal');
    doc.text('Subtotal', margin + 4, y);
    doc.text(formatRupiah(data.subtotal), margin + contentWidth - 4, y, { align: 'right' });
    y += 4.5;

    // Tax
    if (taxPercent > 0) {
      doc.text(`Tax (${taxPercent}%)`, margin + 4, y);
      doc.text(formatRupiah(data.tax), margin + contentWidth - 4, y, { align: 'right' });
      y += 4.5;
    }

    // Service
    if (servicePercent > 0) {
      doc.text(`Service Charge (${servicePercent}%)`, margin + 4, y);
      doc.text(formatRupiah(data.service), margin + contentWidth - 4, y, { align: 'right' });
      y += 4.5;
    }

    // Total per person
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(220, 38, 38); // red-600
    doc.text('TOTAL', margin + 4, y);
    doc.text(formatRupiah(data.total), margin + contentWidth - 4, y, { align: 'right' });
    y += 9;
  });

  // ===== GRAND TOTAL =====
  checkPageBreak(20);
  doc.setDrawColor(220, 38, 38);
  doc.setLineWidth(1);
  doc.line(margin, y, pageWidth - margin, y);
  y += 7;

  doc.setFillColor(15, 23, 42); // slate-900 dark bar
  doc.roundedRect(margin, y - 5, contentWidth, 13, 2, 2, 'F');
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.text('GRAND TOTAL', margin + 6, y + 3.5);
  doc.setTextColor(248, 113, 113); // red-400
  doc.text(formatRupiah(grandTotal), margin + contentWidth - 6, y + 3.5, { align: 'right' });
  y += 18;

  // ===== FOOTER =====
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(148, 163, 184);
  doc.text('Auto-generated', pageWidth / 2, doc.internal.pageSize.getHeight() - 10, {
    align: 'center',
  });

  // Save
  const filename = (billTitle || 'split-bill').toLowerCase().replace(/\s+/g, '-') + '.pdf';
  doc.save(filename);
}
