"use client";

import { useCallback, useEffect, useRef } from "react";

/** Clears an uncontrolled form when it is submitted or left. */
export function useClearFormOnLeave() {
  const formRef = useRef<HTMLFormElement>(null);
  const clearForm = useCallback(() => {
    const form = formRef.current;
    if (!form) return;
    form.reset();
    for (const field of form.querySelectorAll("input, textarea")) {
      if (field instanceof HTMLInputElement && field.type === "file") {
        field.value = "";
      } else if (
        field instanceof HTMLInputElement ||
        field instanceof HTMLTextAreaElement
      ) {
        field.value = "";
      }
    }
  }, []);

  useEffect(() => {
    const clearRestoredPage = (event: PageTransitionEvent) => {
      if (event.persisted) clearForm();
    };
    window.addEventListener("pagehide", clearForm);
    window.addEventListener("pageshow", clearRestoredPage);
    return () => {
      window.removeEventListener("pagehide", clearForm);
      window.removeEventListener("pageshow", clearRestoredPage);
      clearForm();
    };
  }, [clearForm]);

  return { formRef, clearForm };
}
