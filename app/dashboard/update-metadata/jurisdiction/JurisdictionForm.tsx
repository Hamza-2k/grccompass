"use client";

import styles from "../update-metadata.module.css";
import { useState, useEffect, useRef } from "react";
import ConfirmModal from "../components/confirmationModal";
import { getBrowserSupabase } from "@/lib/supabase/client";
import {
  supabaseInsert,
  supabaseUpdate,
  supabaseDelete,
} from "@/lib/supabase/table-actions";

type InteractionType = "update" | "delete" | "insert";
type JurisdictionType = "global" | "country" | "state_province" | "region" | "";

interface JurDropdown {
  id: JurisdictionType;
  label: string;
}

interface JurisdictionData {
  jurisdiction_id: string;
  name: string;
  jurisdiction_type: JurisdictionType;
  parent_jurisdiction_id: string | null;
}

interface SelectedInfo extends JurisdictionData {
  parent_name: string | null;
}

const jurisdictionType: JurDropdown[] = [
  {
    id: "global",
    label: "Global",
  },
  {
    id: "country",
    label: "Country",
  },
  {
    id: "state_province",
    label: "State/Province",
  },
  {
    id: "region",
    label: "Region",
  },
];

type ConfirmModalReference = {
  open: (message: string) => Promise<boolean>;
};

