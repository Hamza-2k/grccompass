import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export const exportToPDF = (frameworks: any[]) => {
  // Clean + format data (same idea as Excel)
const cleanedFrameworks = frameworks.map((item: any) => ({
  name: item.name,
  type: item.regulation_type,
  jurisdiction: item.jurisdictions?.join(','),
  industry: item.industries?.join(','),
  topics: item.topic_domains?.join(','),
  enforcement: item.enforcement,
  date: item.effective_date,
  description: item.description,
}));

  const doc = new jsPDF();

  autoTable(doc, {
    head: [Object.keys(cleanedFrameworks[0])],
    body: cleanedFrameworks.map((row) => Object.values(row)),
    styles: {
      fontSize: 8,
      cellWidth: "wrap",
    },
    columnStyles: {
      7: { cellWidth: 60 }, // Description column wider
    },
    margin: { top: 10 },
  });

  doc.save("Compliance Applicability Summary.pdf");
};