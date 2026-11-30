'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const DEFAULT_BRANDING = {
  logoUrl: '',
  logoText: 'MUSCLE',
  logoHighlight: 'GREED',
  tagline: 'ELITE ATHLETIC SANCTUARY',
  displayMode: 'text', // 'text' | 'image' | 'both'
  colorScheme: 'red',
  primaryColor: '#FF1018',
  primaryHover: '#ff2b32',
  primaryDark: '#B90000',
  primaryGlow: 'rgba(255, 16, 24, 0.4)',
  primarySubtle: 'rgba(255, 16, 24, 0.12)',
};

const BrandingContext = createContext({
  branding: DEFAULT_BRANDING,
  loading: true,
  refreshBranding: () => {},
});

export function BrandingProvider({ children, initialBranding }) {
  const [branding, setBranding] = useState(initialBranding || DEFAULT_BRANDING);
  const [loading, setLoading] = useState(!initialBranding);

  // Apply CSS variables to :root
  const applyCssVariables = useCallback((b) => {
    if (typeof window === 'undefined') return;
    const root = document.documentElement;
    const primary = b.primaryColor || '#FF1018';
    const hover = b.primaryHover || '#ff2b32';
    const dark = b.primaryDark || '#B90000';
    const glow = b.primaryGlow || 'rgba(255, 16, 24, 0.4)';
    const subtle = b.primarySubtle || 'rgba(255, 16, 24, 0.12)';

    root.style.setProperty('--brand-primary', primary);
    root.style.setProperty('--brand-primary-hover', hover);
    root.style.setProperty('--brand-primary-dark', dark);
    root.style.setProperty('--brand-primary-glow', glow);
    root.style.setProperty('--brand-primary-subtle', subtle);
    root.style.setProperty('--brand-red', primary);
    root.style.setProperty('--brand-red-dark', dark);
  }, []);

  const fetchBranding = useCallback(async () => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://musclegreedbackend.weprixe.in/api';
      const res = await fetch(`${apiUrl}/branding`, { cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) {
          const merged = { ...DEFAULT_BRANDING, ...json.data };
          setBranding(merged);
          applyCssVariables(merged);
        }
      }
    } catch (err) {
      console.warn('Could not fetch dynamic branding, using defaults:', err);
    } finally {
      setLoading(false);
    }
  }, [applyCssVariables]);

  useEffect(() => {
    applyCssVariables(branding);
    fetchBranding();
  }, [fetchBranding, applyCssVariables]);

  return (
    <BrandingContext.Provider value={{ branding, loading, refreshBranding: fetchBranding }}>
      {children}
    </BrandingContext.Provider>
  );
}

export function useBranding() {
  return useContext(BrandingContext);
}
