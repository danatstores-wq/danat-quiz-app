import React from 'react';

export default function TreasureIsland({ onBack, language = 'English' }) {
  const languageCode = language === 'العربية' ? 'ar' : language === 'Français' ? 'fr' : 'en';
  const gameUrl = `${import.meta.env.BASE_URL}treasure-island.html?lang=${languageCode}`;

  return (
    <section className="flex w-full flex-col gap-2 text-white">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="rounded-xl border border-amber-300/60 bg-slate-900/90 px-4 py-2 text-sm font-bold text-amber-100"
        >
          ← {language === 'العربية' ? 'العودة إلى الألعاب' : language === 'Français' ? 'Retour à l’arcade' : 'Back to Arcade'}
        </button>
        <span className="text-sm font-black text-amber-300">🏝️ TREASURE ISLAND</span>
      </div>
      <iframe
        title="Treasure Island – The Lost Kingdom"
        src={gameUrl}
        className="w-full overflow-hidden rounded-2xl border-2 border-amber-400/70 bg-[#102b2b] shadow-xl"
        style={{ height: 'min(78vh, 900px)', minHeight: '560px' }}
        allow="fullscreen; autoplay; webgl; webgl2"
        allowFullScreen
      />
    </section>
  );
}
