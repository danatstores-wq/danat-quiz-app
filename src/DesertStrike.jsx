import React from 'react';

export default function DesertStrike({ onBack }) {
  const gameUrl = `${import.meta.env.BASE_URL}new-game/index.html?v=20270102-1355`;

  return (
    <section className="fixed inset-0 z-[100] h-[100dvh] w-screen overflow-hidden bg-[#171326]">
      <iframe
        title="Desert Strike 50"
        src={gameUrl}
        className="absolute inset-0 h-full w-full border-0"
        allow="autoplay; fullscreen; gamepad"
        allowFullScreen
      />
      <button
        type="button"
        onClick={onBack}
        className="absolute left-3 top-3 z-20 rounded-xl border border-amber-300 bg-slate-950/85 px-4 py-2 text-sm font-black text-amber-100 shadow-lg"
      >
        ← Back to Games
      </button>
    </section>
  );
}
