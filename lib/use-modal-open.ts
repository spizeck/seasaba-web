"use client";

import { useEffect } from "react";

let openModalCount = 0;

function syncModalOpenAttribute() {
  document.documentElement.toggleAttribute("data-modal-open", openModalCount > 0);
}

/**
 * Marks the document while a modal dialog is open. The global stylesheet
 * uses this to suppress floating closed-state widgets that would otherwise
 * intercept dialog controls; already-open vendor panels are not affected.
 */
export function useModalOpenAttribute(active = true) {
  useEffect(() => {
    if (!active) return;
    openModalCount += 1;
    syncModalOpenAttribute();
    return () => {
      openModalCount = Math.max(0, openModalCount - 1);
      syncModalOpenAttribute();
    };
  }, [active]);
}
