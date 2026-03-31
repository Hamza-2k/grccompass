import { table } from "console";
import styles from "./table.module.css";
import { Row } from "@/app/dashboard/types/table-types";
import { DataRow } from "../types/grc-matrix-types";
import { ExpandableCell } from "./helper/Expandable";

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
  // Other row cell styling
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
  buttonFunc,
  hasSearch,
}: {
  data: DataRow[];
  headers: string[]; // Object with string key/
  hasExport: boolean;
  hasSearch: boolean;
  buttonFunc: any;
}) {
  // Get keys. These are for mapping only. Not table header.
  const tableHeaders = data.length === 0 ? [] : Object.keys(data[0]);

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
            />
          </div>
        )}
        {hasExport && (
          // Need to add logit to export button
          <button
            className={`${styles.btnSm} ${styles.btnPrimary}`}
            type="button"
          >
            Export
          </button>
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
          {data.length === 0 ? (
            <tbody>
              <tr></tr>
            </tbody>
          ) : (
            <tbody>
              {data.map((row, index) => (
                <tr key={index}>
                  {tableHeaders.map((header) => {
                    return (
                      <td key={header}>{cellStyle(header, row[header])}</td>
                    );
                  })}
                  <td>
                    {/* Need to add logic so that is grabs id of row and calls buttonFunc*/}
                    {row.name && row.name.length > 0 &&
                    <button
                      className={`${styles.btnSm} ${styles.blue}`}
                      onClick={buttonFunc}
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
