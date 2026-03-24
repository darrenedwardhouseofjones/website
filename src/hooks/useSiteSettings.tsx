"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";

export interface SiteSettings {
  siteName: string;
  siteTagline: string | null;
  siteLogo: string | null;
  siteFavicon: string | null;
  siteDescription: string | null;
  footerText: string | null;

  // Contact Information
  contactEmail: string | null;
  contactPhone: string | null;
  contactPhoneSecondary: string | null;
  contactAddress: string | null;
  contactCity: string | null;
  contactState: string | null;
  contactPostalCode: string | null;
  contactCountry: string | null;

  // Map Coordinates
  mapLatitude: number | null;
  mapLongitude: number | null;
  mapZoom: number;

  // Working Hours
  hoursMonday: string | null;
  hoursTuesday: string | null;
  hoursWednesday: string | null;
  hoursThursday: string | null;
  hoursFriday: string | null;
  hoursSaturday: string | null;
  hoursSunday: string | null;

  // Social Media
  socialFacebook: string | null;
  socialTwitter: string | null;
  socialLinkedIn: string | null;
  socialInstagram: string | null;
  socialYouTube: string | null;

  // Theme Colors
  primaryColor: string;
  accentColor: string;
}

interface SiteSettingsContextType {
  settings: SiteSettings | null;
  refetch: () => Promise<void>;
}

const defaultSettings: SiteSettings = {
  siteName: "New World Alliances Foundation",
  siteTagline: "Guardians of Humanity's Agency in an Emergent World",
  siteLogo: null,
  siteFavicon: null,
  siteDescription: null,
  footerText: "Empowering communities through diplomacy, cooperation, and practical resources for global change.",
  contactEmail: "info@newworldalliances.org",
  contactPhone: "+1 (555) 123-4567",
  contactPhoneSecondary: "+1 (555) 987-6543",
  contactAddress: "123 Unity Street",
  contactCity: "Global City",
  contactState: "World",
  contactPostalCode: "12345",
  contactCountry: "New Zealand",
  mapLatitude: -36.8485,
  mapLongitude: 174.7633,
  mapZoom: 15,
  hoursMonday: "9:00 AM - 6:00 PM",
  hoursTuesday: "9:00 AM - 6:00 PM",
  hoursWednesday: "9:00 AM - 6:00 PM",
  hoursThursday: "9:00 AM - 6:00 PM",
  hoursFriday: "9:00 AM - 6:00 PM",
  hoursSaturday: "10:00 AM - 2:00 PM",
  hoursSunday: "Closed",
  socialFacebook: null,
  socialTwitter: null,
  socialLinkedIn: null,
  socialInstagram: null,
  socialYouTube: null,
  primaryColor: "#14B8A7",
  accentColor: "#F97316",
};

const SiteSettingsContext = createContext<SiteSettingsContextType>({
  settings: null,
  refetch: async () => {},
});

interface SiteSettingsProviderProps {
  children: ReactNode;
}

export function SiteSettingsProvider({ children }: SiteSettingsProviderProps) {
  const [settings, setSettings] = useState<SiteSettings | null>(defaultSettings);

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

  useEffect(() => {
    fetchSettings();
  }, []);

  return (
    <SiteSettingsContext.Provider value={{ settings, refetch: fetchSettings }}>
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
  return context;
}
