"use client";

import styles from "./filterpanel.module.css";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { use, useEffect, useState } from "react";


type Filter = {
  id: string;
  label: string;
};

type Props = { onAction?: (updateTables: any) => any };

// Parameter Prop is callback function to parent on state change of selected filters.
export default function FilterPanel({ onAction }: Props) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedJurisdiction, setJurisdiction] = useState("*");
  const [selectedIndSec, setIndSec] = useState("*");
  const [selectedCompliance, setCompliance] = useState("*");
  const [selectedType, setType] = useState("*");
  const [selectedEnforcement, setEnforcement] = useState("*");


  // Call super base to populate the following filters.
  const [jurFilters, setJurFilters] = useState<Filter[]>([]);
  const [indSecFilters, setIndSecFilters] = useState<Filter[]>([]);
  const [complianceFilters, setComplianceFilters] = useState<Filter[]>([]);
  // type/enforcement is an enum. don't need to query database (We should import all types from database)
  useEffect(() => {
    onAction?.({
      jurisdictionId: selectedJurisdiction,
      industryId: selectedIndSec,
      complianceId: selectedCompliance,
      type: selectedType,
      enforcement: selectedEnforcement,
    });
  }, [selectedJurisdiction, selectedIndSec, selectedCompliance, selectedType, selectedEnforcement]);

  const typeFilters: string[] = [
    "regulation",
    "standard",
    "guideline",
    "best_practice",
    "certification",
    "framework",
    "act/law",
    "directive",
  ];
  const enforcementFilter: string[] = [
    "pending",
    "active",
    "sunset",
    "repealed",
    "proposed",
    "voluntary",
  ];

  // Fetch filters. All or nothing.
  useEffect(() => {
    let isMounted = true;
    const fetchFilters = async () => {
      try {
        setLoading(true);
        setError(null);

        const supabase = getBrowserSupabase();

        const [jurResponse, indResponse, compResponse] = await Promise.all([
          supabase.from("jurisdiction").select("jurisdiction_id, name"),
          supabase.from("industry").select("industry_id, name"),
          // supabase.from("").select(), // sector combine with industry?
          supabase.from("compliance_domain").select("domain_id, name"),
        ]);


        // Check if any query returned an error
        const errorCheck =
          jurResponse.error ?? indResponse.error ?? compResponse.error;
        if (errorCheck) throw errorCheck;
        if (!isMounted) return;

        // Store data in proper tables
        setJurFilters(
          (jurResponse.data ?? []).map((row) => ({
            id: String(row.jurisdiction_id),
            label: row.name,
          })),
        );

        setIndSecFilters(
          (indResponse.data ?? []).map((row) => ({
            id: String(row.industry_id),
            label: row.name,
          })),
        );

        setComplianceFilters(
          (compResponse.data ?? []).map((row) => ({
            id: String(row.domain_id),
            label: row.name,
          })),
        );

        
      } catch (err: any) {
        console.log(err.message);
        if (isMounted) setError(err.message);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchFilters();
    return () => {
      isMounted = false;
    };
  }, []);

  // Can swap to Spinner in loading.tsx
  if (loading) return <div>Loading...</div>;
  if (error) return <div>An error occured in retrieving filters: {error}</div>;

const handleChange = (filterType: string, value: string) => {
  if (filterType === "jurisdiction") {
    setJurisdiction(value);
  } else if (filterType === "industry") {
    setIndSec(value);
  } else if (filterType === "compliance") {
    setCompliance(value);
  } else if (filterType === "type") {
    setType(value);
  } else if (filterType === "enforcement") {
    setEnforcement(value);
  }
};
  return (
    <>
      <div className={styles.filterCard}>
        <div className={styles.filterCardHd}>
          <div className={styles.filterCardTitle}>
            {/* SVG filter icon https://flowbite.com/icons/ */}
            <svg
              className="w-6 h-6 text-gray-800 dark:text-white"
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              fill="none"
              viewBox="0 0 24 24"
            >
              <path
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="2"
                d="M18.796 4H5.204a1 1 0 0 0-.753 1.659l5.302 6.058a1 1 0 0 1 .247.659v4.874a.5.5 0 0 0 .2.4l3 2.25a.5.5 0 0 0 .8-.4v-7.124a1 1 0 0 1 .247-.659l5.302-6.059c.566-.646.106-1.658-.753-1.658Z"
              />
            </svg>
            Filters
          </div>
          {/* Add on click reset filter logic */}
          <button className={styles.clearAllBtn} type="button" onClick={() => {
            setJurisdiction("*");
            setIndSec("*");
            setCompliance("*");
            setType("*");
            setEnforcement("*");
          }}>
            Clear all
          </button>
        </div>

        <div className={styles.filtersGrid}>
          <div className={styles.group}>
            <label>Jurisdiction</label>
            {/* Add state and on change logic  */}
            <select
              title="jurdiction"
              className={styles.select}
              value={selectedJurisdiction}
              onChange={(e) => handleChange("jurisdiction", e.target.value)}
            >
              <option value="*">All Jurisdictions</option>
              {jurFilters.map((option) => {
                return (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                );
              })}
            </select>
          </div>

          <div className={styles.group}>
            <label>Industry / Sector</label>
            {/* Add state and on change logic  */}
            <select
              title="Industry_Sector"
              className={styles.select}
              value={selectedIndSec}
              onChange={(e) => handleChange("industry", e.target.value)}
            >
              <option value="*">All Industries/Sectors</option>
              {indSecFilters.map((option) => {
                return (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                );
              })}
            </select>
          </div>

          <div className={styles.group}>
            <label>Compliance Domain</label>
            {/* Add state and on change logic  */}
            <select
              title="compliance_domain"
            
              className={styles.select}
              value={selectedCompliance}
              onChange={(e) => handleChange("compliance", e.target.value)}
            >
              <option value="*">All Compliance Domains</option>
              {complianceFilters.map((option) => {
                return (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                );
              })}
            </select>
          </div>

          <div className={styles.group}>
            <label>Regulation Type</label>
            {/* Add state and on change logic  */}
            <select
              title="type"
              className={styles.select}
              value={selectedType}
              onChange={(e) => handleChange("type", e.target.value)}
            >
              <option value="*">All Regulation Types</option>
              {typeFilters.map((option) => {
                return (
                  <option key={option} value={option}>
                    {option}
                  </option>
                );
              })}
            </select>
          </div>

          <div className={styles.group}>
            <label>Enforcement</label>
            {/* Add state and on change logic  */}
            <select
              title="enforcment"
              className={styles.select}
              value={selectedEnforcement}
              onChange={(e) => handleChange("enforcement", e.target.value)}
            >
              <option value="*">All Enforcement Types</option>
              {enforcementFilter.map((option) => {
                return (
                  <option key={option} value={option}>
                    {option}
                  </option>
                );
              })}
            </select>
          </div>
        </div>
      </div>
    </>
  );
}
