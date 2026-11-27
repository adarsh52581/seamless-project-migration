import type { ReactElement } from 'react';
import { CATEGORIES, type CategoryKey } from '../../domain/data/naqiBreakpoints.js';
import type { NaqiResult } from '../../shared/schemas.js';
import { useI18n } from '../i18n/index.js';

export interface AqiCardProps {
  readonly naqi: NaqiResult | null;
}

const SWATCH_CLASS_BY_KEY: Record<CategoryKey, string> = {
  good: 'bg-aqi-good',
  satisfactory: 'bg-aqi-satisfactory',
  moderate: 'bg-aqi-moderate',
  poor: 'bg-aqi-poor',
  very_poor: 'bg-aqi-very-poor',
  severe: 'bg-aqi-severe',
};

const TEXT_CLASS_BY_KEY: Record<CategoryKey, string> = {
  good: 'text-aqi-good-ink',
  satisfactory: 'text-aqi-satisfactory-ink',
  moderate: 'text-aqi-moderate-ink',
  poor: 'text-aqi-poor-ink',
  very_poor: 'text-aqi-very-poor-ink',
  severe: 'text-aqi-severe-ink',
};

const CATEGORY_ORDER: readonly CategoryKey[] = [
  'good', 'satisfactory', 'moderate', 'poor', 'very_poor', 'severe',
];

export function AqiCard({ naqi }: AqiCardProps): ReactElement {
  const { lang, t } = useI18n();

  if (!naqi) {
    return (
      <section
        aria-label={t.aqi.heading}
        className="rounded-lg border border-border bg-card p-5 shadow-sm"
      >
        <h2 className="text-lg font-bold text-ink">{t.aqi.unavailableTitle}</h2>
        <p className="mt-1 text-sm text-ink-muted">{t.aqi.unavailableNote}</p>
      </section>
    );
  }

  const categoryMeta = CATEGORIES.find((c) => c.key === naqi.category);
  const categoryLabel = categoryMeta
    ? lang === 'hi'
      ? categoryMeta.hiLabel
      : categoryMeta.enLabel
    : naqi.category;
  const healthNote = categoryMeta
    ? lang === 'hi'
      ? categoryMeta.healthNoteHi
      : categoryMeta.healthNoteEn
    : '';
  const swatchClass = SWATCH_CLASS_BY_KEY[naqi.category];
  const textClass = TEXT_CLASS_BY_KEY[naqi.category];
  const basisText = naqi.basis === '24h' ? t.aqi.basis24h : t.aqi.basisIndicative;
  const dominantText = naqi.dominant === 'pm25' ? t.aqi.pm25Name : t.aqi.pm10Name;

  return (
    <section
      aria-label={t.aqi.heading}
      className="relative overflow-hidden rounded-lg border border-border bg-gradient-to-br from-card via-card to-secondary/70 p-5 sm:p-7 space-y-5 shadow-sm"
    >
      <div className={`absolute inset-x-0 top-0 h-1.5 ${swatchClass}`} aria-hidden="true" />
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-5">
        <div>
          <h2 className="text-xs font-bold uppercase text-ink-muted">
            {t.aqi.heading}
          </h2>
          <div className="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-2">
            <span className={`text-6xl sm:text-7xl leading-none font-extrabold tabular-nums ${textClass}`}>
              {naqi.value}
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-base font-bold text-ink shadow-xs">
              <span className={`size-2.5 rounded-full ${swatchClass}`} aria-hidden="true" />
              {categoryLabel}
            </span>
          </div>
        </div>

        <div className="space-y-1 text-sm text-ink-muted sm:text-right">
          <p>{basisText}</p>
          <p>
            {t.aqi.dominantLabel}: <span className="font-semibold text-ink">{dominantText}</span>
          </p>
        </div>
      </div>

      <div className="grid h-2.5 grid-cols-6 gap-1" aria-hidden="true">
        {CATEGORY_ORDER.map((key) => (
          <span
            key={key}
            className={`rounded-full ${key === naqi.category ? SWATCH_CLASS_BY_KEY[key] : 'bg-border'}`}
          />
        ))}
      </div>

      {healthNote && <p className="border-l-2 border-primary pl-3 text-sm text-ink leading-relaxed">{healthNote}</p>}
      <p className="text-xs text-ink-muted">{t.aqi.pmOnlyNote}</p>
    </section>
  );
}
