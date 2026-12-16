import Image from 'next/image';
import type { PayQr } from '@/lib/wire';
import { formatMnt } from '@/lib/pricing';

type QrPayProps = { qr: PayQr; amountMnt: number };

/** The QPay QR to scan with any bank app, and on a phone a button for each bank app. */
export function QrPay({ qr, amountMnt }: QrPayProps) {
  return (
    <div className="flex w-full flex-col items-center gap-5">
      <p className="font-display text-2xl font-black text-brand">{formatMnt(amountMnt)}</p>
      {qr.image && (
        <div className="flex flex-col items-center gap-2">
          <Image
            src={qr.image}
            alt="QPay QR код"
            width={224}
            height={224}
            unoptimized
            className="rounded-xl bg-white p-2"
          />
          <p className="text-sm text-white/70">Банкны аппаараа QR кодыг уншуулна уу</p>
        </div>
      )}
      {qr.apps.length > 0 && (
        <div className="flex w-full flex-col gap-3">
          <p className="text-sm text-white/70">Эсвэл утсан дээрээ банкаа сонгоно уу</p>
          <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {qr.apps.map((app) => (
              <li key={app.link}>
                <a
                  href={app.link}
                  className="flex h-full flex-col items-center gap-1 rounded-xl border border-white/10 bg-white/5 p-2 text-xs text-white/85 transition hover:border-brand/60"
                >
                  {app.logo && (
                    <Image
                      src={app.logo}
                      alt=""
                      width={40}
                      height={40}
                      unoptimized
                      className="size-10 rounded-lg bg-white object-contain"
                    />
                  )}
                  <span className="leading-tight">{app.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
