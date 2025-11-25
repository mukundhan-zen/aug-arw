import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { format } from 'date-fns';

// Extend jsPDF type to include autoTable
declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: any) => jsPDF;
  }
}

export interface PDFExportOptions {
  title: string;
  filename: string;
  data: any[];
  columns: Array<{
    key: string;
    label: string;
    width?: number;
  }>;
  includeTimestamp?: boolean;
  includeHeader?: boolean;
}

export class PDFExportService {
  private static createHeader(doc: jsPDF, title: string, includeTimestamp: boolean = true) {
    // Add company branding with Royal English Blue theme
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(67, 56, 202); // Royal blue
    doc.text('ARW Data Explorer', 20, 20);
    
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 0, 0); // Black
    doc.text(title, 20, 35);
    
    if (includeTimestamp) {
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(107, 114, 128); // Gray
      doc.text(`Generated: ${format(new Date(), 'PPpp')}`, 20, 43);
    }
    
    return 55; // Return Y position for content start
  }

  private static determineOrientation(columns: number, hasLongText: boolean = false, forceWide: boolean = false): 'portrait' | 'landscape' {
    // Use landscape for wide tables to fit all columns without truncation
    if (forceWide || columns > 6 || hasLongText) {
      return 'landscape';
    }
    return 'portrait';
  }

  private static getOptimalFontSize(columns: number, orientation: 'portrait' | 'landscape'): number {
    const baseSize = orientation === 'landscape' ? 8 : 9;
    if (columns > 12) return Math.max(baseSize - 3, 6);
    if (columns > 10) return Math.max(baseSize - 2, 7);
    if (columns > 8) return Math.max(baseSize - 1, 7);
    if (columns > 6) return baseSize;
    return Math.min(baseSize + 1, 10);
  }

  private static formatCellValue(value: any, truncate: boolean = false, maxLength?: number): string {
    if (value === null || value === undefined) return 'N/A';
    const str = value.toString();
    if (truncate && maxLength && str.length > maxLength) {
      return str.substring(0, maxLength - 3) + '...';
    }
    return str;
  }

  private static calculateColumnWidths(columns: any[], pageWidth: number): number[] {
    const availableWidth = pageWidth - 40; // 20px margin on each side
    const totalColumns = columns.length;
    
    // Calculate base width per column
    const baseWidth = availableWidth / totalColumns;
    
    // Adjust widths based on content type and column count
    return columns.map((col, index) => {
      if (totalColumns <= 3) return Math.max(baseWidth, 60);
      if (totalColumns <= 6) return Math.max(baseWidth * 0.9, 45);
      if (totalColumns <= 10) return Math.max(baseWidth * 0.8, 35);
      return Math.max(baseWidth * 0.7, 25);
    });
  }

  static exportCarriers(carriers: any[]): void {
    // Force portrait orientation for carriers (only 2 columns)
    const doc = new jsPDF('portrait');
    const startY = this.createHeader(doc, 'Insurance Carriers Report');
    const fontSize = this.getOptimalFontSize(2, 'portrait');
    const pageWidth = doc.internal.pageSize.getWidth();
    const columnWidths = this.calculateColumnWidths([
      { key: 'carrierCode', label: 'Carrier Code' },
      { key: 'carrierName', label: 'Carrier Name' }
    ], pageWidth);

    const tableData = carriers.map(carrier => [
      this.formatCellValue(carrier.carrierCode),
      this.formatCellValue(carrier.carrierName)
    ]);

    doc.autoTable({
      head: [['Carrier Code', 'Carrier Name']],
      body: tableData,
      startY: startY + 10,
      styles: {
        fontSize: fontSize,
        cellPadding: 5,
        overflow: 'linebreak',
        cellWidth: 'wrap',
        lineColor: [67, 56, 202],
        lineWidth: 0.1,
      },
      headStyles: {
        fillColor: [67, 56, 202], // Royal English Blue
        textColor: 255,
        fontStyle: 'bold',
        fontSize: fontSize + 1,
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252], // Light blue-gray
      },
      columnStyles: {
        0: { cellWidth: columnWidths[0], halign: 'center' },
        1: { cellWidth: columnWidths[1], halign: 'left' },
      },
      margin: { left: 20, right: 20 },
    });

    doc.save('arw-carriers-report.pdf');
  }

  static exportMYGARates(products: any[]): void {
    // Use portrait orientation with optimized column layout
    const orientation = this.determineOrientation(8, true);
    const doc = new jsPDF(orientation);
    const startY = this.createHeader(doc, 'MYGA Rates Report');
    const fontSize = this.getOptimalFontSize(8, orientation);
    const pageWidth = doc.internal.pageSize.getWidth();
    const columnWidths = this.calculateColumnWidths([
      { key: 'company', label: 'Company' },
      { key: 'product', label: 'Product' },
      { key: 'rating', label: 'Rating' },
      { key: 'rate', label: 'Rate' },
      { key: 'term', label: 'Term' },
      { key: 'premium', label: 'Premium Range' },
      { key: 'ages', label: 'Ages' },
      { key: 'withdrawals', label: 'Withdrawals' }
    ], pageWidth);

    const tableData = products.map(product => [
      this.formatCellValue(product.companyName),
      this.formatCellValue(product.annuityName),
      this.formatCellValue(product.bestRating),
      `${product.rates?.fixedRate?.toFixed(2) || 'N/A'}%`,
      `${product.rates?.rateGuaranteedYears || 'N/A'}y`,
      `$${product.premiumMin_NQ?.toLocaleString() || '0'}-${product.premiumMax?.toLocaleString() || '0'}`,
      `${product.maxIssueAge_NQ || 'N/A'}/${product.maxIssueAge_QL || 'N/A'}`,
      this.formatCellValue(`${product.withdrawalAllowedYear1 || 'N/A'}/${product.withdrawalAllowed || 'N/A'}`)
    ]);

    doc.autoTable({
      head: [['Company', 'Product', 'Rating', 'Rate', 'Term', 'Premium Range', 'Ages', 'Withdrawals']],
      body: tableData,
      startY: startY + 10,
      styles: {
        fontSize: fontSize,
        cellPadding: orientation === 'portrait' ? 4 : 3,
        overflow: 'linebreak',
        cellWidth: 'wrap',
        lineColor: [67, 56, 202],
        lineWidth: 0.1,
        valign: 'top',
      },
      headStyles: {
        fillColor: [67, 56, 202], // Royal English Blue
        textColor: 255,
        fontStyle: 'bold',
        fontSize: fontSize + 1,
        valign: 'middle',
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252], // Light blue-gray
      },
      columnStyles: {
        0: { cellWidth: columnWidths[0], halign: 'left' },
        1: { cellWidth: columnWidths[1], halign: 'left' },
        2: { cellWidth: columnWidths[2], halign: 'center' },
        3: { cellWidth: columnWidths[3], halign: 'right' },
        4: { cellWidth: columnWidths[4], halign: 'center' },
        5: { cellWidth: columnWidths[5], halign: 'right' },
        6: { cellWidth: columnWidths[6], halign: 'center' },
        7: { cellWidth: columnWidths[7], halign: 'left' },
      },
      margin: { left: 20, right: 20 },
      tableWidth: 'auto',
      showHead: 'everyPage',
    });

    doc.save('arw-myga-rates-report.pdf');
  }

  static exportSearchResults(results: any[], searchCriteria: any): void {
    const orientation = this.determineOrientation(8, true);
    const doc = new jsPDF(orientation);
    const startY = this.createHeader(doc, 'Annuity Search Results');
    const fontSize = this.getOptimalFontSize(8, orientation);

    // Add search criteria
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text('Search Criteria:', 20, startY + 5);
    doc.setFont('helvetica', 'normal');
    doc.text(
      `Age: ${searchCriteria.age} | State: ${searchCriteria.state} | Type: ${searchCriteria.type} | Amount: $${searchCriteria.amount?.toLocaleString()} | Qualified: ${searchCriteria.qualified ? 'Yes' : 'No'}`,
      20,
      startY + 15
    );

    const tableData = results.map(annuity => [
      this.formatCellValue(annuity.companyName),
      this.formatCellValue(annuity.annuityName),
      this.formatCellValue(annuity.annuityCode),
      annuity.annuityType,
      this.formatCellValue(annuity.bestRating),
      `$${annuity.premiumMax?.toLocaleString()}`,
      `${annuity.maxIssueAge_NQ}/${annuity.maxIssueAge_QL}`,
      `${annuity.surrenderPeriodYears}y`
    ]);

    doc.autoTable({
      head: [['Company', 'Product', 'Code', 'Type', 'Rating', 'Max Premium', 'Ages', 'Surrender']],
      body: tableData,
      startY: startY + 25,
      styles: {
        fontSize: fontSize,
        cellPadding: 3,
        overflow: 'linebreak',
        cellWidth: 'wrap',
      },
      headStyles: {
        fillColor: [167, 139, 250], // Updated purple
        textColor: 255,
        fontStyle: 'bold',
        fontSize: fontSize + 1,
      },
      alternateRowStyles: {
        fillColor: [245, 247, 250],
      },
      columnStyles: {
        0: { cellWidth: 25 },
        1: { cellWidth: 30 },
        2: { cellWidth: 18 },
        3: { cellWidth: 12 },
        4: { cellWidth: 15 },
        5: { cellWidth: 20 },
        6: { cellWidth: 15 },
        7: { cellWidth: 15 },
      },
    });

    doc.save('arw-search-results.pdf');
  }

  static exportAnnuityDetails(annuity: any): void {
    const doc = new jsPDF();
    let currentY = this.createHeader(doc, 'Annuity Product Details');

    // Basic Information
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Product Information', 20, currentY + 10);
    currentY += 20;

    const basicInfo = [
      ['Company', annuity.companyName],
      ['Product Name', annuity.annuityName],
      ['Product Code', annuity.annuityCode],
      ['Type', annuity.annuityType],
      ['Rating', annuity.bestRating],
      ['Surrender Period', `${annuity.surrenderPeriodYears} years`],
      ['Withdrawal Allowed', annuity.withdrawalAllowed],
      ['Year 1 Withdrawal', annuity.withdrawalAllowedYear1],
      ['Available Accounts', annuity.accountCount?.toString() || 'N/A']
    ];

    doc.autoTable({
      body: basicInfo,
      startY: currentY,
      styles: {
        fontSize: 10,
        cellPadding: 5,
      },
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: 40 },
        1: { cellWidth: 120 },
      },
      theme: 'plain',
    });

    currentY = (doc as any).lastAutoTable.finalY + 20;

    // State Availability
    if (currentY > 250) {
      doc.addPage();
      currentY = 20;
    }

    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('State Availability', 20, currentY);
    currentY += 10;

    const stateInfo = [
      ['Available States', annuity.statesAvailable || 'Not specified'],
      ['Not Available States', annuity.statesNotAvailable || 'None specified']
    ];

    doc.autoTable({
      body: stateInfo,
      startY: currentY,
      styles: {
        fontSize: 9,
        cellPadding: 5,
      },
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: 40 },
        1: { cellWidth: 120 },
      },
      theme: 'plain',
    });

    // Add surrender schedules if available
    if (annuity.surrenderYears && annuity.surrenderYears.length > 0) {
      currentY = (doc as any).lastAutoTable.finalY + 20;
      
      if (currentY > 250) {
        doc.addPage();
        currentY = 20;
      }

      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('Surrender Charge Schedules', 20, currentY);
      currentY += 10;

      annuity.surrenderYears.forEach((schedule: any, index: number) => {
        if (currentY > 240) {
          doc.addPage();
          currentY = 20;
        }

        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text(`Schedule ${index + 1}`, 20, currentY);
        currentY += 10;

        const scheduleData = [
          ['States', schedule.states],
          ['Age Range', `${schedule.fromAge} - ${schedule.toAge || 'No limit'}`],
          ['Premium Range', `$${schedule.premiumMin_NQ?.toLocaleString()} - $${schedule.premiumMax?.toLocaleString()}`]
        ];

        doc.autoTable({
          body: scheduleData,
          startY: currentY,
          styles: {
            fontSize: 9,
            cellPadding: 3,
          },
          columnStyles: {
            0: { fontStyle: 'bold', cellWidth: 30 },
            1: { cellWidth: 100 },
          },
          theme: 'plain',
        });

        currentY = (doc as any).lastAutoTable.finalY + 5;

        // Surrender rates by year
        if (schedule.ratesByYear && schedule.ratesByYear.length > 0) {
          const rateData = schedule.ratesByYear.map((rate: any) => [
            `Year ${rate.year}`,
            `${rate.rate}%`
          ]);

          doc.autoTable({
            head: [['Year', 'Surrender Rate']],
            body: rateData,
            startY: currentY,
            styles: {
              fontSize: 8,
              cellPadding: 3,
            },
            headStyles: {
              fillColor: [249, 115, 22], // Orange
              textColor: 255,
              fontStyle: 'bold',
            },
            columnStyles: {
              0: { cellWidth: 30 },
              1: { cellWidth: 30 },
            },
          });

          currentY = (doc as any).lastAutoTable.finalY + 15;
        }
      });
    }

    doc.save(`arw-annuity-details-${annuity.annuityCode}.pdf`);
  }

  static exportGeneric(options: PDFExportOptions): void {
    const hasLongText = options.columns.some(col =>
      options.data.some(item => item[col.key]?.toString().length > 50)
    );
    const orientation = this.determineOrientation(options.columns.length, hasLongText);
    const doc = new jsPDF(orientation);
    const startY = this.createHeader(doc, options.title, options.includeTimestamp);
    const fontSize = this.getOptimalFontSize(options.columns.length, orientation);
    const pageWidth = doc.internal.pageSize.getWidth();
    const columnWidths = this.calculateColumnWidths(options.columns, pageWidth);

    // Dynamic text truncation based on column count and orientation
    const maxLengths = options.columns.map((col, index) => {
      if (orientation === 'landscape') {
        if (options.columns.length > 12) return 12;
        if (options.columns.length > 10) return 15;
        if (options.columns.length > 8) return 20;
        return 25;
      } else {
        // Portrait orientation - more conservative truncation
        if (options.columns.length > 8) return 10;
        if (options.columns.length > 6) return 15;
        if (options.columns.length > 4) return 20;
        return 30;
      }
    });

    const tableData = options.data.map(item =>
      options.columns.map((col, index) => {
        const value = item[col.key];
        if (typeof value === 'number') {
          return value.toLocaleString();
        }
        return this.formatCellValue(value);
      })
    );

    doc.autoTable({
      head: [options.columns.map(col => col.label)],
      body: tableData,
      startY: startY + 10,
      styles: {
        fontSize: fontSize,
        cellPadding: orientation === 'portrait' ? 4 : 3,
        overflow: 'linebreak',
        cellWidth: 'wrap',
        lineColor: [67, 56, 202],
        lineWidth: 0.1,
        valign: 'top',
      },
      headStyles: {
        fillColor: [67, 56, 202], // Royal English Blue
        textColor: 255,
        fontStyle: 'bold',
        fontSize: fontSize + 1,
        valign: 'middle',
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252], // Light blue-gray
      },
      columnStyles: options.columns.reduce((styles, col, index) => {
        styles[index] = {
          cellWidth: columnWidths[index],
          minCellWidth: orientation === 'portrait' ? 20 : 15,
          halign: ['number', 'currency'].includes(typeof options.data[0]?.[col.key]) ? 'right' : 'left'
        };
        return styles;
      }, {} as any),
      margin: { left: 20, right: 20 },
      tableWidth: 'auto',
      showHead: 'everyPage',
    });

    doc.save(options.filename);
  }

  static exportWithColumnSelection(options: PDFExportOptions & { selectedColumns: string[] }): void {
    // Filter columns based on selection
    const selectedColumnConfigs = options.columns.filter(col =>
      options.selectedColumns.includes(col.key)
    );

    // Determine if we need landscape orientation based on selected columns
    const hasLongText = selectedColumnConfigs.some(col =>
      options.data.some(item => item[col.key]?.toString().length > 50)
    );
    const forceWide = selectedColumnConfigs.length > 6;
    const orientation = this.determineOrientation(selectedColumnConfigs.length, hasLongText, forceWide);
    
    const doc = new jsPDF(orientation);
    const startY = this.createHeader(doc, options.title, options.includeTimestamp);
    const fontSize = this.getOptimalFontSize(selectedColumnConfigs.length, orientation);
    const pageWidth = doc.internal.pageSize.getWidth();
    const columnWidths = this.calculateColumnWidths(selectedColumnConfigs, pageWidth);

    // No text truncation - display full data
    const tableData = options.data.map(item =>
      selectedColumnConfigs.map((col, index) => {
        const value = item[col.key];
        if (typeof value === 'number') {
          return value.toLocaleString();
        }
        return this.formatCellValue(value); // No truncation
      })
    );

    doc.autoTable({
      head: [selectedColumnConfigs.map(col => col.label)],
      body: tableData,
      startY: startY + 10,
      styles: {
        fontSize: fontSize,
        cellPadding: orientation === 'portrait' ? 4 : 3,
        overflow: 'linebreak',
        cellWidth: 'wrap',
        lineColor: [67, 56, 202],
        lineWidth: 0.1,
        valign: 'top',
        minCellHeight: 8,
      },
      headStyles: {
        fillColor: [67, 56, 202], // Royal English Blue
        textColor: 255,
        fontStyle: 'bold',
        fontSize: fontSize + 1,
        valign: 'middle',
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252], // Light blue-gray
      },
      columnStyles: selectedColumnConfigs.reduce((styles, col, index) => {
        styles[index] = {
          cellWidth: columnWidths[index],
          minCellWidth: orientation === 'portrait' ? 20 : 15,
          halign: ['number', 'currency'].includes(typeof options.data[0]?.[col.key]) ? 'right' : 'left'
        };
        return styles;
      }, {} as any),
      margin: { left: 15, right: 15 },
      tableWidth: 'auto',
      showHead: 'everyPage',
      pageBreak: 'auto',
      rowPageBreak: 'avoid',
    });

    doc.save(options.filename);
  }
}

export default PDFExportService;