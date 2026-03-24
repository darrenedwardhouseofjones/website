"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";

interface SiteSettings {
  siteName: string;
  siteTagline: string | null;
  siteLogo: string | null;
  siteFavicon: string | null;
  siteDescription: string | null;
  footerText: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  contactAddress: string | null;
  socialFacebook: string | null;
  socialTwitter: string | null;
  socialLinkedIn: string | null;
  socialInstagram: string | null;
  primaryColor: string;
  accentColor: string;
}

interface SiteSettingsContextType {
  settings: SiteSettings | null;
}

const defaultSettings: SiteSettings = {
  siteName: "New World Alliances Foundation",
  siteTagline: "Guardians of Humanity's Agency in an Emergent World",
  siteLogo: null,
  siteFavicon: null,
  siteDescription: null,
  footerText: "Empowering communities through diplomacy, cooperation, and practical resources for global change.",
  contactEmail: null,
  contactPhone: null,
  contactAddress: null,
  socialFacebook: null,
  socialTwitter: null,
  socialLinkedIn: null,
  socialInstagram: null,
  primaryColor: "#14B8A7",
  accentColor: "#F97316",
};

const SiteSettingsContext = createContext<SiteSettingsContextType>({
  settings: null,
});

interface SiteSettingsProviderProps {
  children: ReactNode;
}

export function SiteSettingsProvider({ children }: SiteSettingsProviderProps) {
  const [settings, setSettings] = useState<SiteSettings | null>(defaultSettings);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await fetch("/api/site-settings");
        if (response.ok) {
          const data = await response.json();
          setSettings(data);
        } else {
          console.error("Failed to fetch site settings");
          setSettings(defaultSettings);
        }
      } catch (error) {
        console.error("Failed to fetch site settings:", error);
        setSettings(defaultSettings);
      }
    };
    fetchSettings();
  }, []);

  return (
    <SiteSettingsContext.Provider value={{ settings }}>
      {children}
    </SiteSettingsContext.Provider>
  );
}

// Custom hook to use site settings
export function useSiteSettings() {
  const context = useContext(SiteSettingsContext);
  if (context === undefined) {
    throw new Error("useSiteSettings must be used within a SiteSettingsProvider");
  }
  return context.settings;
}
