import React, { useState } from 'react';
import { GraduationCap } from 'lucide-react';

export function ShlCrestIcon({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <rect width="40" height="40" rx="8" fill="#131D35" stroke="#F2B528" strokeWidth="1.5" />
      <path
        d="M11 26.5V15.5L20 10.5L29 15.5V26.5"
        stroke="#F2B528"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.5 26.5V19.5H24.5V26.5"
        stroke="#FFFFFF"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M9.5 27.5H30.5" stroke="#F2B528" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="20" cy="15.2" r="1.6" fill="#F2B528" />
    </svg>
  );
}

export function SmartImage({
  src,
  alt,
  className = 'w-full h-44 object-cover',
  fallbackTitle,
}: {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`${className} bg-gradient-to-br from-[#080E1B] via-[#131D35] to-[#394A9A] flex flex-col items-center justify-center p-4 text-center`}
      >
        <GraduationCap className="w-7 h-7 text-[#F2B528] mb-2" />
        <span className="font-editorial text-sm text-white/90 line-clamp-2">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
