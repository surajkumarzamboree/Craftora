import React from 'react';

export function AnnouncementBar() {
  return (
    <div className="bg-brand-primary text-white text-xs font-medium py-2 px-4 text-center tracking-wide flex items-center justify-center gap-3">
      <span>Thoughtfully made. Meaningfully owned.</span>
      <span className="hidden sm:inline text-white/50">•</span>
      <span className="hidden sm:inline text-white/90">Authentic Handcrafted Treasures from Verified Indian Artisans</span>
    </div>
  );
}
