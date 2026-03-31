"use client";

import { useState, useEffect, forwardRef, useImperativeHandle } from "react";
import styles from "./modal.module.css";

const ConfirmModal = forwardRef((props, ref) => {
  const [open, setOpen] = useState<boolean>(false);
  const [message, setMessage] = useState<string>("");
  const [resolver, setResolver] = useState<any>(null);

  useImperativeHandle(ref, () => ({
    open: (message: string) => {
      return new Promise((resolve) => {
        setMessage(message);
        setResolver(() => resolve);
        setOpen(true);
      });
    },
  }));

  const handleConfirm = () => {
    resolver?.(true); // Resolves promise to True
    close();
  };

  const handleCancel = () => {
    resolver?.(false); // Resolves promise to False
    close();
  };

  const close = () => {
    setOpen(false);
    setResolver(null);
    setMessage("");
  };

  useEffect(() => {
    // Clean up if promise is not resolved. Used for if user navigates when modal open.
    return () => {
      resolver?.(false);
    };
  }, [resolver]);

  if (!open) return null;

  return (
    <div className={styles.overlay} onClick={handleCancel}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <p>{message}</p>

        <div className={styles.actions}>
          <button onClick={handleCancel} className={styles.cancel}>
            Cancel
          </button>
          <button onClick={handleConfirm} className={styles.confirm}>
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
});

export default ConfirmModal;
