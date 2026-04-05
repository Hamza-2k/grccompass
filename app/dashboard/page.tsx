"use client";
import styles from "./grc-matrix.module.css";
import StatsCard from "./components/statscard";
import InteractableTable from "./components/table";
import FilterPanel from "./components/filterpanel";
import { Filters, StatCard,DataRow } from "./types/grc-matrix-types";
import { useRef, useState } from "react";
import { getBrowserSupabase } from "@/lib/supabase/client";
import {formats,exportToPDF}  from "./components/helper/formats/index"


export default function GRCMatrixPage() {
const [updatedRow, setUpdatedRow] = useState<DataRow[]>([]);//the array where we fetch data   from supabase and  populate the filter 
const [selectedRows, setSelectedRows] = useState<DataRow []>([]);//Selected row for export/reporting. ONLY used when user clicks on rows
const request=useRef(0)
//console.log(selectedRows)
  



  function calculateStats(data: DataRow[]): StatCard[] {
    const frameworks = data.length;
    console.log(data)
   return [
      { label: "Frameworks", value: frameworks },
      { label: "Jurisdictions", value:  new Set(data.flatMap(row => row.jurisdictions)).size },
      { label: "Industries", value: new Set(data.flatMap(row => row.industries)).size },
      { label: "Mandatory", value: data.filter(row => row.enforcement.toLowerCase() === "active").length },
    ];
  }

  
async function handleDataUpdate(updatedFilters: Filters) {
  const supabase = getBrowserSupabase();  
      const myId = ++request.current; // used to prevent re-rendering the page
try{
    const normalizeParam = (v?: string[] | string) => {
      if (v == null) return null;
      const arr = Array.isArray(v) ? v : [v];
      if (arr.includes("*")) return null;
      return arr;
    };

    const params = {
      p_jurisdiction_ids: normalizeParam(updatedFilters.jurisdictionId),
      p_industry_ids: normalizeParam(updatedFilters.industryId),
      p_domain_ids: normalizeParam(updatedFilters.complianceId),
      p_regulation_types: normalizeParam(updatedFilters.type),
      p_enforcement: normalizeParam(updatedFilters.enforcement),
    };

    const { data, error } = await supabase.rpc("filter_frameworks", params);


    if (myId !== request.current) {
      return;
    }

    if (error) {
      console.error("RPC error:", error);
      setUpdatedRow([]);
      return;
    }


    setUpdatedRow(data);
    }catch (err) {
      console.error("Error in handleDataUpdate:", err);
    }
    } 



function handleRow(name: string) {

  const row = updatedRow.find(row => row.name === name);


  if (!row) {
    console.error("Row not found for name:", name);
    return;
  }
  const Duplicate=selectedRows.find(row=>row.name===name)
  if (Duplicate) return;


  setSelectedRows([...selectedRows,row])
  
}

  // Object Keys in here HAVE to match keys in tableData
  const columnHeader = [
    "Name",
    "Regulation Type",
    "Jurisdiction",
    "Industry",
    "Topic Domain",
    "Enforcement",
    "Effective Date",
    "Description",
  ];


  return (
    <>
      <div className={styles.pageHeader}>
        <h1>GRC Framework Matrix</h1>
        <p>
          Filter and explore compliance frameworks, standards, and regulations
          across jurisdictions and industries.
        </p>
      </div>
      {/* Stat cards */}
       <StatsCard stats={calculateStats(updatedRow)} /> 


    <FilterPanel onAction={handleDataUpdate} />
   {/* Table: Add button functionality for more details */}
      <InteractableTable
        data={updatedRow}
        headers={columnHeader}
        hasExport={updatedRow.length>1?true:false}
        typeExport={(btn:string)=>{
            switch(btn){
              case 'Excel':
                formats.exportToExcel(selectedRows)
                break;

              case 'CSV':
                formats.exportToCSV(selectedRows)
              case 'Pdf':
                exportToPDF(selectedRows)
                break;



        }}}
        buttonFunc={handleRow}
        hasSearch={true}
      />
    </>
  );
}
