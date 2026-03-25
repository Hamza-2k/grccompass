"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getBrowserSupabase } from "@/lib/supabase/client";
import {
  useDraftStore,
  type StepThreeKey,
} from "../zustandDataStore/useAddFrameworkDraftStore";
import styles from "../add-framework.module.css";

interface Relation {
  id: string;
  label: string;
}

export default function StepThreeForm() {
  const router = useRouter();

  // Zustand store for managing the draft state of the form.
  const stepThree = useDraftStore((state) => state.stepThree);
  const updateStepThree = useDraftStore((state) => state.setStepThree);
  const hasHydrated = useDraftStore((state) => state.hasHydrated);

  // States that holds each relation table data pulled from database.
  const [jurisdictions, setJurisdictions] = useState<Relation[]>([]);
  const [industries, setIndustries] = useState<Relation[]>([]);
  const [sectors, setSectors] = useState<Relation[]>([]);
  const [attributes, setAttributes] = useState<Relation[]>([]);
  const [domains, setDomains] = useState<Relation[]>([]);

  // UI state render when: loading/error
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const fetchData = async () => {
      // All or nothing
      try {
        setIsLoading(true);
        setFetchError(null);

        const supabase = getBrowserSupabase();

        const { data: jurData, error: jurError } = await supabase
          .from("jurisdiction")
          .select("jurisdiction_id, name, jurisdiction_type")
          .order("name", { ascending: true })
          .abortSignal(controller.signal);
        if (jurError) throw jurError;

        const { data: indData, error: indError } = await supabase
          .from("industry")
          .select("industry_id, name")
          .order("name", { ascending: true })
          .abortSignal(controller.signal);
        if (indError) throw indError;

        const { data: secData, error: secError } = await supabase
          .from("sector")
          .select("sector_id, name")
          .order("name", { ascending: true })
          .abortSignal(controller.signal);
        if (secError) throw secError;

        const { data: domainsData, error: domainsError } = await supabase
          .from("compliance_domain")
          .select("domain_id, name")
          .order("name", { ascending: true })
          .abortSignal(controller.signal);
        if (domainsError) throw domainsError;

        const { data: attributesData, error: attributesError } = await supabase
          .from("organization_attribute")
          .select("attribute_id, attribute_type, description, operator, value")
          .order("attribute_type", { ascending: true })
          .abortSignal(controller.signal);
        if (attributesError) throw attributesError;

        setJurisdictions(
          (jurData ?? []).map((row) => ({
            id: String(row.jurisdiction_id),
            label: `${row.name} ${row.jurisdiction_type ? ` - ${row.jurisdiction_type}` : ""}`,
          })),
        );

        setIndustries(
          (indData ?? []).map((row) => ({
            id: String(row.industry_id),
            label: row.name,
          })),
        );

        setSectors(
          (secData ?? []).map((row) => ({
            id: String(row.sector_id),
            label: row.name,
          })),
        );

        setDomains(
          (domainsData ?? []).map((row) => ({
            id: String(row.domain_id),
            label: row.name,
          })),
        );

        setAttributes(
          (attributesData ?? []).map((row) => ({
            id: String(row.attribute_id),
            label: [
              row.attribute_type,
              row.operator,
              row.value,
              row.description,
            ]
              .filter(
                (value) =>
                  value !== null &&
                  value !== undefined &&
                  String(value).trim() !== "",
              )
              .map((value) => String(value))
              .join(", "),
          })),
        );
      } catch (error: any) {
        if (error.name === "AbortError" || error.message?.includes("aborted")) {
          return; // Ignore
        }
        const message = error instanceof Error ? error.message : "";
        setFetchError(`Failed to load relation options: ${message}`);
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    fetchData();
    return () => controller.abort();
  }, []);

  // Updates store array for given table name (tableKey) & id (newId).
  // Removes id if array already contains id, else adds adds id to array.
  const onCheckMark = (tableKey: StepThreeKey, newId: string) => {
    console.log(`${tableKey} ${newId}`);
    updateStepThree(tableKey, newId);
  };

  // Submit form and navigate to next step. Data is already saved in Zustand store and persisted to localStorage.
  const onSubmit = (event: React.SubmitEvent) => {
    event.preventDefault();
    router.push("/dashboard/add-framework/step-four");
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
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Optional Relations</h2>
        <p className={styles.sectionSubtitle}>
          Select, if any, all that are applicable to this GRC Document.
        </p>
      </section>

      {/* Placeholder/Error Message while retrieving data */}
      {isLoading ? (
        <p className={styles.statusText}>Loading tables...</p>
      ) : null}
      {fetchError ? <p className={styles.statusText}>{fetchError}</p> : null}

      {/* Selector Cards */}
      {!isLoading && (
        <>
          {/* Jurisdiction */}
          <section className={styles.section}>
            <div className={styles.selectorCard}>
              <div className={styles.selectorHeader}>
                <h3 className={styles.sectionTitle}>Jurisdictions</h3>
                <p className={styles.statusText}>
                  {stepThree.jurisdiction.length === 0
                    ? "None selected"
                    : `${stepThree.jurisdiction.length} selected`}
                </p>
              </div>

              <div className={styles.selectorContainer}>
                {jurisdictions.map((row) => (
                  <label key={row.id} className={styles.selectorOption}>
                    <input
                      type="checkbox"
                      className={styles.checkbox}
                      checked={stepThree.jurisdiction.includes(row.id)}
                      onChange={() => onCheckMark("jurisdiction", row.id)}
                    />
                    <span>{row.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </section>

          {/* Industry */}
          <section className={styles.section}>
            <div className={styles.selectorCard}>
              <div className={styles.selectorHeader}>
                <h3 className={styles.sectionTitle}>Industries</h3>
                <p className={styles.statusText}>
                  {stepThree.industry.length === 0
                    ? "None selected"
                    : `${stepThree.industry.length} selected`}
                </p>
              </div>

              <div className={styles.selectorContainer}>
                {industries.map((row) => (
                  <label key={row.id} className={styles.selectorOption}>
                    <input
                      type="checkbox"
                      className={styles.checkbox}
                      checked={stepThree.industry.includes(row.id)}
                      onChange={() => onCheckMark("industry", row.id)}
                    />
                    <span>{row.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </section>

          {/* Sector */}
          <section className={styles.section}>
            <div className={styles.selectorCard}>
              <div className={styles.selectorHeader}>
                <h3 className={styles.sectionTitle}>Sectors</h3>
                <p className={styles.statusText}>
                  {stepThree.sector.length === 0
                    ? "None selected"
                    : `${stepThree.sector.length} selected`}
                </p>
              </div>

              <div className={styles.selectorContainer}>
                {sectors.map((row) => (
                  <label key={row.id} className={styles.selectorOption}>
                    <input
                      type="checkbox"
                      className={styles.checkbox}
                      checked={stepThree.sector.includes(row.id)}
                      onChange={() => onCheckMark("sector", row.id)}
                    />
                    <span>{row.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </section>

          {/* Organization Attributes */}
          <section className={styles.section}>
            <div className={styles.selectorCard}>
              <div className={styles.selectorHeader}>
                <h3 className={styles.sectionTitle}>Organization Attribute</h3>
                <p className={styles.statusText}>
                  {stepThree.attributes.length === 0
                    ? "None selected"
                    : `${stepThree.attributes.length} selected`}
                </p>
              </div>

              <div className={styles.selectorContainer}>
                {attributes.map((row) => (
                  <label key={row.id} className={styles.selectorOption}>
                    <input
                      type="checkbox"
                      className={styles.checkbox}
                      checked={stepThree.attributes.includes(row.id)}
                      onChange={() => onCheckMark("attributes", row.id)}
                    />
                    <span>{row.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </section>

          {/* Compliance Domains */}
          <section className={styles.section}>
            <div className={styles.selectorCard}>
              <div className={styles.selectorHeader}>
                <h3 className={styles.sectionTitle}>Compliance Domains</h3>
                <p className={styles.statusText}>
                  {stepThree.compliance.length === 0
                    ? "None selected"
                    : `${stepThree.compliance.length} selected`}
                </p>
              </div>

              <div className={styles.selectorContainer}>
                {domains.map((row) => (
                  <label key={row.id} className={styles.selectorOption}>
                    <input
                      type="checkbox"
                      className={styles.checkbox}
                      checked={stepThree.compliance.includes(row.id)}
                      onChange={() => onCheckMark("compliance", row.id)}
                    />
                    <span>{row.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </section>
        </>
      )}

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
