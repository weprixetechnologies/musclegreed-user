'use client';

import { useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';

function AttendanceRedirectContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  useEffect(() => {
    const adminUrl = process.env.NEXT_PUBLIC_ADMIN_URL || 'http://localhost:3000';
    const target = `${adminUrl}/attendance${token ? `?token=${encodeURIComponent(token)}` : ''}`;
    window.location.href = target;
  }, [token]);

  return (
    <div className="min-h-screen bg-[#070709] text-white flex flex-col items-center justify-center p-6 text-center font-sans">
      <div className="w-12 h-12 border-3 border-[#FF1018] border-t-transparent rounded-full animate-spin mb-4" />
      <h2 className="text-lg font-black uppercase tracking-wider text-white">
        CONNECTING TO STAFF ATTENDANCE PORTAL...
      </h2>
      <p className="text-xs text-white/50 font-mono mt-1">
        Redirecting to verified MuscleGreed attendance gateway...
      </p>
    </div>
  );
}

export default function AttendancePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#070709]" />}>
      <AttendanceRedirectContent />
    </Suspense>
  );
}
