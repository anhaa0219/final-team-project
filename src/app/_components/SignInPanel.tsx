import { SignIn } from '@clerk/nextjs';

const OUTLINE = '1px solid rgba(255,196,0,0.45)';
const ACCENT = 'linear-gradient(120deg, #ffc400, #ff8a00)';

/** Clerk sign-in as a black card with a brand yellow → orange gradient border (inline so Clerk's CSS can't drop it). */
export function SignInPanel() {
  return (
    <SignIn
      routing="hash"
      forceRedirectUrl="/menu"
      appearance={{
        variables: {
          colorPrimary: '#ffc400',
          colorPrimaryForeground: '#0a0a0a',
          colorBackground: 'transparent',
          colorForeground: '#ffffff',
          colorMutedForeground: 'rgba(255,255,255,0.7)',
          colorInput: 'rgba(255,255,255,0.06)',
          colorInputForeground: '#ffffff',
          colorBorder: 'rgba(255,255,255,0.28)',
          colorShadow: 'transparent',
          borderRadius: '0.9rem',
          fontSize: '15px',
        },
        elements: {
          rootBox: { width: '100%' },
          cardBox: {
            width: '100%',
            maxWidth: '100%', // Clerk's fixed 25rem card pushed the page sideways on phones
            border: '2px solid transparent',
            borderRadius: '1.75rem',
            background: `linear-gradient(#050505, #050505) padding-box, ${ACCENT} border-box`,
            boxShadow: '0 0 36px rgba(255,196,0,0.2)',
          },
          card: {
            width: '100%',
            background: 'transparent',
            boxShadow: 'none',
            border: 'none',
          },
          footer: { background: 'transparent', borderTop: '1px solid rgba(255,255,255,0.12)' },
          headerTitle: { fontSize: '1.7rem', fontWeight: 900, fontFamily: 'var(--font-display)' },
          formButtonPrimary: {
            background: ACCENT,
            color: '#050505',
            borderRadius: '999px',
            boxShadow: 'none',
          },
          footerActionLink: { color: '#ffc400' },
          socialButtonsBlockButton: {
            border: OUTLINE,
            background: 'transparent',
            color: '#ffffff',
          },
          socialButtonsBlockButtonText: { color: '#ffffff' },
          // 16 px: iOS zooms the page into any smaller input when it gets focus
          formFieldInput: { border: OUTLINE, fontSize: '16px' },
          otpCodeFieldInput: { fontSize: '16px' },
          dividerLine: { background: 'rgba(255,255,255,0.2)' },
          logoBox: { display: 'none' },
        },
      }}
    />
  );
}
