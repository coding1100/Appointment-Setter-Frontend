import React from 'react';
import { Link } from 'react-router-dom';
import clsx from 'clsx';
import * as RadixDialog from '@radix-ui/react-dialog';
import { Check, X } from 'lucide-react';

import { formatApiError } from '../../../shared/utils/errors';

export const Page = ({ eyebrow, title, actions, children }) => (
  <div className="mx-auto flex max-w-[1240px] flex-col gap-5">
    <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        {eyebrow ? <p className="text-[13px] text-ink-500">{eyebrow}</p> : null}
        <h1 className="mt-1 font-display text-[28px] font-semibold leading-tight tracking-tight text-ink md:text-[34px]">
          {title}
        </h1>
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
    {children}
  </div>
);

export const SampleBadge = ({ className }) => (
  <span
    className={clsx(
      'inline-flex shrink-0 items-center rounded-full bg-[#ebeae4] px-2.5 py-1 text-[11px] font-semibold text-ink-700',
      className,
    )}
    title="Placeholder data. This part is not connected to live data yet."
  >
    Sample data
  </span>
);

export const Card = ({ as: Component = 'section', className, children, ...props }) => (
  <Component className={clsx('rounded-xl border border-line bg-white', className)} {...props}>
    {children}
  </Component>
);

export const CardHeader = ({ title, subtitle, action, className }) => (
  <div className={clsx('flex items-start justify-between gap-3 px-5 pt-5', className)}>
    <div className="min-w-0">
      <h2 className="font-display text-lg font-semibold text-ink">{title}</h2>
      {subtitle ? <p className="mt-0.5 text-[13px] text-ink-500">{subtitle}</p> : null}
    </div>
    {action ? <div className="flex shrink-0 items-center gap-2">{action}</div> : null}
  </div>
);

export const StatCard = ({ label, value, sub, subTone = 'muted', accent = false, sample = false }) => (
  <Card className={clsx('relative overflow-hidden p-5', accent && 'border-t-4 border-t-lime')}>
    <div className="flex items-start justify-between gap-2">
      <p className="text-[13px] text-ink-500">{label}</p>
      {sample ? <SampleBadge className="-mr-1 -mt-1" /> : null}
    </div>
    <p className="mt-2 font-mono text-[32px] font-medium leading-none tracking-tight text-ink">{value}</p>
    {sub ? (
      <p className={clsx('mt-2 text-[13px]', subTone === 'good' ? 'font-semibold text-lime-deep' : 'text-ink-500')}>
        {sub}
      </p>
    ) : null}
  </Card>
);

export const StatGrid = ({ children }) => (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">{children}</div>
);

const PILL_TONES = {
  lime: 'bg-lime text-ink',
  blue: 'bg-[#dfe8ff] text-[#1e47b8]',
  red: 'bg-[#fde3e1] text-[#b42318]',
  amber: 'bg-[#fde8c8] text-[#8a4b08]',
  neutral: 'bg-[#ecebe6] text-ink-700',
};

export const Pill = ({ tone = 'neutral', className, children }) => (
  <span
    className={clsx(
      'inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-[12px] font-semibold',
      PILL_TONES[tone],
      className,
    )}
  >
    {children}
  </span>
);

const BUTTON_VARIANTS = {
  primary: 'bg-ink text-white hover:bg-ink-700',
  secondary: 'border border-line bg-white text-ink hover:bg-[#f7f6f2]',
  accent: 'bg-lime text-ink hover:brightness-95',
};

const buttonClass = (variant, className) =>
  clsx(
    'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold no-underline transition disabled:cursor-not-allowed disabled:opacity-50',
    BUTTON_VARIANTS[variant],
    className,
  );

export const Button = ({ variant = 'secondary', className, type = 'button', ...props }) => (
  <button type={type} className={buttonClass(variant, className)} {...props} />
);

export const ButtonLink = ({ variant = 'secondary', className, ...props }) => (
  <Link className={buttonClass(variant, className)} {...props} />
);

export const TextLink = ({ className, ...props }) => (
  <Link className={clsx('text-sm font-semibold text-lime-deep underline underline-offset-2', className)} {...props} />
);

