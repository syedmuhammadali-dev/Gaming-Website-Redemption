"use client";

import { useId, useRef } from "react";

type Props = { label: string; title: string; message: string; confirmLabel?: string; className?: string };

/**
 * Submit button that asks for confirmation in an accessible <dialog> before the
 * surrounding form is submitted. Used for every destructive admin action.
 */
export function ConfirmButton({ label, title, message, confirmLabel = "Delete", className = "button button-quiet" }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  return (
    <>
      <button type="button" className={className} onClick={() => dialog.current?.showModal()}>{label}</button>
      <dialog ref={dialog} className="confirm-dialog" aria-labelledby={titleId}>
        <h2 id={titleId}>{title}</h2>
        <p>{message}</p>
        <div className="confirm-actions">
          <button type="button" className="button button-quiet" onClick={() => dialog.current?.close()}>Cancel</button>
          <button type="submit" className="button button-danger">{confirmLabel}</button>
        </div>
      </dialog>
    </>
  );
}
