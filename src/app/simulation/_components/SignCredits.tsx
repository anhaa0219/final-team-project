// Тэмдгийн зургийн эх сурвалж: CC BY-SA зургуудын зохиогч, лиценз public/CREDITS.md-д бий.
export function SignCredits() {
  return (
    <p className="text-xs text-white/40">
      Замын тэмдгийн зураг: MNS 4597:2014,{' '}
      <a
        href="https://commons.wikimedia.org/"
        target="_blank"
        rel="noreferrer"
        className="underline transition hover:text-brand"
      >
        Wikimedia Commons
      </a>
      . Зохиогч ба лиценз:{' '}
      <a href="/CREDITS.md" target="_blank" className="underline transition hover:text-brand">
        эх сурвалж
      </a>
      .
    </p>
  );
}
