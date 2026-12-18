import type { ReactNode } from 'react';

type PageHeaderProps = { title: string; description: string; actions?: ReactNode };

/** The open section's name, one line on what it shows, and its controls on the right. */
export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <header className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-white">{title}</h1>
        <p className="mt-1 text-sm text-white/50">{description}</p>
      </div>
      {actions}
    </header>
  );
}
