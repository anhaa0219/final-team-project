'use client';

import { useState } from 'react';
import { PROVINCES, districtLabel, districtsOf } from '@/lib/places';

// The open dropdown list is drawn by the browser: give options the dark page colour so the text
// never ends up white on white.
const OPTION = 'bg-ink text-white';

/** «Дүүрэг эсвэл сум, аймаг»: pick Улаанбаатар or an aimag, then one of its düüregs or sums. */
export function LocationSelect({ fieldClass }: { fieldClass: string }) {
  const [province, setProvince] = useState('');

  return (
    <div role="group" aria-labelledby="place-label" className="grid gap-1.5 text-sm text-white/80">
      <span id="place-label">Дүүрэг эсвэл сум, аймаг</span>
      <div className="grid gap-2">
        <select
          name="province"
          required
          aria-label="Аймаг, нийслэл"
          value={province}
          onChange={(event) => setProvince(event.target.value)}
          className={fieldClass}
        >
          <option value="" disabled className={OPTION}>
            Аймаг, нийслэл
          </option>
          {PROVINCES.map((name) => (
            <option key={name} value={name} className={OPTION}>
              {name}
            </option>
          ))}
        </select>
        {/* A new key per province resets the choice, so a sum from the old aimag is never sent. */}
        <select
          key={province}
          name="district"
          required
          disabled={!province}
          aria-label="Дүүрэг, сум"
          defaultValue=""
          className={`${fieldClass} disabled:opacity-50`}
        >
          <option value="" disabled className={OPTION}>
            Дүүрэг, сум
          </option>
          {districtsOf(province).map((name) => (
            <option key={name} value={name} className={OPTION}>
              {districtLabel(province, name)}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
