"use client";

import styles from "./grc-matrix.module.css";
import StatsCard from "./components/statscard";
import InteractableTable from "./components/table";
import FilterPanel from "./components/filterpanel";
import { Filters, StatCard,DataRow } from "./types/grc-matrix-types";
import { useEffect, useRef, useState } from "react";
import { getBrowserSupabase } from "@/lib/supabase/client";



export default function GRCMatrixPage() {
const [updatedRow, setUpdatedRow] = useState<DataRow[]>([]);
const request=useRef(0)
console.log("Updated row state in GRCMatrixPage:", updatedRow);

  // This page will eventually get data from supabase for now using static data.
  // It's fine to call supabase directly in this component (client component) as we're using row level security
  // and all data fetching is scoped to the logged in user. We can also use server components and call supabase
  // there if we want, but it's not necessary for security purposes.

  // Stats card is dynamically filled.
  // Add logic to fill in value on table data. Can change add/remove cards as we wish.

  function calculateStats(data: DataRow[]): StatCard[] {
    const frameworks = data.length;

   return [
      { label: "Frameworks", value: frameworks },
      { label: "Jurisdictions", value:  new Set(data.map(row => row.jurisdiction)).size },
      { label: "Industries", value: new Set(data.flatMap(row => row.industry)).size },
      { label: "Mandatory", value: data.filter(row => row.enforcement.toLowerCase() === "active").length },
    ];
  }

  // Retrieve this data from data base. Figure out how to deal with multiple rows.


  
async function handleDataUpdate(updatedFilters: Filters) {
  const supabase = getBrowserSupabase();  
      const myId = ++request.current; // capture this request's id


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

    console.log("RPC result:", { myId, data, error });

    if (myId !== request.current) {
      console.log("Discarding stale response", myId);
      return;
    }

    if (error) {
      console.error("RPC error:", error);
      setUpdatedRow([]);
      return;
    }

    // Map RPC rows to DataRow shape if present


    setUpdatedRow(data);
    }catch (err) {
      console.error("Error in handleDataUpdate:", err);
    }

    
  

    // This function will be called when filters are updated in the FilterPanel component.
    // You can use the updatedFilters to fetch new data from your database and update the table.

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
        hasExport={true}
        hasSearch={true}
        buttonFunc={(id: number) => "nothing"}
      />
    </>
  );
}
