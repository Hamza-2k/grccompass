"use client";

import styles from "./audit.module.css";
import { useEffect, useState, useRef } from "react";
import { getBrowserSupabase } from "@/lib/supabase/client";
// Json diff view from this library https://www.npmjs.com/package/json-diff-kit
import { Viewer, Differ, type DiffResult } from "json-diff-kit";
import "json-diff-kit/dist/viewer.css";
import ConfirmModal from "@/app/dashboard/update-metadata/components/confirmationModal";
import {
  supabaseInsert,
  supabaseUpdate,
  supabaseTwoKeyUpdate,
  supabaseDelete,
  supabaseTwoKeyDelete,
} from "@/lib/supabase/table-actions";

// Number of records retrieved per page
const RECORDS_RETRIEVED = 20;

interface AuditLogRecord {
  id: string;
  table: string;
  action: string;
  time: Date;
  user: string;
  before: any;
  after: any;
}

const tableToIdColumnMappingSchema: Record<string, string> = {
  compliance_domain: "domain_id",
  document: "document_id",
  framework: "framework_id",
  framework_version: "version_id",
  industry: "industry_id",
  jurisdiction: "jurisdiction_id",
  organization_attribute: "attribute_id",
  regulatory_authority: "authority_id",
  sector: "sector_id",
};

type ConfirmModalReference = {
  open: (message: string) => Promise<boolean>;
};

