import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export const exportToPDF = (frameworks: any[]) => {
  const cleanedFrameworks = frameworks.map((item: any) => ({
    name: item.name,
    type: item.regulation_type,
    jurisdiction: item.jurisdictions?.join(", "),
    industry: item.industries?.join(", "),
    topics: item.topic_domains?.join(", "),
    enforcement: item.enforcement,
    date: item.effective_date,
    description: item.description,
  }));

  const doc = new jsPDF({
    orientation: "landscape", 
    unit: "mm",
    format: "legal",
    
  });

  autoTable(doc, {
    head: [Object.keys(cleanedFrameworks[0])],
    body: cleanedFrameworks.map((row) => Object.values(row)),
    styles: {
      fontSize: 7,
      cellWidth: "wrap",
      overflow: "linebreak",
    },
    columnStyles: {
      7: { cellWidth: 100 }, // make description even wider
    },
    margin: { top: 5 }
  });

  doc.save("Compliance Applicability Summary.pdf");
};