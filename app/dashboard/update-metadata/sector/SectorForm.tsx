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

interface SectorData {
  sector_id: string;
  name: string;
  description: string | null;
}

type ConfirmModalReference = {
  open: (message: string) => Promise<boolean>;
};

export default function SectorForm() {
  // Modal Reference
  const modalReference = useRef<ConfirmModalReference>(null);
  // State
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [supabaseError, setSupabaseError] = useState<string | null>(null);
  const [interaction, setInteraction] = useState<InteractionType>("insert");
  const [refreshData, setRefreshData] = useState<number>(0);

  // Sector data
  const [sectorData, setSectorData] = useState<SectorData[]>([]);

  // Insert/Update State
  const [name, setName] = useState<string>("");
  const [description, setDescription] = useState<string>("");

  // Selected for update/delete
  const [selectedSector, setSelectedSector] = useState<SectorData | null>(null);

  // Resets state when toggled / submitted form
  const ResetFields = () => {
    setName("");
    setDescription("");
    setSelectedSector(null);
  };

  // Retrieve Sector data
  useEffect(() => {
    const controller = new AbortController();
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setSupabaseError(null);

        const supabase = getBrowserSupabase();

        const { data: secData, error: secError } = await supabase
          .from("sector")
          .select("sector_id, name, description")
          .order("name", { ascending: true })
          .abortSignal(controller.signal);
        if (secError) throw secError;

        setSectorData(
          (secData ?? []).map((row) => {
            return {
              sector_id: String(row.sector_id),
              name: String(row.name),
              description:
                row.description === null ? null : String(row.description),
            };
          }),
        );
      } catch (error: any) {
        if (error.name === "AbortError" || error.message?.includes("aborted")) {
          return; // Ignore
        }
        const message = error instanceof Error ? error.message : "";
        setSupabaseError(`Failed to load retrieve Sector data: ${message}`);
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
      description: description.length > 0 ? description : null,
    };

    // Confirm insert
    const confirmed = await modalReference.current?.open(
      "Are you sure you want to insert this Sector metadata?",
    );
    if (!confirmed) {
      console.log("Canceled");
      return;
    }

    const { success, error } = await supabaseInsert(
      "sector",
      payload,
      "/dashboard/update-metadata/sector",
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

    // Catch
    if (selectedSector === null) {
      const errorMessage = "Error in retrieving selected sector fields.";
      console.error(errorMessage);
      alert(errorMessage);
      return;
    }

    // Updates all fields... Either to new value or previous value.
    const payload = {
      name: name.length > 0 ? name : selectedSector.name,
      description:
        description.length > 0 ? description : selectedSector.description,
    };

    if (name.length === 0 && description.length === 0) {
      const _ = await modalReference.current?.open(
        "You made no changes. Click confirm/cancel to exit.",
      );
      return;
    }
    // Confirm update
    const confirmed = await modalReference.current?.open(
      "Are you sure you want to update this Sector metadata?",
    );
    if (!confirmed) {
      console.log("Canceled");
      return;
    }

    const { success, error } = await supabaseUpdate(
      "sector",
      "sector_id",
      selectedSector.sector_id,
      payload,
      "/dashboard/update-metadata/sector",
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

    // Catch
    if (selectedSector === null) {
      const errorMessage = "Error in retrieving selected sector fields.";
      console.error(errorMessage);
      alert(errorMessage);
      return;
    }

    // Add delete info to message text
    const confirmed = await modalReference.current?.open(
      "Are you sure you want to delete this Sector metadata?",
    );
    if (!confirmed) {
      console.log("Canceled");
      return;
    }

    const { success, error } = await supabaseDelete(
      "sector",
      "sector_id",
      selectedSector.sector_id,
      "/dashboard/update-metadata/sector",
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

  // Gets Selected sector full record and store in state.
  const handleSelectedSector = (id: string) => {
    const selected = sectorData.find((row) => row.sector_id === id);

    if (selected === undefined) {
      setSelectedSector(null);
      return;
    }

    setSelectedSector(selected);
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
              <h2 className={styles.sectionTitle}>Add a new Sector</h2>
              <div className={styles.formGrid}>
                <div className={`${styles.field} ${styles.fieldFull}`}>
                  <label htmlFor="name">Sector Name*</label>
                  <input
                    id="name"
                    className={styles.input}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    type="text"
                    placeholder="e.g. Public Sector"
                    required
                  />
                </div>
                <div className={`${styles.field} ${styles.fieldFull}`}>
                  <label htmlFor="desc">Sector Description</label>
                  <input
                    id="desc"
                    className={styles.input}
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    type="text"
                    placeholder="Optional"
                  />
                </div>
              </div>
              <div className={styles.buttonWrapper}>
                <button className={styles.primaryButton} type="submit">
                  Submit New Sector
                </button>
              </div>
            </form>
          )}

          {/* Select sector. Used for update & delete. */}
          {interaction === "update" && (
            <h2 className={styles.sectionTitle}>Select a sector to update</h2>
          )}
          {interaction === "delete" && (
            <h2 className={styles.sectionTitle}>Select a sector to delete</h2>
          )}
          {(interaction === "update" || interaction === "delete") && (
            <div className={`${styles.field}`}>
              <label htmlFor="selected">Select Sector</label>
              <select
                id="selected"
                className={styles.select}
                value={
                  selectedSector === null ? "" : selectedSector.sector_id
                }
                onChange={(event) => handleSelectedSector(event.target.value)}
              >
                <option value="">Select Sector</option>
                {sectorData.map((option) => (
                  <option key={option.sector_id} value={option.sector_id}>
                    {option.name}
                  </option>
                ))}
              </select>
            </div>
          )}
          {/* Display selected info */}
          {(interaction === "update" || interaction === "delete") &&
            selectedSector !== null && (
              <div>
                <h2>Sector Selected</h2>
                <p>Name: {selectedSector.name}</p>
                <p>Description: {selectedSector.description}</p>
              </div>
            )}

          {/* Update sector */}
          {interaction === "update" && selectedSector !== null && (
            <form onSubmit={onUpdate}>
              <h2 className={styles.sectionTitle}>
                Empty fields will remain unchanged
              </h2>
              <div className={styles.formGrid}>
                <div className={`${styles.field} ${styles.fieldFull}`}>
                  <label htmlFor="name">Sector Name</label>
                  <input
                    id="name"
                    className={styles.input}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    type="text"
                    placeholder="e.g. Public Sector"
                  />
                </div>
                <div className={`${styles.field} ${styles.fieldFull}`}>
                  <label htmlFor="desc">Sector Description</label>
                  <input
                    id="desc"
                    className={styles.input}
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    type="text"
                    placeholder="Optional"
                  />
                </div>
              </div>
              <div className={styles.buttonWrapper}>
                <button className={styles.primaryButton} type="submit">
                  Update Sector
                </button>
              </div>
            </form>
          )}

          {/* Delete sector */}
          {interaction === "delete" && selectedSector !== null && (
            <form onSubmit={onDelete}>
              <h2 className={styles.sectionTitle}>
                Warning: Connected documents/frameworks will lose this
                relationship!
              </h2>
              <div className={styles.buttonWrapper}>
                <button className={styles.primaryButton} type="submit">
                  Delete Sector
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
