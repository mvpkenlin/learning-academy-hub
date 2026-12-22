"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

interface BrandingContextValue {
  logoDataUrl: string | null;
  setLogoDataUrl: (value: string | null) => void;
}

const BrandingContext = createContext<BrandingContextValue | null>(null);

export function BrandingProvider({
  initialLogoDataUrl,
  children,
}: {
  initialLogoDataUrl: string | null;
  children: React.ReactNode;
}) {
  const [logoDataUrl, setLogoState] = useState<string | null>(initialLogoDataUrl);
  const [syncedInitial, setSyncedInitial] = useState<string | null>(initialLogoDataUrl);

  if (initialLogoDataUrl !== syncedInitial) {
    setSyncedInitial(initialLogoDataUrl);
    setLogoState(initialLogoDataUrl);
  }

  const setLogoDataUrl = useCallback((value: string | null) => {
    setLogoState(value);
  }, []);

  const value = useMemo(
    () => ({ logoDataUrl, setLogoDataUrl }),
    [logoDataUrl, setLogoDataUrl],
  );

  return <BrandingContext.Provider value={value}>{children}</BrandingContext.Provider>;
}

export function useBranding() {
  const ctx = useContext(BrandingContext);
  if (!ctx) throw new Error("useBranding must be used within BrandingProvider");
  return ctx;
}
