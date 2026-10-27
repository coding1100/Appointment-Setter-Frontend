// Shared style tokens for the SMS setup pages so they match the platform
// palette (ink and lime accents, slate borders, rounded-lg inputs).
// Keep these in sync with shared/ui/StyledSelect.

// Text input / textarea — mirrors StyledSelect's field styling.
export const SMS_INPUT =
  'w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 ' +
  'focus:border-[#c8f03a]/50 focus:outline-none focus:ring-2 focus:ring-[#c8f03a]/20';

// Primary action button (ink, matches the shell brand).
export const SMS_BTN_PRIMARY =
  'inline-flex items-center justify-center rounded-lg bg-[#131416] px-5 py-2.5 text-sm ' +
  'font-semibold text-white transition hover:bg-[#2a2c30] disabled:opacity-50';

// Secondary / outline button.
export const SMS_BTN_SECONDARY =
  'inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-5 py-2.5 ' +
  'text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50';