export const FilterChips = ({ options, value, onChange }) => (
  <div className="flex flex-wrap gap-2" role="tablist">
    {options.map((option) => (
      <button
        key={option.value}
        type="button"
        role="tab"
        aria-selected={option.value === value}
        onClick={() => onChange(option.value)}
        className={clsx(
          'rounded-lg border px-4 py-2 text-sm font-semibold transition',
          option.value === value ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink hover:bg-[#f7f6f2]',
        )}
      >
        {option.label}
      </button>
    ))}
  </div>
);

export const UnderlineTabs = ({ options, value, onChange }) => (
  <div className="flex gap-6 border-b border-line" role="tablist">
    {options.map((option) => (
      <button
        key={option.value}
        type="button"
        role="tab"
        aria-selected={option.value === value}
        onClick={() => onChange(option.value)}
        className={clsx(
          '-mb-px border-b-2 pb-2.5 text-sm font-semibold transition',
          option.value === value ? 'border-ink text-ink' : 'border-transparent text-ink-500 hover:text-ink',
        )}
      >
        {option.label}
      </button>
    ))}
  </div>
);

export const KeyValueList = ({ rows, className }) => (
  <dl className={clsx('divide-y divide-line border-t border-line', className)}>
    {rows.map((row) => (
      <div key={row.key || row.label} className="grid grid-cols-[minmax(0,140px)_1fr_auto] items-center gap-3 py-2.5 text-sm">
        <dt className="text-ink-500">{row.label}</dt>
        <dd className="min-w-0 text-ink">{row.value}</dd>
        {row.aside ? <dd className="text-right">{row.aside}</dd> : <span />}
      </div>
    ))}
  </dl>
);

/** Lime check box from the design. Without `onChange` it renders as a read-only indicator. */
export const CheckBox = ({ checked, onChange, label }) => {
  const box = (
    <span
      aria-hidden
      className={clsx(
        'flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded border-2 peer-focus-visible:ring-2 peer-focus-visible:ring-lime',
        checked ? 'border-lime-deep bg-lime-deep text-white' : 'border-ink-500 bg-white',
      )}
    >
      {checked ? <Check className="h-3 w-3" strokeWidth={3.5} /> : null}
    </span>
  );
  const text = label ? <span className="font-semibold text-ink">{label}</span> : null;

  if (!onChange) {
    return (
      <span className="inline-flex items-center gap-2 text-sm">
        {box}
        {text}
      </span>
    );
  }

  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
      <input
        type="checkbox"
        className="peer sr-only"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      {box}
      {text}
    </label>
  );
};

export const EmptyNote = ({ children, className }) => (
  <p className={clsx('px-5 py-8 text-center text-sm text-ink-500', className)}>{children}</p>
);

export const ErrorNote = ({ error }) =>
  error ? (
    <p className="rounded-lg border border-[#f5c2bd] bg-[#fdf1f0] px-3 py-2 text-sm text-[#b42318]">
      {formatApiError(error, error.message || 'Something went wrong.')}
    </p>
  ) : null;

export const Field = ({ label, children, className }) => (
  <label className={clsx('flex flex-col gap-1.5 text-sm', className)}>
    <span className="font-semibold text-ink">{label}</span>
    {children}
  </label>
);

export const inputClass =
  'w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm text-ink placeholder:text-ink-500/70 focus:border-ink focus:outline-none';

export const Dialog = ({ open, onOpenChange, title, children, className }) => (
  <RadixDialog.Root open={open} onOpenChange={onOpenChange}>
    <RadixDialog.Portal>
      <RadixDialog.Overlay className="fixed inset-0 z-50 bg-ink/50" />
      <RadixDialog.Content
        aria-describedby={undefined}
        className={clsx(
          'fixed left-1/2 top-1/2 z-50 max-h-[90vh] w-[calc(100vw-32px)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl bg-white p-6 shadow-xl focus:outline-none',
          className,
        )}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <RadixDialog.Title className="font-display text-xl font-semibold text-ink">{title}</RadixDialog.Title>
          <RadixDialog.Close className="rounded-lg p-1 text-ink-500 hover:bg-canvas hover:text-ink" aria-label="Close">
            <X className="h-5 w-5" />
          </RadixDialog.Close>
        </div>
        {children}
      </RadixDialog.Content>
    </RadixDialog.Portal>
  </RadixDialog.Root>
);
