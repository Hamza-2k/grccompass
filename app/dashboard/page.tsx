"use client";

import styles from "./grc-matrix.module.css";
import StatsCard from "./components/statscard";
import InteractableTable from "./components/table";
import FilterPanel from "./components/filterpanel";
import { Filters, StatCard } from "./types/grc-matrix-types";

// Delete. retriever from supabase
const tempData: Filters = {
  jurisdiction: ["Canada", "US"],
  industry: ["Finanace", "Fishing :)"],
  topicDomain: ["Operational Resillience", "cybersecurity"],
  type: ["Framework", "Act/Law"],
  enforcement: ["Mandatory", "Voluntary"],
};

export default function GRCMatrixPage() {
  // This page will eventually get data from supabase for now using static data.
  // It's fine to call supabase directly in this component (client component) as we're using row level security
  // and all data fetching is scoped to the logged in user. We can also use server components and call supabase
  // there if we want, but it's not necessary for security purposes.

  // Stats card is dynamically filled.
  // Add logic to fill in value on table data. Can change add/remove cards as we wish.
  const statsData: StatCard[] = [
    { label: "Frameworks", value: 4 },
    { label: "jurisdiction", value: 3 },
    { label: "industries", value: 2 },
    { label: "Mandatory", value: 1 },
  ];

  // Retrieve this data from data base. Figure out how to deal with multiple rows.
  const tempTableData = [
    {
      name: "NIST Cybersecurity Framework",
      type: "Framework",
      jur: "US",
      ind: ["Cross-Industry", "Government", "Financial Services"],
      topics: ["Cybersecurity", "Risk Management"],
      enf: "Voluntary",
      date: "2014-02",
      desc: "Voluntary framework of standards, guidelines, and practices for managing cybersecurity risk.",
    },
  ];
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
    "More Details",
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
      <StatsCard stats={statsData} />

      {/* Filter panel: Add callback functionality */}
      <FilterPanel onAction={(something: any) => "nothing"} />
      {/* Table: Add button functionality for more details */}
      <InteractableTable
        data={tempTableData}
        headers={columnHeader}
        hasExport={true}
        hasSearch={true}
        buttonFunc={(id: number) => "nothing"}
      />
    </>
  );
}