export default function AuditLogPage() {
  // UI state render when: loading/error
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [refreshData, setRefreshData] = useState<number>(0);

  // Page/table state
  const [currentPage, setCurrentPage] = useState(1);
  const [maxPages, setMaxPages] = useState(1); // Calculated/recalculated from query on mount / page switch
  const [auditData, setAuditData] = useState<AuditLogRecord[]>([]);

  // Differ Viewer State
  const [selectedAuditRow, setSelectedAuditRow] = useState<
    readonly [DiffResult[], DiffResult[]] | null
  >(null);
  const differ = new Differ({
    arrayDiffMethod: "lcs",
  });

  // Modal Reference
  const modalReference = useRef<ConfirmModalReference>(null);

  useEffect(() => {
    const controller = new AbortController();
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setFetchError(null);

        // Determine which records to retrieve
        const start = (currentPage - 1) * RECORDS_RETRIEVED;

        const supabase = getBrowserSupabase();

        const { data, count, error } = await supabase
          .from("audit_log")
          .select(
            "audit_id, table_name, operation_type, changed_at, old_data, new_data, user_email",
            { count: "exact" },
          )
          .order("changed_at", { ascending: false }) // Retrieves from newest to oldest
          .range(start, start + RECORDS_RETRIEVED - 1)
          .abortSignal(controller.signal);
        if (error) throw error;

        setAuditData(
          (data ?? []).map((row) => ({
            id: String(row.audit_id),
            table: String(row.table_name),
            action: String(row.operation_type),
            time: new Date(row.changed_at),
            user: String(row.user_email),
            before: row.old_data,
            after: row.new_data,
          })),
        );

        // Update max number of pages
        setMaxPages(Math.ceil((count ?? 0) / RECORDS_RETRIEVED));
      } catch (error: any) {
        if (error.name === "AbortError" || error.message?.includes("aborted")) {
          return; // Ignore
        }
        const message = error instanceof Error ? error.message : "";
        setFetchError(`Failed to load audit data: ${message}`);
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    fetchData();
    return () => controller.abort();
  }, [currentPage, refreshData]);

  const HandleRevert = async (record: AuditLogRecord) => {
    const action = record.action;

    if (action !== "DELETE") {
      // Check for record existence
      let exists: boolean = false;
      const supabase = getBrowserSupabase();
      if (record.table === "framework_dependency") {
        const id_1 = "framework_id";
        const id_2 = "depends_on_framework_id";
        const { data, error } = await supabase
          .from(record.table)
          .select(`${id_1}, ${id_2}`)
          .eq(id_1, record.after[id_1])
          .eq(id_2, record.after[id_2])
          .maybeSingle(); // Returns null if not found

        if (data) {
          exists = true;
        }
      } else {
        const id: string = tableToIdColumnMappingSchema[record.table];

        const { data, error } = await supabase
          .from(record.table)
          .select(id)
          .eq(id, record.after[id])
          .maybeSingle(); // Returns null if not found

        if (data) {
          exists = true;
        }
      }

      if (!exists) {
        const confirmed = await modalReference.current?.open(
          "Record doesn't exist anymore.",
        );
        return;
      }
    }

    // Confirmation on revert
    const confirmed = await modalReference.current?.open(
      "Are you sure you want to revert this action?",
    );
    if (!confirmed) {
      return;
    }

    // Revert action

    // Revert two key if framework dependency
    if (record.table === "framework_dependency") {
      let suc;
      let err;
      const id_field_1 = "framework_id";
      const id_field_2 = "depends_on_framework_id";
      if (record.action === "INSERT") {
        const {
          [id_field_1]: id_1,
          [id_field_2]: id_2,
          ...payload
        } = record.after;
        const { success, error } = await supabaseTwoKeyDelete(
          record.table,
          id_field_1,
          id_1,
          id_field_2,
          id_2,
          "/dashboard/audit-log",
        );

        suc = success;
        err = error;
      } else if (record.action === "UPDATE") {
        const {
          [id_field_1]: id_1,
          [id_field_2]: id_2,
          ...payload
        } = record.before;
        const { success, error } = await supabaseTwoKeyUpdate(
          record.table,
          id_field_1,
          id_1,
          id_field_2,
          id_2,
          payload,
          "/dashboard/audit-log",
        );

        suc = success;
        err = error;
      } else if (record.action === "DELETE") {
        const { success, error } = await supabaseInsert(
          record.table,
          record.before,
          "/dashboard/audit-log",
        );

        suc = success;
        err = error;
      }
      if (suc) {
        console.log("Action was reverted successfully.");
        setRefreshData((refreshData) => refreshData + 1);
      } else {
        console.error(err);
        alert(err);
      }
      return;
    }

    // Revert one primary key tables action
    let suc;
    let err;
    const id_field = tableToIdColumnMappingSchema[record.table];
    if (!id_field) {
      // Can't find table to id mapping
      err =
        "Table action reveresed not implemented for this table on front/backend.";
      console.error(err);
      alert(err);
      return;
    }

    if (record.action === "INSERT") {
      const { [id_field]: id, ...payload } = record.after;
      const { success, error } = await supabaseDelete(
        record.table,
        id_field,
        id,
        "/dashboard/audit-log",
      );

      suc = success;
      err = error;
    } else if (record.action === "UPDATE") {
      const { [id_field]: id, ...payload } = record.before;
      const { success, error } = await supabaseUpdate(
        record.table,
        id_field,
        id,
        payload,
        "/dashboard/audit-log",
      );

      suc = success;
      err = error;
    } else if (record.action === "DELETE") {
      const { [id_field]: id, ...payload } = record.before;
      const { success, error } = await supabaseInsert(
        record.table,
        payload,
        "/dashboard/audit-log",
      );

      suc = success;
      err = error;
    }
    if (suc) {
      console.log("Action was reverted successfully.");
      setRefreshData((refreshData) => refreshData + 1);
    } else {
      console.error(err);
      alert(err);
    }
    return;
  };

  if (isLoading || fetchError) {
    return (
      <>
        <div className={styles.pageHeader}>
          <h1>Audit log</h1>
          <p>View who made changes made in the database.</p>
        </div>
        {/* Placeholder/Error Message while retrieving data */}
        {isLoading ? (
          <p className={styles.statusText}>Loading tables...</p>
        ) : null}
        {fetchError ? <p className={styles.statusText}>{fetchError}</p> : null}
      </>
    );
  }
  return (
    <>
      <div className={styles.pageHeader}>
        <h1>Audit log</h1>
        <p>View who made changes made in the database.</p>
      </div>
      <div className={styles.container}>
        <div className={`${styles.buttonWrapper} ${styles.top}`}>
          <h1>
            You can only revert an insert/update if the record still exists.
          </h1>
          <button
            className={styles.button}
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((pageNum) => pageNum - 1)}
          >
            Previous
          </button>

          <p>
            {currentPage} / {maxPages}
          </p>

          <button
            className={styles.button}
            disabled={currentPage === maxPages}
            onClick={() => setCurrentPage((pageNum) => pageNum + 1)}
          >
            Next
          </button>
        </div>

        {/* Table */}
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Changed by</th>
                <th>Table</th>
                <th>Type of Change</th>
                <th>Date & Time</th>
                <th>View Change</th>
                <th>Reverse Action</th>
              </tr>
            </thead>

            <tbody>
              {auditData.map((row) => (
                <tr key={row.id}>
                  <td>{row.user}</td>
                  <td>{row.table}</td>
                  <td>{row.action}</td>
                  <td>{row.time.toLocaleString()}</td>
                  <td>
                    <button
                      className={styles.button}
                      onClick={() =>
                        setSelectedAuditRow(differ.diff(row.before, row.after))
                      }
                    >
                      Details
                    </button>
                  </td>
                  <td>
                    <button
                      className={styles.button}
                      onClick={() => HandleRevert(row)}
                    >
                      Revert
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Json Diff Modal/Viewer */}
        {selectedAuditRow !== null && (
          <div
            className={styles.overlay}
            onClick={() => setSelectedAuditRow(null)}
          >
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
              <div className={styles.actions}>
                <button
                  onClick={() => setSelectedAuditRow(null)}
                  className={styles.button}
                >
                  Exit
                </button>
              </div>

              <div className={styles.diffContainer}>
                <Viewer
                  diff={selectedAuditRow}
                  indent={4}
                  lineNumbers={true}
                  highlightInlineDiff={true}
                />
              </div>
            </div>
          </div>
        )}
      </div>
      <ConfirmModal ref={modalReference} />
    </>
  );
}
