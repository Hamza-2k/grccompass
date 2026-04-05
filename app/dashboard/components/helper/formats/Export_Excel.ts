import * as XLSX from "xlsx";
import  saveAs  from "file-saver";
import {DataRow} from "./../../../types/grc-matrix-types"

 export const exportToExcel = (frameworks:DataRow[]) => {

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

  const worksheet = XLSX.utils.json_to_sheet(cleanedFrameworks);
  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(workbook, worksheet, "Frameworks");

  const excelBuffer = XLSX.write(workbook, {
    bookType: "xlsx",
    type: "array",
  });

  const data = new Blob([excelBuffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });

  saveAs(data, "Compliance Applicability Summary.xlsx");
};
export const exportToCSV = (frameworks:DataRow[]) => {
   const framework_row = Object.values(frameworks);
  const worksheet = XLSX.utils.json_to_sheet(framework_row);
  const csv = XLSX.utils.sheet_to_csv(worksheet);

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  saveAs(blob, "Compliance Applicability Summary.csv");
};
