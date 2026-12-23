import React from 'react';

export default function TreasureIsland({ onBack, language = 'English' }) {
  const languageCode = language === 'العربية' ? 'ar' : language === 'Français' ? 'fr' : 'en';
  const gameUrl = `${import.meta.env.BASE_URL}treasure-island.html?lang=${languageCode}`;

  const launchLabel = language === 'العربية'
    ? 'ابدأ المغامرة'
    : language === 'Français'
      ? 'Lancer le jeu'
      : 'Launch Treasure Island';

  const launchHint = language === 'العربية'
    ? 'سيتم فتح اللعبة مباشرةً لتعمل الرسومات ثلاثية الأبعاد بشكل صحيح.'
    : language === 'Français'
      ? 'Le jeu s’ouvrira directement pour permettre aux graphismes 3D de fonctionner correctement.'
      : 'The game opens directly instead of inside an embedded frame, so its 3D graphics can initialize correctly.';

  return (
    <section className="flex w-full flex-col gap-4 text-white">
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

      <div className="flex min-h-[min(65vh,700px)] flex-col items-center justify-center gap-5 rounded-2xl border-2 border-amber-400/70 bg-gradient-to-b from-slate-900 to-[#102b2b] px-6 py-12 text-center shadow-xl">
        <div className="text-7xl" aria-hidden="true">🏝️</div>
        <h2 className="text-2xl font-black tracking-wide text-amber-300">TREASURE ISLAND</h2>
        <p className="max-w-xl text-sm leading-6 text-slate-200">{launchHint}</p>
        <a
          href={gameUrl}
          target="_top"
          className="rounded-xl border border-amber-200 bg-gradient-to-r from-amber-300 to-yellow-500 px-8 py-4 text-base font-black text-slate-950 shadow-lg transition hover:brightness-110 focus:outline-none focus:ring-4 focus:ring-amber-200/40"
        >
          {launchLabel}
        </a>
      </div>
    </section>
  );
}
