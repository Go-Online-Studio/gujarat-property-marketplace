'use client';

import React, { useState } from 'react';
import { Building2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  focalClass?: string;
  priority?: boolean;
}

export function SafeImage({
  src,
  alt,
  className,
  focalClass = 'object-center',
  priority = false,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn(
          'flex h-full w-full flex-col items-center justify-center bg-[#E8EEF6] text-[#5B6B80] p-4 text-center',
          className
        )}
      >
        <Building2 className="h-8 w-8 mb-2 opacity-60" strokeWidth={1.5} />
        <span className="text-xs font-medium leading-snug line-clamp-2 max-w-[200px]">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={priority ? 'eager' : 'lazy'}
      onError={() => setFailed(true)}
      className={cn('h-full w-full object-cover', focalClass, className)}
    />
  );
}
