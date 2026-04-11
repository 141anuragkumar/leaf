import jsPDF from "jspdf";
import "jspdf-autotable";

type ReportData = {
  totalViews: number;
  uniqueVisitors: number;
  dailyData: { date: string; views: number }[];
  deviceData: { name: string; value: number }[];
  topPages: { page: string; views: number }[];
  timeRange: string;
};

export async function generatePDFReport(data: ReportData) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  // Title
  doc.setFontSize(22);
  doc.setTextColor(0, 180, 160);
  doc.text("LEAFPREMIUM", 14, 25);
  doc.setFontSize(14);
  doc.setTextColor(100, 100, 100);
  doc.text("Analytics Report", 14, 33);

  // Time range
  doc.setFontSize(10);
  doc.setTextColor(150, 150, 150);
  const rangeLabel =
    data.timeRange === "today" ? "Today" :
    data.timeRange === "7d" ? "Last 7 Days" :
    data.timeRange === "30d" ? "Last 30 Days" : "All Time";
  doc.text(`Period: ${rangeLabel}`, 14, 40);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 46);

  // Divider
  doc.setDrawColor(0, 180, 160);
  doc.setLineWidth(0.5);
  doc.line(14, 50, pageWidth - 14, 50);

  // Summary Stats
  doc.setFontSize(12);
  doc.setTextColor(40, 40, 40);
  doc.text("Summary", 14, 60);

  (doc as any).autoTable({
    startY: 64,
    head: [["Metric", "Value"]],
    body: [
      ["Total Page Views", data.totalViews.toString()],
      ["Unique Visitors", data.uniqueVisitors.toString()],
      ["Avg Views/Visitor", data.uniqueVisitors > 0 ? (data.totalViews / data.uniqueVisitors).toFixed(1) : "0"],
    ],
    theme: "grid",
    headStyles: { fillColor: [0, 180, 160], textColor: [255, 255, 255] },
    styles: { fontSize: 10, cellPadding: 4 },
    margin: { left: 14, right: 14 },
  });

  let finalY = (doc as any).lastAutoTable.finalY + 12;

  // Device Breakdown
  if (data.deviceData.length > 0) {
    doc.setFontSize(12);
    doc.setTextColor(40, 40, 40);
    doc.text("Device Breakdown", 14, finalY);

    (doc as any).autoTable({
      startY: finalY + 4,
      head: [["Device", "Views", "Percentage"]],
      body: data.deviceData.map((d) => [
        d.name.charAt(0).toUpperCase() + d.name.slice(1),
        d.value.toString(),
        data.totalViews > 0
          ? `${((d.value / data.totalViews) * 100).toFixed(1)}%`
          : "0%",
      ]),
      theme: "grid",
      headStyles: { fillColor: [0, 180, 160], textColor: [255, 255, 255] },
      styles: { fontSize: 10, cellPadding: 4 },
      margin: { left: 14, right: 14 },
    });

    finalY = (doc as any).lastAutoTable.finalY + 12;
  }

  // Top Pages
  if (data.topPages.length > 0) {
    if (finalY > 230) {
      doc.addPage();
      finalY = 20;
    }

    doc.setFontSize(12);
    doc.setTextColor(40, 40, 40);
    doc.text("Top Pages", 14, finalY);

    (doc as any).autoTable({
      startY: finalY + 4,
      head: [["Page", "Views"]],
      body: data.topPages.map((p) => [p.page, p.views.toString()]),
      theme: "grid",
      headStyles: { fillColor: [0, 180, 160], textColor: [255, 255, 255] },
      styles: { fontSize: 10, cellPadding: 4 },
      margin: { left: 14, right: 14 },
    });

    finalY = (doc as any).lastAutoTable.finalY + 12;
  }

  // Daily Traffic
  if (data.dailyData.length > 0) {
    if (finalY > 200) {
      doc.addPage();
      finalY = 20;
    }

    doc.setFontSize(12);
    doc.setTextColor(40, 40, 40);
    doc.text("Daily Traffic", 14, finalY);

    (doc as any).autoTable({
      startY: finalY + 4,
      head: [["Date", "Views"]],
      body: data.dailyData.map((d) => [d.date, d.views.toString()]),
      theme: "grid",
      headStyles: { fillColor: [0, 180, 160], textColor: [255, 255, 255] },
      styles: { fontSize: 10, cellPadding: 4 },
      margin: { left: 14, right: 14 },
    });
  }

  // Footer
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(
      `Page ${i} of ${pageCount} | LeafPremium Analytics`,
      pageWidth / 2,
      doc.internal.pageSize.getHeight() - 10,
      { align: "center" }
    );
  }

  doc.save(`leafpremium-report-${data.timeRange}-${new Date().toISOString().split("T")[0]}.pdf`);
}
