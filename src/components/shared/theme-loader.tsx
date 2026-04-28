
"use client";

import { useEffect, useMemo } from "react";
import { useFirestore, useDoc } from "@/firebase";
import { doc } from "firebase/firestore";

export function ThemeLoader() {
  const db = useFirestore();
  const designRef = useMemo(() => db ? doc(db, "settings", "design") : null, [db]);
  const { data: settings } = useDoc(designRef);

  useEffect(() => {
    if (!settings) return;

    const root = document.documentElement;

    if (settings.primaryColor) {
      root.style.setProperty("--primary", settings.primaryColor);
    }
    if (settings.accentColor) {
      root.style.setProperty("--accent", settings.accentColor);
    }
    if (settings.borderRadius) {
      const radiusMap: Record<string, string> = {
        none: "0px",
        sm: "0.25rem",
        md: "0.75rem",
        lg: "1.5rem"
      };
      root.style.setProperty("--radius", radiusMap[settings.borderRadius] || "1rem");
    }
    
    // Apply body font if specified
    if (settings.bodyFont) {
      root.style.setProperty("--font-body", settings.bodyFont);
    }
  }, [settings]);

  return null;
}
