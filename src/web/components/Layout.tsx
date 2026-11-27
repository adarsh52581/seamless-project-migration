import type { ReactElement, ReactNode } from 'react';
import { Wind } from 'lucide-react';
import { LanguageToggle, useI18n } from '../i18n/index.js';

export interface LayoutProps {
  readonly children: ReactNode;
}

export function Layout({ children }: LayoutProps): ReactElement {
  const { t } = useI18n();

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-surface focus:text-accent focus:ring-2 focus:ring-focus rounded-md"
      >
        {t.app.skipToContent}
      </a>
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 px-4 sm:px-6 py-3 backdrop-blur-md">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-lg bg-primary text-primary-foreground shadow-sm">
              <Wind className="size-5" aria-hidden="true" />
            </span>
            <span className="text-xl font-bold text-ink">{t.app.name}</span>
          </div>
          <LanguageToggle />
        </div>
      </header>
      <main id="main" className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-7 sm:py-10 w-full">
        {children}
      </main>
      <footer className="border-t border-border px-4 sm:px-6 py-7 bg-secondary/55 text-ink-muted text-sm">
        <div className="max-w-7xl mx-auto grid gap-6 sm:grid-cols-2">
          <div>
            <h2 className="text-sm font-semibold text-ink mb-2">
              {t.footer.dataSourcesHeading}
            </h2>
            <ul className="space-y-1.5 list-disc list-inside">
              <li>{t.footer.openAqAttribution}</li>
              <li>{t.footer.forecastAttribution}</li>
              <li>{t.footer.aqiMethod}</li>
            </ul>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-ink mb-2">
              {t.footer.howNumbersHeading}
            </h2>
            <p className="leading-relaxed">{t.footer.howNumbersNote}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
