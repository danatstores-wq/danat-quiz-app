import React from 'react';

export default function DesertStrike({ onBack }) {
  const gameUrl = `${import.meta.env.BASE_URL}new-game/index.html?v=20270102-1355";

  return (
    <section className="relative -mx-3 -mt-3 h-[calc(100dvh-150px)] min-h-[520px] overflow-hidden rounded-xl bg-[#171326]">
      <button
        type="button"
        onClick={onBack}
        className="absolute left-3 top-3 z-20 rounded-xl border border-amber-300 bg-slate-950/85 px-4 py-2 text-sm font-black text-amber-100 shadow-lg"
      >
        ← Back to Games
      </button>
      <iframe
        title="Desert Strike 50"
        src={gameUrl}
        className="h-full w-full border-0"
        allow="autoplay; fullscreen; gamepad"
        allowFullScreen
      />
    </section>
  );
}
