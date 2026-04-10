import { table } from "console";
import styles from "./table.module.css";
import { Row } from "@/app/dashboard/types/table-types";
import { DataRow } from "../types/grc-matrix-types";
import { ExpandableCell } from "./helper/Expandable";
import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Popover,PopoverTrigger,PopoverContent } from "../../../components/ui/popover"

// This function provides styling to individual data cells
function cellStyle(header: string, cellData: string | string[] | undefined) {
  // Tag row
  if (Array.isArray(cellData)) {
    return (
      <div className={styles.tagRow}>
        {cellData.map((value) => (
          <span key={value} className={styles.tablePill}>
            
            {value}
          </span>
        ))}
      </div>
    );
  }
  const cellHeader = header.toLowerCase();
  const valueLower = cellData?.toLowerCase();
   
  
  switch (cellHeader) {
    case "name":
      return <div className={styles.cellName}>{cellData}</div>;
    case "type":
    case "jurisdiction":
    case "industry":
    case "topics":
      return <span className={styles.tablePill}>{cellData}</span>;
    case "enforcement":
      if (valueLower === "voluntary") {
        return (
          <span className={`${styles.tablePill} ${styles.green}`}>
            {cellData}
          </span>
        );
      } else if (valueLower === "active") {
        // Changes active -> Mandatory
        return (
          <span className={`${styles.tablePill} ${styles.red}`}>Mandatory</span>
        );
      } else {
        return <span className={styles.tablePill}>{cellData}</span>;
      }
    case "effective_date":
      return <span className={styles.cellDefault}>{cellData}</span>;
    default:
      return <ExpandableCell text={cellData ?? ""} />;
   
  }
}
export default function InteractableTable({
  data,
  headers,
  hasExport,
  typeExport,
  buttonFunc,
  hasSearch,
}: {
  data: DataRow[];
  headers: string[]; // Object with string key/
  hasExport: boolean;
  typeExport: any;
  hasSearch: boolean;
  buttonFunc: any;
}) {
const router = useRouter();
const [query, setQuery] = useState("");
const [selectedRows, setSelectedRows] = useState(new Set());
  const filteredData = useMemo(() => {
    if (!query) return data;
    const q = query.trim().toLowerCase();
    return data.filter((r) => {
      const nameVal = (r as any).name;
      const nameStr = Array.isArray(nameVal)
        ? nameVal.join(" ")
        : String(nameVal ?? "");
      return nameStr.toLowerCase().includes(q);
    });
  }, [data, query]);

  const tableHeaders = filteredData.length === 0 ? [] : Object.keys(filteredData[0]);

  return (
    <div className={styles.tableCard}>
      {/* Search bar / button */}
      <div className={styles.tableActions}>
        {hasSearch && (
          <div className={styles.searchWrap}>
            <span className={styles.searchIcon}>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </span>
            {/* Need to add logic to search bar. Filter data recieved. Not search database. */}
            
            <input
              className={styles.searchInput}
              type="text"
              placeholder="Search frameworks…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        )}
          {hasExport && (
          <Popover>
        <PopoverTrigger className={`${styles.btnSm} ${styles.btnPrimary}`}
          type="button">
  
          Export
        </PopoverTrigger>

    <PopoverContent className="w-56 p-2">
      <div className="flex flex-col gap-2">
        <button
          className="w-full text-left px-3 py-2 rounded hover:bg-gray-100"
          onClick={() => {typeExport('PDF')}}
        >
          PDF
        </button>

        <button
          className="w-full text-left px-3 py-2 rounded hover:bg-gray-100"
          onClick={() => {typeExport('CSV')}}
        >
          CSV
        </button>

        <button
          className="w-full text-left px-3 py-2 rounded hover:bg-gray-100"
          onClick={()=>{typeExport('Excel')}}
        >
          Excel
        </button>
      </div>
    </PopoverContent>
  </Popover>
        )}
      </div>
      {/* Actual table */}
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              {headers.map((header) => (
                <th key={header}>{header}</th>
              ))}
            </tr>
          </thead>
          {/* Display empty row if no data */}
          {filteredData.length === 0 ? (
            <tbody>
              <tr></tr>
            </tbody>
          ) : (
            <tbody>
              {filteredData.map((row, index) => (
              <tr
              
                key={index}
                onClick={() => {
                  setSelectedRows(prev => {
                    const newSet = new Set(prev);

                    if (newSet.has(row.name)) {
                      newSet.delete(row.name); // unselect
                    } else {
                      newSet.add(row.name); // select
                    }

                    return newSet;
                  });
                }}
                className={selectedRows.has(row.name) ? styles.rowActive : ""}
>
                  {tableHeaders.map((header) => {

                    return (
                      <td key={header}
                      className={selectedRows.has(row.name) ? styles.rowActive : ""}      

                      onClick={() => buttonFunc(row.name)}
                      >
                        {cellStyle(header, row[header])}
                        </td>
                    );
                  })}
                  <td>
                   
                    {/* Need to add logic so that is grabs id of row and calls buttonFunc*/}
                    {row.name && row.name.length > 0 &&
                    <button
                      className={`${styles.btnSm} ${styles.blue}`}
                      onClick={() => router.push(`/dashboard/details/${row.name}`)}
                      type="button"
                    >
                      Details
                    </button>
                    }
                  </td>
                </tr>
              ))}
            </tbody>
          )}
        </table>
      </div>
    </div>
  );
}
