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
// Enums from database
type AttributeType =
  | "attribute_type"
  | "size"
  | "revenue"
  | "employee_count"
  | "public"
  | "private";

const attributes: AttributeType[] = [
  "attribute_type",
  "size",
  "revenue",
  "employee_count",
  "public",
  "private",
];
type Operator = "=" | "<" | ">" | "<=" | ">=" | "between";
const operators: Operator[] = ["=", "<", ">", "<=", ">=", "between"];

interface AttributeData {
  attribute_id: string;
  attribute_type: AttributeType | null;
  description: string | null;
  operator: Operator | null;
  value: number | null;
}

type ConfirmModalReference = {
  open: (message: string) => Promise<boolean>;
};

export default function AttributeForm() {
  // Modal Reference
  const modalReference = useRef<ConfirmModalReference>(null);
  // State
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [supabaseError, setSupabaseError] = useState<string | null>(null);
  const [interaction, setInteraction] = useState<InteractionType>("insert");
  const [refreshData, setRefreshData] = useState<number>(0);

  // Organization Attribute data
  const [attributeData, setAttributeData] = useState<AttributeData[]>([]);

  // Insert/Update State
  const [description, setDescription] = useState<string>("");
  const [value, setValue] = useState<number | null>(null);
  const [type, setType] = useState<AttributeType | null>(null);
  const [operator, setOperator] = useState<Operator | null>(null);
  // Selected id for update/delete
  const [selectedAttribute, setSelectedAttribute] =
    useState<AttributeData | null>(null);

  // Resets state when toggled / submitted form
  const ResetFields = () => {
    setDescription("");
    setValue(null);
    setType(null);
    setOperator(null);
    setSelectedAttribute(null);
  };

  // Checks type
  const isAttributeType = (value: unknown): value is AttributeType =>
    value === "size" ||
    value === "revenue" ||
    value === "employee_count" ||
    value === "public" ||
    value === "private";
  const isOperatorType = (value: unknown): value is Operator =>
    value === "=" ||
    value === "<" ||
    value === ">" ||
    value === "<=" ||
    value === ">=" ||
    value === "between";

  // Retrieve Attribute data
  useEffect(() => {
    const controller = new AbortController();
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setSupabaseError(null);

        const supabase = getBrowserSupabase();

        const { data: attData, error: attError } = await supabase
          .from("organization_attribute")
          .select("attribute_id, attribute_type, description, operator, value")
          .order("attribute_type", { ascending: true })
          .abortSignal(controller.signal);
        if (attError) throw attError;

        setAttributeData(
          (attData ?? []).map((row) => {
            const attType = row.attribute_type;
            const opType = row.operator;

            return {
              attribute_id: String(row.attribute_id),
              description: row.description ? String(row.description) : null,
              attribute_type: isAttributeType(attType) ? attType : null,
              operator: isOperatorType(opType) ? opType : null,
              value: row.value ? Number(row.value) : null,
            };
          }),
        );
      } catch (error: any) {
        if (error.name === "AbortError" || error.message?.includes("aborted")) {
          return; // Ignore
        }
        const message = error instanceof Error ? error.message : "";
        setSupabaseError(
          `Failed to load retrieve Organization Attributes data: ${message}`,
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

    // Catch if all fields are empty
    if (
      description === "" &&
      value === null &&
      type === null &&
      operator === null
    ) {
      const _ = await modalReference.current?.open(
        "You left all fields empty. Click confirm/cancel to exit.",
      );
      return;
    }

    const payload = {
      attribute_type: type,
      description: description === "" ? null : description,
      operator: operator,
      value: value,
    };

    // Confirm insert
    const confirmed = await modalReference.current?.open(
      "Are you sure you want to insert this Organization Attribute metadata?",
    );
    if (!confirmed) {
      console.log("Canceled");
      return;
    }

    const { success, error } = await supabaseInsert(
      "organization_attribute",
      payload,
      "/dashboard/update-metadata/org-attribute",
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

    // // Catch
    if (selectedAttribute === null) {
      const errorMessage = "Error in retrieving selected attribute fields.";
      console.error(errorMessage);
      alert(errorMessage);
      return;
    }

    // Catch if all fields are empty
    if (
      description === "" &&
      value === null &&
      type === null &&
      operator === null
    ) {
      const _ = await modalReference.current?.open(
        "You made no changes. Click confirm/cancel to exit.",
      );
      return;
    }

    // Updates all fields... Either to new value or previous value.
    const payload = {
      attribute_type: type !== null ? type : selectedAttribute.attribute_type,
      description:
        description !== "" ? description : selectedAttribute.description,
      operator: operator !== null ? operator : selectedAttribute.operator,
      value: value !== null ? value : selectedAttribute.value,
    };

    // Confirm update
    const confirmed = await modalReference.current?.open(
      "Are you sure you want to update this Organization Attribute metadata?",
    );
    if (!confirmed) {
      console.log("Canceled");
      return;
    }

    const { success, error } = await supabaseUpdate(
      "organization_attribute",
      "attribute_id",
      selectedAttribute.attribute_id,
      payload,
      "/dashboard/update-metadata/org-attribute",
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
    if (selectedAttribute === null) {
      const errorMessage = "Error in retrieving selected attribute fields.";
      console.error(errorMessage);
      alert(errorMessage);
      return;
    }

    // Add delete info to message text
    const confirmed = await modalReference.current?.open(
      "Are you sure you want to delete this Organization Attribute metadata?",
    );
    if (!confirmed) {
      console.log("Canceled");
      return;
    }

    const { success, error } = await supabaseDelete(
      "organization_attribute",
      "attribute_id",
      selectedAttribute.attribute_id,
      "/dashboard/update-metadata/org-attribute",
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

  // Gets info of slected Organization Attribute and stores in state
  const handleSelectedAttribute = (id: string) => {
    const selected = attributeData.find((row) => row.attribute_id === id);

    if (selected === undefined) {
      setSelectedAttribute(null);
      return;
    }

    setSelectedAttribute(selected);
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
              <h2 className={styles.sectionTitle}>
                Add a new Organization Attribute
              </h2>
              <div className={styles.formGrid}>
                <div className={`${styles.field} ${styles.fieldFull}`}>
                  <label htmlFor="desc">Description (optional)</label>
                  <input
                    id="desc"
                    className={styles.input}
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    type="text"
                    placeholder="Optional"
                  />
                </div>
                <div className={`${styles.field}`}>
                  <label htmlFor="type">Select Attribute Type (optional)</label>
                  <select
                    id="type"
                    className={styles.select}
                    value={type ?? ""}
                    onChange={(event) =>
                      setType(
                        event.target.value === ""
                          ? null
                          : (event.target.value as AttributeType),
                      )
                    }
                  >
                    <option value="">Select Type</option>
                    {attributes.map((option: AttributeType) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
                <div className={`${styles.field}`}>
                  <label htmlFor="type">Select Operator Type (optional)</label>
                  <select
                    id="type"
                    className={styles.select}
                    value={operator ?? ""}
                    onChange={(event) =>
                      setOperator(
                        event.target.value === ""
                          ? null
                          : (event.target.value as Operator),
                      )
                    }
                  >
                    <option value="">Select Operator</option>
                    {operators.map((option: Operator) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
                <div className={`${styles.field} ${styles.fieldFull}}`}>
                  <label htmlFor="val">
                    Select Number for relation (optional)
                  </label>
                  <input
                    id="val"
                    className={styles.input}
                    value={value ?? ""}
                    onChange={(event) =>
                      setValue(
                        event.target.value === ""
                          ? null
                          : Number(event.target.value),
                      )
                    }
                    type="number"
                    placeholder="Optional"
                  />
                </div>
              </div>
              <div className={styles.buttonWrapper}>
                <button className={styles.primaryButton} type="submit">
                  Submit New Organization Attribute
                </button>
              </div>
            </form>
          )}

          {/* Select organization attribute. Used for update & delete. */}
          {interaction === "update" && (
            <h2 className={styles.sectionTitle}>
              Select a organization attribute to update
            </h2>
          )}
          {interaction === "delete" && (
            <h2 className={styles.sectionTitle}>
              Select a organization attribute to delete
            </h2>
          )}
          {(interaction === "update" || interaction === "delete") && (
            <div className={`${styles.field}`}>
              <label htmlFor="selected">Select Organization Attribute</label>
              <select
                id="selected"
                className={styles.select}
                value={
                  selectedAttribute === null
                    ? ""
                    : selectedAttribute.attribute_id
                }
                onChange={(event) =>
                  handleSelectedAttribute(event.target.value)
                }
              >
                <option value="">Select Organization Attribute</option>
                {attributeData.map((option) => (
                  <option key={option.attribute_id} value={option.attribute_id}>
                    {option.attribute_type} - {option.description} -{" "}
                    {option.operator} - {option.value}
                  </option>
                ))}
              </select>
            </div>
          )}
          {/* Display selected info */}
          {(interaction === "update" || interaction === "delete") &&
            selectedAttribute !== null && (
              <div>
                <h2>Organization Attribute Selected</h2>
                <p>Attribute Type: {selectedAttribute.attribute_type}</p>
                <p>Description: {selectedAttribute.description}</p>
                <p>Operator: {selectedAttribute.operator}</p>
                <p>Value: {selectedAttribute.value}</p>
              </div>
            )}

          {/* Update organization attribute */}
          {interaction === "update" && selectedAttribute !== null && (
            <form onSubmit={onUpdate}>
              <h2 className={styles.sectionTitle}>
                Empty fields will remain unchanged
              </h2>
              <div className={styles.formGrid}>
                <div className={`${styles.field} ${styles.fieldFull}`}>
                  <label htmlFor="desc">Description (optional)</label>
                  <input
                    id="desc"
                    className={styles.input}
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    type="text"
                    placeholder="Optional"
                  />
                </div>
                <div className={`${styles.field}`}>
                  <label htmlFor="type">Select Attribute Type (optional)</label>
                  <select
                    id="type"
                    className={styles.select}
                    value={type ?? ""}
                    onChange={(event) =>
                      setType(
                        event.target.value === ""
                          ? null
                          : (event.target.value as AttributeType),
                      )
                    }
                  >
                    <option value="">Select Type</option>
                    {attributes.map((option: AttributeType) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
                <div className={`${styles.field}`}>
                  <label htmlFor="type">Select Operator Type (optional)</label>
                  <select
                    id="type"
                    className={styles.select}
                    value={operator ?? ""}
                    onChange={(event) =>
                      setOperator(
                        event.target.value === ""
                          ? null
                          : (event.target.value as Operator),
                      )
                    }
                  >
                    <option value="">Select Operator</option>
                    {operators.map((option: Operator) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
                <div className={`${styles.field} ${styles.fieldFull}}`}>
                  <label htmlFor="val">
                    Select Number for relation (optional)
                  </label>
                  <input
                    id="val"
                    className={styles.input}
                    value={value ?? ""}
                    onChange={(event) =>
                      setValue(
                        event.target.value === ""
                          ? null
                          : Number(event.target.value),
                      )
                    }
                    type="number"
                    placeholder="Optional"
                  />
                </div>
              </div>
              <div className={styles.buttonWrapper}>
                <button className={styles.primaryButton} type="submit">
                  Update Organization Attribute
                </button>
              </div>
            </form>
          )}

          {/* Delete organization attribute */}
          {interaction === "delete" && selectedAttribute !== null && (
            <form onSubmit={onDelete}>
              <h2 className={styles.sectionTitle}>
                Warning: Connected documents/frameworks will lose this
                relationship!
              </h2>
              <div className={styles.buttonWrapper}>
                <button className={styles.primaryButton} type="submit">
                  Delete Organization Attribute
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
