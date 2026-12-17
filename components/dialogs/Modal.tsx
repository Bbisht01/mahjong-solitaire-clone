"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { Icon } from "../Icon";

interface Props {
  title: string;
  /** Leave out for a dialog that needs an answer */ onClose?: () => void;
  showTitle?: boolean;
  children: ReactNode;
}

/** Open for as long as it is on the page. */
export function Modal({ title, onClose, showTitle = true, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    if (!el.open) el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        onClose?.();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose?.();
      }}
    >
      {showTitle && <h2>{title}</h2>}
      {onClose && (
        <button type="button" className="x" aria-label="Close" onClick={onClose}>
          <Icon name="close" />
        </button>
      )}
      {children}
    </dialog>
  );
}
