"use client";
import { useState } from "react";
import styles from "./../table.module.css";


export  function ExpandableCell({ text }: { text: string }) {
  const [expanded, setExpanded] = useState(false);
  
  const limit = 80;
  const isLong = text.length > limit;

  return (
    <div className={styles.cellDesc}>
      {expanded ? text : `${text.slice(0, limit)}${isLong ? "..." : ""}`}
      {isLong && (
        <button
          className={styles.tablePill}
          onClick={(e) => {
            e.stopPropagation();
            setExpanded(!expanded);
          }}
          type="button"
        >
          {expanded ? "Show less" : "Show more"}
        </button>
      )}
    </div>
  );
}