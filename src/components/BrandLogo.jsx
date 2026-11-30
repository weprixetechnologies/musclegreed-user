'use client';

import React from 'react';
import Link from 'next/link';
import { useBranding } from '@/context/BrandingContext';

export default function BrandLogo({
  className = '',
  imageClassName = 'h-8 sm:h-9 w-auto max-w-[170px] object-contain',
  textClassName = 'text-xl sm:text-2xl font-extrabold uppercase tracking-[-0.06em] text-white',
  highlightClassName = 'text-brand-primary font-black',
  asLink = true,
}) {
  const { branding } = useBranding();

  const logoUrl = branding?.logoUrl;
  const logoText = branding?.logoText || 'MUSCLE';
  const logoHighlight = branding?.logoHighlight || 'GREED';

  const content = (
    <div className={`inline-flex items-center gap-2 select-none ${className}`}>
      {logoUrl ? (
        <img
          src={logoUrl}
          alt={`${logoText} ${logoHighlight}`}
          className={imageClassName}
        />
      ) : (
        <span className={textClassName}>
          {logoText}
          <span className={highlightClassName}>{logoHighlight}</span>
        </span>
      )}
    </div>
  );

  if (!asLink) return content;

  return (
    <Link href="/" className="inline-flex items-center hover:opacity-90 transition-opacity">
      {content}
    </Link>
  );
}
