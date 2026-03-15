"use client";

import styles from "./filterpanel.module.css";

type Filter = {
  value: string;
  label: string;
};

type Props = { onAction?: (updateTables: any) => any };

// Parameter Prop is callback function to parent on state change of selected filters.
export default function FilterPanel({ onAction }: Props) {
  // Call super base to populate the following filters.
  const jurFilters: Filter[] = [{ value: "US", label: "United States" }];
  const indSecFilters: Filter[] = [];
  const topicFilters: Filter[] = [];
  const typeFilters: Filter[] = [];
  const enforcementFilter: Filter[] = [];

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
          <button className={styles.clearAllBtn} type="button">
            Clear all
          </button>
        </div>

        <div className={styles.filtersGrid}>
          <div className={styles.group}>
            <label>Jurisdiction</label>
            {/* Add state and on change logic  */}
            <select className={styles.select}>
              <option value="*">All Jurisdictions</option>
              {jurFilters.map((option) => {
                return (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                );
              })}
            </select>
          </div>

          <div className={styles.group}>
            <label>Industry / Sector</label>
            {/* Add state and on change logic  */}
            <select className={styles.select}>
              <option value="*">All Industries/Sectors</option>
              {indSecFilters.map((option) => {
                return (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                );
              })}
            </select>
          </div>

          <div className={styles.group}>
            <label>Topic Domain</label>
            {/* Add state and on change logic  */}
            <select className={styles.select}>
              <option value="*">All Topic Domains</option>
              {topicFilters.map((option) => {
                return (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                );
              })}
            </select>
          </div>

          <div className={styles.group}>
            <label>Regulation Type</label>
            {/* Add state and on change logic  */}
            <select className={styles.select}>
              <option value="*">All Regulation Types</option>
              {typeFilters.map((option) => {
                return (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                );
              })}
            </select>
          </div>

          <div className={styles.group}>
            <label>Enforcement</label>
            {/* Add state and on change logic  */}
            <select className={styles.select}>
              <option value="*">All Enforcement Types</option>
              {enforcementFilter.map((option) => {
                return (
                  <option key={option.value} value={option.value}>
                    {option.label}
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