export default function JurisdictionForm() {
  // Modal Reference
  const modalReference = useRef<ConfirmModalReference>(null);
  // State
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [supabaseError, setSupabaseError] = useState<string | null>(null);
  const [interaction, setInteraction] = useState<InteractionType>("insert");
  const [refreshData, setRefreshData] = useState<number>(0);

  // Jurisdiction data
  const [jurData, setJurData] = useState<JurisdictionData[]>([]);

  // Insert/Update State
  const [name, setName] = useState<string>("");
  const [type, setType] = useState<JurisdictionType>("");
  const [parentID, setParentID] = useState<string>("");
  // Selected id for update/delete
  const [selectedJur, setSelectedJur] = useState<string>("");
  const [selectedInfo, setSelectedInfo] = useState<SelectedInfo | null>(null);

  // Resets state when toggled / submitted form
  const ResetFields = () => {
    setName("");
    setType("");
    setParentID("");
    setSelectedJur("");
    setSelectedInfo(null);
  };

  // Checks type
  const isJurisdictionType = (value: unknown): value is JurisdictionType =>
    value === "global" ||
    value === "country" ||
    value === "state_province" ||
    value === "region";

  // Retrieve Jurisdiction data
  useEffect(() => {
    const controller = new AbortController();
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setSupabaseError(null);

        const supabase = getBrowserSupabase();

        const { data: jurisdictionData, error: jurisdictionError } =
          await supabase
            .from("jurisdiction")
            .select(
              "jurisdiction_id, name, jurisdiction_type, parent_jurisdiction_id",
            )
            .order("name", { ascending: true })
            .abortSignal(controller.signal);
        if (jurisdictionError) throw jurisdictionError;

        setJurData(
          (jurisdictionData ?? []).map((row) => {
            const jurType = row.jurisdiction_type;

            return {
              jurisdiction_id: String(row.jurisdiction_id),
              name: String(row.name),
              jurisdiction_type: isJurisdictionType(jurType) ? jurType : "",
              parent_jurisdiction_id:
                row.parent_jurisdiction_id == null
                  ? null
                  : String(row.parent_jurisdiction_id),
            };
          }),
        );
      } catch (error: any) {
        if (error.name === "AbortError" || error.message?.includes("aborted")) {
          return; // Ignore
        }
        const message = error instanceof Error ? error.message : "";
        setSupabaseError(
          `Failed to load retrieve Jurisdiction data: ${message}`,
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    fetchData();
    return () => controller.abort();
  }, [refreshData]);

  // Insert handle
  const onInsert = async (event: React.SubmitEvent) => {
    event.preventDefault();

    const payload = {
      name: name,
      jurisdiction_type: type,
      parent_jurisdiction_id: parentID.length > 0 ? parentID : null,
    };

    // Confirm insert
    const confirmed = await modalReference.current?.open(
      "Are you sure you want to insert this Jurisdiction metadata?",
    );
    if (!confirmed) {
      console.log("Canceled");
      return;
    }

    const { success, error } = await supabaseInsert(
      "jurisdiction",
      payload,
      "/dashboard/update-metadata/jurisdiction",
    );

    if (success) {
      console.log("Insertion was successful.");
      ResetFields();
      setRefreshData((refreshData) => refreshData + 1);
    } else {
      console.error(error);
      alert(error);
    }
  };

  // Update handle
  const onUpdate = async (event: React.SubmitEvent) => {
    event.preventDefault();

    if (selectedInfo === null) {
      const errorMessage = "Error in retrieving selected Jurisdiction fields.";
      console.error(errorMessage);
      alert(errorMessage);
      return;
    }

    // Updates all fields... Either to new value or previous value.
    const payload = {
      name: name.length > 0 ? name : selectedInfo.name,
      jurisdiction_type:
        type.length > 0 ? type : selectedInfo.jurisdiction_type,
      parent_jurisdiction_id:
        parentID.length > 0 ? parentID : selectedInfo.parent_jurisdiction_id,
    };

    if (name.length === 0 && type.length === 0 && parentID.length === 0) {
      const _ = await modalReference.current?.open(
        "You made no changes. Click confirm/cancel to exit.",
      );
      return;
    }
    // Confirm update
    const confirmed = await modalReference.current?.open(
      "Are you sure you want to update this Jurisdiction metadata?",
    );
    if (!confirmed) {
      console.log("Canceled");
      return;
    }

    const { success, error } = await supabaseUpdate(
      "jurisdiction",
      "jurisdiction_id",
      selectedJur,
      payload,
      "/dashboard/update-metadata/jurisdiction",
    );

    if (success) {
      console.log("Update was successful.");
      ResetFields();
      setRefreshData((refreshData) => refreshData + 1);
    } else {
      console.error(error);
      alert(error);
    }
  };

  // Delete handle
  const onDelete = async (event: React.SubmitEvent) => {
    event.preventDefault();
    // Add delete info to message text
    const confirmed = await modalReference.current?.open(
      "Are you sure you want to delete this Jurisdiction metadata?",
    );
    if (!confirmed) {
      console.log("Canceled");
      return;
    }

    const { success, error } = await supabaseDelete(
      "jurisdiction",
      "jurisdiction_id",
      selectedJur,
      "/dashboard/update-metadata/jurisdiction",
    );

    if (success) {
      console.log("Deletion was successful.");
      ResetFields();
      setRefreshData((refreshData) => refreshData + 1);
    } else {
      console.error(error);
      alert(error);
    }
  };

  // Gets info of slected jurisdiction and stores in state
  const handleSelectedJur = (id: string) => {
    const selected = jurData.find((row) => row.jurisdiction_id === id);

    if (selected === undefined) {
      setSelectedInfo(null);
      setSelectedJur("");
      return;
    }

    const selectedParent = jurData.find(
      (row) => row.jurisdiction_id === selected.parent_jurisdiction_id,
    );

    if (selected === undefined) return;

    const info: SelectedInfo = {
      jurisdiction_id: selected.jurisdiction_id,
      name: selected.name,
      jurisdiction_type: selected.jurisdiction_type,
      parent_jurisdiction_id: selected.parent_jurisdiction_id
        ? selected.parent_jurisdiction_id
        : null,
      parent_name: selectedParent?.name ? selectedParent?.name : null,
    };

    setSelectedJur(id);
    setSelectedInfo(info);
  };

  // Error
  if (supabaseError !== null) {
    return (
      <div className={styles.formCard}>
        <p className={styles.statusText}>An unexpected error occured.</p>
        <p className={styles.statusText}>{supabaseError}</p>
      </div>
    );
  }

  // Loading/Retrieveing data.
  if (isLoading) {
    return (
      <div className={styles.formCard}>
        <p className={styles.statusText}>Loading data...</p>
      </div>
    );
  }

  return (
    <>
      <div className={styles.formCard}>
        {/* Toggle Select insert/update/delete */}
        <section className={styles.section}>
          <div className={styles.toggle}>
            <button
              className={`${styles.toggleButton} ${
                interaction === "insert" ? styles.toggleButtonActive : ""
              }`}
              type="button"
              onClick={() => {
                setInteraction("insert");
                ResetFields();
              }}
            >
              Insert
            </button>
            <button
              className={`${styles.toggleButton} ${
                interaction === "update" ? styles.toggleButtonActive : ""
              }`}
              type="button"
              onClick={() => {
                setInteraction("update");
                ResetFields();
              }}
            >
              Update
            </button>
            <button
              className={`${styles.toggleButton} ${
                interaction === "delete" ? styles.toggleButtonActive : ""
              }`}
              type="button"
              onClick={() => {
                setInteraction("delete");
                ResetFields();
              }}
            >
              Delete
            </button>
          </div>

          {interaction === "insert" && (
            <form onSubmit={onInsert}>
              <h2 className={styles.sectionTitle}>Add a new Jurisdiction</h2>
              <div className={styles.formGrid}>
                <div className={`${styles.field} ${styles.fieldFull}`}>
                  <label htmlFor="name">Jurisdiction Name*</label>
                  <input
                    id="name"
                    className={styles.input}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    type="text"
                    placeholder="e.g. Canada"
                    required
                  />
                </div>
                <div className={`${styles.field}`}>
                  <label htmlFor="type">Select Jurisdiction Type*</label>
                  <select
                    id="type"
                    className={styles.select}
                    value={type}
                    onChange={(event) => {
                      const value = event.target.value;
                      if (
                        jurisdictionType.some((option) => option.id === value)
                      ) {
                        setType(value as JurisdictionType);
                      }
                    }}
                    required
                  >
                    <option value="">Select Type</option>
                    {jurisdictionType.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className={`${styles.field}`}>
                  <label htmlFor="parent">
                    Optional: Select Parent Jurisdiction
                  </label>
                  <select
                    id="parent"
                    className={styles.select}
                    value={parentID}
                    onChange={(event) => setParentID(event.target.value)}
                  >
                    <option value="">Select Parent</option>
                    {jurData.map((option) => (
                      <option
                        key={option.jurisdiction_id}
                        value={option.jurisdiction_id}
                      >
                        {option.name} - {option.jurisdiction_type}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className={styles.buttonWrapper}>
                <button className={styles.primaryButton} type="submit">
                  Submit New Jurisdiction
                </button>
              </div>
            </form>
          )}

          {/* Select jurisdiction. Used for update & delete. */}
          {interaction === "update" && (
            <h2 className={styles.sectionTitle}>
              Select a jurisdiction to update
            </h2>
          )}
          {interaction === "delete" && (
            <h2 className={styles.sectionTitle}>
              Select a jurisdiction to delete
            </h2>
          )}
          {(interaction === "update" || interaction === "delete") && (
            <div className={`${styles.field}`}>
              <label htmlFor="selected">Select Jurisdiction</label>
              <select
                id="selected"
                className={styles.select}
                value={selectedJur}
                onChange={(event) => handleSelectedJur(event.target.value)}
              >
                <option value="">Select Jurisdiction</option>
                {jurData.map((option) => (
                  <option
                    key={option.jurisdiction_id}
                    value={option.jurisdiction_id}
                  >
                    {option.name} - {option.jurisdiction_type}
                  </option>
                ))}
              </select>
            </div>
          )}
          {/* Display selected info */}
          {(interaction === "update" || interaction === "delete") &&
            selectedJur.length > 0 &&
            (selectedInfo ? (
              <div>
                <h2>Jurisdiction Selected</h2>
                <p>Name: {selectedInfo.name}</p>
                <p>Type: {selectedInfo.jurisdiction_type}</p>
                <p>Parent: {selectedInfo.parent_name}</p>
              </div>
            ) : null)}

          {/* Update jurisdiction */}
          {interaction === "update" && selectedJur.length > 0 && (
            <form onSubmit={onUpdate}>
              <h2 className={styles.sectionTitle}>
                Empty fields will remain unchanged
              </h2>
              <div className={styles.formGrid}>
                <div className={`${styles.field} ${styles.fieldFull}`}>
                  <label htmlFor="name">Jurisdiction Name</label>
                  <input
                    id="name"
                    className={styles.input}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    type="text"
                    placeholder="e.g. Canada"
                  />
                </div>
                <div className={`${styles.field}`}>
                  <label htmlFor="type">Select Jurisdiction Type</label>
                  <select
                    id="type"
                    className={styles.select}
                    value={type}
                    onChange={(event) => {
                      const value = event.target.value;
                      if (
                        jurisdictionType.some((option) => option.id === value)
                      ) {
                        setType(value as JurisdictionType);
                      }
                    }}
                  >
                    <option value="">Select Type</option>
                    {jurisdictionType.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className={`${styles.field}`}>
                  <label htmlFor="parent">
                    Optional: Select Parent Jurisdiction
                  </label>
                  <select
                    id="parent"
                    className={styles.select}
                    value={parentID}
                    onChange={(event) => setParentID(event.target.value)}
                  >
                    <option value="">Select Parent</option>
                    {jurData.map((option) => (
                      <option
                        key={option.jurisdiction_id}
                        value={option.jurisdiction_id}
                      >
                        {option.name} - {option.jurisdiction_type}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className={styles.buttonWrapper}>
                <button className={styles.primaryButton} type="submit">
                  Update Jurisdiction
                </button>
              </div>
            </form>
          )}

          {/* Delete jurisdiction */}
          {interaction === "delete" && selectedJur.length > 0 && (
            <form onSubmit={onDelete}>
              <h2 className={styles.sectionTitle}>
                Warning: Connected documents/frameworks will lose this
                relationship!
              </h2>
              <div className={styles.buttonWrapper}>
                <button className={styles.primaryButton} type="submit">
                  Delete Jurisdiction
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
      <ConfirmModal ref={modalReference} />
    </>
  );
}
