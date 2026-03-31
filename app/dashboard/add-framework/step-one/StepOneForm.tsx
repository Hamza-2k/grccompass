"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getBrowserSupabase } from "@/lib/supabase/client";
import {
  useDraftStore,
  type AuthorityMode,
  type SubmissionMode,
} from "../zustandDataStore/useAddFrameworkDraftStore";
import styles from "../add-framework.module.css";

interface Dropdown {
  id: string;
  label: string;
}

// These are the enums pulled from supabase. Stored here as constants to avoid having to fetch
// them on every page load, since they are not expected to change often or ever.
const frameworkType = [
  "regulation",
  "standard",
  "guideline",
  "best_practice",
  "certification",
  "framework",
  "act/law",
  "directive",
];
const regulatoryStatus = [
  "pending",
  "active",
  "sunset",
  "repealed",
  "proposed",
  "voluntary",
];
const accessModel = ["free", "paid", "mixed"];
const dependencyType = ["requires", "references", "supersedes", "implements"];

function formatLabel(value: string) {
  // Formatting of enums/constArrays above for UI display
  return value.replaceAll("_", " ").replaceAll("/", " / ");
}

export default function StepOneForm() {
  const router = useRouter();

  // Zustand store for managing the draft state of the form.
  const stepOne = useDraftStore((state) => state.stepOne);
  const updateStepOne = useDraftStore((state) => state.setStepOne);
  const hasHydrated = useDraftStore((state) => state.hasHydrated);

  // Existing Frameworks, depedency frameworks, existing authority dropdown menu state.
  const [exFrameworks, setExFrameworks] = useState<Dropdown[]>([]);
  const [depenFrameworks, setDepenFrameworks] = useState<Dropdown[]>([]);
  const [exAuthority, setExAuthority] = useState<Dropdown[]>([]);

  // UI state render when: loading/error
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // Fetches data for dropdowns from the database on component mount
  useEffect(() => {
    const controller = new AbortController();
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setFetchError(null);

        const supabase = getBrowserSupabase();
        const [frameworkResponse, authorityResponse] = await Promise.all([
          supabase
            .from("framework")
            .select("framework_id, name")
            .order("name", { ascending: true })
            .abortSignal(controller.signal),
          supabase
            .from("regulatory_authority")
            .select("authority_id, name")
            .order("name", { ascending: true })
            .abortSignal(controller.signal),
        ]);

        const error = frameworkResponse.error ?? authorityResponse.error;

        if (error) {
          throw error;
        }

        setExFrameworks(
          (frameworkResponse.data ?? []).map((row) => ({
            id: String(row.framework_id),
            label: row.name,
          })),
        );

        setDepenFrameworks(
          (frameworkResponse.data ?? []).map((row) => ({
            id: String(row.framework_id),
            label: row.name,
          })),
        );

        setExAuthority(
          (authorityResponse.data ?? []).map((row) => ({
            id: String(row.authority_id),
            label: row.name,
          })),
        );
      } catch (error: any) {
        if (error.name === "AbortError" || error.message?.includes("aborted")) {
          return; // Ignore
        }
        const message = error instanceof Error ? error.message : "";
        setFetchError(`Unable to load framework lookup data: ${message}`);
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    fetchData();
    return () => controller.abort();
  }, []);

  // Updates state depedent on mode toggle
  const onModeChange = (mode: SubmissionMode) => {
    updateStepOne({ submissionMode: mode });
  };
  const onAuthorityModeChange = (mode: AuthorityMode) => {
    updateStepOne({ authorityMode: mode });
  };
  const onDependencyChange = (mode: boolean) => {
    updateStepOne({ frameWorkDependency: mode });
  };

  // Submit form and navigate to next step. Data is already saved in Zustand store and persisted to localStorage.
  const onSubmit = (event: React.SubmitEvent) => {
    event.preventDefault();
    router.push("/dashboard/add-framework/step-two");
  };

  // Initial UI Render while hydrating/loading saved state.
  if (!hasHydrated) {
    return (
      <div className={styles.formCard}>
        <p className={styles.statusText}>Loading document draft...</p>
      </div>
    );
  }

  return (
    <form className={styles.formCard} onSubmit={onSubmit}>
      {/* Toggle whether select new framework or existing framework*/}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Submission Type</h2>
        <p className={styles.sectionSubtitle}>
          Choose whether this is a new framework/version not in the database, or
          a new version of an existing framework in the database.
        </p>

        <div className={styles.toggle}>
          <button
            className={`${styles.toggleButton} ${
              stepOne.submissionMode === "new" ? styles.toggleButtonActive : ""
            }`}
            type="button"
            onClick={() => onModeChange("new")}
          >
            Add New Framework
          </button>

          <button
            className={`${styles.toggleButton} ${
              stepOne.submissionMode === "existing"
                ? styles.toggleButtonActive
                : ""
            }`}
            type="button"
            onClick={() => onModeChange("existing")}
          >
            New Version of Existing Framework
          </button>
        </div>
      </section>

      {/* Placeholder/Error Message while retrieving data */}
      {isLoading ? (
        <p className={styles.statusText}>Loading framework options...</p>
      ) : null}
      {fetchError ? <p className={styles.statusText}>{fetchError}</p> : null}

      {/* Display Drop down of existing frameworks. Else New framework submission. */}
      {stepOne.submissionMode === "existing" ? (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Existing Framework</h2>
          <div className={styles.formGrid}>
            <div className={`${styles.field} ${styles.fieldFull}`}>
              <label htmlFor="existingFramework">Framework*</label>
              <select
                id="existingFramework"
                className={styles.select}
                value={stepOne.existingFrameworkId}
                onChange={(event) => {
                  const selected =
                    event.target.options[event.target.selectedIndex];
                  updateStepOne({
                    existingFrameworkId: event.target.value,
                    existingFrameworkName: selected.dataset.name,
                  });
                }}
                required
              >
                <option value="">Select existing framework</option>
                {exFrameworks.map((option) => (
                  <option
                    key={option.id}
                    value={option.id}
                    data-name={option.label}
                  >
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>
      ) : (
        // New framework form
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>New Framework details</h2>

          <div className={styles.formGrid}>
            <div className={`${styles.field} ${styles.fieldFull}`}>
              <label htmlFor="newFrameworkName">Framework name*</label>
              <input
                id="newFrameworkName"
                className={styles.input}
                value={stepOne.newFrameworkName}
                onChange={(event) =>
                  updateStepOne({ newFrameworkName: event.target.value })
                }
                type="text"
                placeholder="e.g. NIST CSF"
                required
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="newFrameworkType">Framework type*</label>
              <select
                id="newFrameworkType"
                className={styles.select}
                value={stepOne.newFrameworkType}
                onChange={(event) =>
                  updateStepOne({ newFrameworkType: event.target.value })
                }
                required
              >
                <option value="">Select framework type</option>
                {frameworkType.map((option) => (
                  <option key={option} value={option}>
                    {formatLabel(option)}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.field}>
              <label htmlFor="newFrameworkAccess">Access model*</label>
              <select
                id="newFrameworkAccess"
                className={styles.select}
                value={stepOne.newFrameworkAccess}
                onChange={(event) =>
                  updateStepOne({ newFrameworkAccess: event.target.value })
                }
                required
              >
                <option value="">Select access model</option>
                {accessModel.map((option) => (
                  <option key={option} value={option}>
                    {formatLabel(option)}
                  </option>
                ))}
              </select>
            </div>

            <div className={`${styles.field} ${styles.fieldFull}`}>
              <label htmlFor="newFrameworkShortDescription">
                Short Description
              </label>
              <textarea
                id="newFrameworkShortDescription"
                className={styles.textarea}
                value={stepOne.newFrameworkShortDescription}
                onChange={(event) =>
                  updateStepOne({
                    newFrameworkShortDescription: event.target.value,
                  })
                }
                placeholder="Optional Short Framework Description"
              />
            </div>

            <div className={`${styles.field} ${styles.fieldFull}`}>
              <label htmlFor="newFrameworkDescription">Description</label>
              <textarea
                id="newFrameworkDescription"
                className={styles.textarea}
                value={stepOne.newFrameworkDescription}
                onChange={(event) =>
                  updateStepOne({ newFrameworkDescription: event.target.value })
                }
                placeholder="Optional Framework Description"
              />
            </div>
            <div className={`${styles.field} ${styles.fieldFull}`}>
              <label htmlFor="newFrameworkKeyRequirements">
                Key Requirements
              </label>
              <textarea
                id="newFrameworkKeyRequirements"
                className={styles.textarea}
                value={stepOne.newFrameworkKeyRequirements}
                onChange={(event) =>
                  updateStepOne({
                    newFrameworkKeyRequirements: event.target.value,
                  })
                }
                placeholder={`Seperate key requirements with line breaks. e.g.
Requirement 1
Requirement 2`}
              />
            </div>
          </div>

          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>
              Regulatory authority (optional)
            </h3>
            <div className={styles.toggle}>
              <button
                className={`${styles.toggleButton} ${
                  stepOne.authorityMode === "none"
                    ? styles.toggleButtonActive
                    : ""
                }`}
                type="button"
                onClick={() => onAuthorityModeChange("none")}
              >
                Skip
              </button>
              <button
                className={`${styles.toggleButton} ${
                  stepOne.authorityMode === "existing"
                    ? styles.toggleButtonActive
                    : ""
                }`}
                type="button"
                onClick={() => onAuthorityModeChange("existing")}
              >
                Select Existing
              </button>
              <button
                className={`${styles.toggleButton} ${
                  stepOne.authorityMode === "new"
                    ? styles.toggleButtonActive
                    : ""
                }`}
                type="button"
                onClick={() => onAuthorityModeChange("new")}
              >
                Create New
              </button>
            </div>

            {stepOne.authorityMode === "existing" ? (
              <div className={styles.formGrid}>
                <div className={`${styles.field} ${styles.fieldFull}`}>
                  <label htmlFor="existingAuthority">Authority*</label>
                  <select
                    id="existingAuthority"
                    className={styles.select}
                    value={stepOne.existingAuthorityId}
                    onChange={(event) => {
                      const selected =
                        event.target.options[event.target.selectedIndex];
                      updateStepOne({
                        existingAuthorityId: event.target.value,
                        existingAuthorityName: selected.dataset.name,
                      });
                    }}
                    required
                  >
                    <option value="">Select authority</option>
                    {exAuthority.map((option) => (
                      <option
                        key={option.id}
                        value={option.id}
                        data-name={option.label}
                      >
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ) : null}

            {stepOne.authorityMode === "new" ? (
              <div className={styles.formGrid}>
                <div className={`${styles.field} ${styles.fieldFull}`}>
                  <label htmlFor="authorityName">Authority name*</label>
                  <input
                    id="authorityName"
                    className={styles.input}
                    value={stepOne.newAuthorityName}
                    onChange={(event) =>
                      updateStepOne({ newAuthorityName: event.target.value })
                    }
                    type="text"
                    placeholder="e.g. NIST"
                    required
                  />
                </div>

                <div className={styles.field}>
                  <label htmlFor="authorityWebsite">Website URL</label>
                  <input
                    id="authorityWebsite"
                    className={styles.input}
                    value={stepOne.newAuthorityWebsite}
                    onChange={(event) =>
                      updateStepOne({ newAuthorityWebsite: event.target.value })
                    }
                    type="url"
                    placeholder="Optional"
                  />
                </div>

                <div className={styles.field}>
                  <label htmlFor="authorityEmail">Contact email</label>
                  <input
                    id="authorityEmail"
                    className={styles.input}
                    value={stepOne.newAuthorityContactEmail}
                    onChange={(event) =>
                      updateStepOne({
                        newAuthorityContactEmail: event.target.value,
                      })
                    }
                    type="email"
                    placeholder="Optional"
                  />
                </div>

                <div className={styles.field}>
                  <label htmlFor="authorityPhone">Contact phone</label>
                  <input
                    id="authorityPhone"
                    className={styles.input}
                    value={stepOne.newAuthorityContactPhone}
                    onChange={(event) =>
                      updateStepOne({
                        newAuthorityContactPhone: event.target.value,
                      })
                    }
                    type="text"
                    placeholder="Optional"
                  />
                </div>

                <div className={`${styles.field} ${styles.fieldFull}`}>
                  <label htmlFor="authorityAddress">Address</label>
                  <textarea
                    id="authorityAddress"
                    className={styles.textarea}
                    value={stepOne.newAuthorityAddress}
                    onChange={(event) =>
                      updateStepOne({ newAuthorityAddress: event.target.value })
                    }
                    placeholder="Optional"
                  />
                </div>
              </div>
            ) : null}
          </div>

          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>
              Does it depend on or relate to any existing frameworks in the
              database?
            </h3>
            <div className={styles.toggle}>
              <button
                className={`${styles.toggleButton} ${
                  !stepOne.frameWorkDependency ? styles.toggleButtonActive : ""
                }`}
                type="button"
                onClick={() => onDependencyChange(false)}
              >
                Skip
              </button>
              <button
                className={`${styles.toggleButton} ${
                  stepOne.frameWorkDependency ? styles.toggleButtonActive : ""
                }`}
                type="button"
                onClick={() => onDependencyChange(true)}
              >
                Select Existing
              </button>
            </div>

            {stepOne.frameWorkDependency ? (
              <div className={styles.formGrid}>
                <div className={`${styles.field}`}>
                  <label htmlFor="dependencyFramework">
                    Framework Dependency*
                  </label>
                  <select
                    id="dependencyFramework"
                    className={styles.select}
                    value={stepOne.frameWorkDependencyId}
                    onChange={(event) => {
                      const selected =
                        event.target.options[event.target.selectedIndex];
                      updateStepOne({
                        frameWorkDependencyId: event.target.value,
                        frameWorkDependencyName: selected.dataset.name,
                      });
                    }}
                    required
                  >
                    <option value="">Select Dependency</option>
                    {depenFrameworks.map((option) => (
                      <option
                        key={option.id}
                        value={option.id}
                        data-name={option.label}
                      >
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className={`${styles.field}`}>
                  <label htmlFor="dependencyType">Dependency Type*</label>
                  <select
                    id="dependencyType"
                    className={styles.select}
                    value={stepOne.frameWorkDependencyType}
                    onChange={(event) =>
                      updateStepOne({
                        frameWorkDependencyType: event.target.value,
                      })
                    }
                    required
                  >
                    <option value="">Select Type</option>
                    {dependencyType.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>

                <div className={`${styles.field} ${styles.fieldFull}`}>
                  <label htmlFor="dependencyDescription">Description</label>
                  <textarea
                    id="dependencyDescription"
                    className={styles.textarea}
                    value={stepOne.frameWorkDependencyDescription}
                    onChange={(event) =>
                      updateStepOne({
                        frameWorkDependencyDescription: event.target.value,
                      })
                    }
                    placeholder="Optional Description"
                  />
                </div>
              </div>
            ) : null}
          </div>
        </section>
      )}

      {/* Framework version input form */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Framework Version</h2>
        <div className={styles.formGrid}>
          <div className={styles.field}>
            <label htmlFor="versionLabel">Version label*</label>
            <input
              id="versionLabel"
              className={styles.input}
              value={stepOne.versionLabel}
              onChange={(event) =>
                updateStepOne({ versionLabel: event.target.value })
              }
              type="text"
              placeholder="e.g. V2"
              required
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="regulatoryStatus">Regulatory status*</label>
            <select
              id="regulatoryStatus"
              className={styles.select}
              value={stepOne.regulatoryStatus}
              onChange={(event) =>
                updateStepOne({ regulatoryStatus: event.target.value })
              }
              required
            >
              <option value="">Select status</option>
              {regulatoryStatus.map((option) => (
                <option key={option} value={option}>
                  {formatLabel(option)}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.field}>
            <label htmlFor="effectiveDate">Effective date*</label>
            <input
              id="effectiveDate"
              className={styles.input}
              value={stepOne.effectiveDate}
              onChange={(event) =>
                updateStepOne({ effectiveDate: event.target.value })
              }
              type="date"
              required
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="isCurrent" className={styles.inlineLabel}>
              <input
                id="isCurrent"
                className={styles.checkbox}
                checked={stepOne.isCurrent}
                onChange={(event) =>
                  updateStepOne({ isCurrent: event.target.checked })
                }
                type="checkbox"
              />
              Is this version latest as of date of submission?
            </label>
          </div>
        </div>
      </section>

      {/* Submit (note: state is auto saved on change,
      this just provides feedack on required fields to user) */}
      <div className={styles.buttonWrapper}>
        <button className={styles.primaryButton} type="submit">
          Save and Continue
        </button>
      </div>
    </form>
  );
}
