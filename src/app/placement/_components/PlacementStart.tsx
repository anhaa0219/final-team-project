'use client';

import { useRouter } from 'next/navigation';
import { type FormEvent, useState, useTransition } from 'react';
import { MAX_AGE, MIN_AGE, PLACEMENT_SIZE } from '@/lib/placementRules';
import { GRADIENT_TEXT, PANEL, PRIMARY_BUTTON } from '@/lib/ui';
import { startPlacement } from '../_lib/actions';
import { LocationSelect } from './LocationSelect';

const FIELD =
  'min-h-12 w-full rounded-2xl border border-brand/45 bg-white/5 px-4 text-base text-white outline-none placeholder:text-white/35 focus:border-brand';

/** The intro: what the test is, that it is given only once, and the name, phone, age and place it needs. */
export function PlacementStart() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [isPending, startTransition] = useTransition();

  const submitForm = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const field = (key: string) => String(form.get(key) ?? '');
    const input = {
      name: field('name'),
      phone: field('phone'),
      age: field('age'),
      province: field('province'),
      district: field('district'),
    };
    startTransition(async () => {
      const result = await startPlacement(input);
      if (!result.started) {
        setError(result.message);
        return;
      }
      router.refresh();
    });
  };

  return (
    <main className="flex-1 overflow-y-auto px-4 pb-8 sm:px-6">
      <form
        onSubmit={submitForm}
        className={`${PANEL} mx-auto flex max-w-md flex-col gap-4 p-6 sm:p-8`}
      >
        <p className="text-xs uppercase tracking-[0.3em] text-brand">Үнэгүй · Нэг удаа</p>
        <h1 className="font-display text-3xl font-black leading-tight sm:text-4xl">
          Түвшин тогтоох <span className={GRADIENT_TEXT}>тест</span>
        </h1>
        <p className="text-sm text-white/75">
          {PLACEMENT_SIZE} асуулт · 20 минут. Шалгалтад хэр бэлэн байгаагаа шалгаарай. 18 ба түүнээс
          дээш зөв хариулбал тэнцэнэ.
        </p>
        <p className="rounded-2xl border border-brand/50 bg-brand/10 px-4 py-3 text-sm font-semibold text-brand">
          ⚠ Энэ тестийг зөвхөн НЭГ удаа өгнө. Дахин өгөх боломжгүй тул эхлүүлсэн бол дуустал нь
          хариулаарай.
        </p>
        <label className="grid gap-1.5 text-sm text-white/80">
          Нэр
          <input
            name="name"
            required
            minLength={2}
            maxLength={60}
            autoComplete="name"
            className={FIELD}
          />
        </label>
        <label className="grid gap-1.5 text-sm text-white/80">
          Утасны дугаар
          <input
            name="phone"
            type="tel"
            required
            inputMode="numeric"
            autoComplete="tel"
            placeholder="99112233"
            maxLength={20}
            className={FIELD}
          />
        </label>
        <label className="grid gap-1.5 text-sm text-white/80">
          Нас
          <input
            name="age"
            type="number"
            required
            inputMode="numeric"
            min={MIN_AGE}
            max={MAX_AGE}
            step={1}
            className={FIELD}
          />
        </label>
        <LocationSelect fieldClass={FIELD} />
        {error && (
          <p role="alert" className="text-sm text-red-400">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={isPending}
          className={`${PRIMARY_BUTTON} disabled:opacity-60`}
        >
          {isPending ? 'Эхлүүлж байна…' : 'Тест эхлэх →'}
        </button>
      </form>
    </main>
  );
}
