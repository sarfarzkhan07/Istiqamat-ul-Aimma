import React from 'react';

const HELVETICA_FONT =
  "'Inter', 'Inter Fallback', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

export interface RouteShellSection {
  heading: string;
  body?: string;
  items?: string[];
  links?: { href: string; label: string }[];
}

interface RouteServerShellProps {
  breadcrumb: string;
  headline: string;
  intro: string;
  sections: RouteShellSection[];
}

export function RouteServerShell({
  breadcrumb,
  headline,
  intro,
  sections,
}: RouteServerShellProps) {
  return (
    <div className="app-shell">
      <aside className="sidebar" aria-hidden="true" />

      <div className="main-wrapper">
        <header
          className="top-header"
          style={{ fontFamily: HELVETICA_FONT, position: 'sticky', top: 0, zIndex: 50 }}
        >
          <div className="header-left flex items-center gap-2 sm:gap-3">
            <span
              className="header-hamburger-mobile w-9 h-9 rounded-full flex items-center justify-center text-[var(--text-secondary)] border-none"
              aria-hidden="true"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="4" x2="20" y1="12" y2="12" />
                <line x1="4" x2="20" y1="6" y2="6" />
                <line x1="4" x2="20" y1="18" y2="18" />
              </svg>
            </span>
            <span className="header-brand-mobile-only" style={{ display: 'none' }} />
          </div>

          <div className="header-center-title">
            <a
              href="/"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                textDecoration: 'none',
                color: 'var(--text-primary)',
                fontFamily: HELVETICA_FONT,
              }}
            >
              <span
                className="header-brand-title"
                style={{
                  fontSize: '1.20rem',
                  fontWeight: 700,
                  letterSpacing: -0.3,
                  fontFamily: HELVETICA_FONT,
                  whiteSpace: 'nowrap',
                }}
              >
                Istiqamat <span style={{ color: 'var(--brand-gold)', fontWeight: 800 }}>ul Aimma</span>
              </span>
            </a>
          </div>

          <div
            className="header-right"
            style={{ fontFamily: HELVETICA_FONT, display: 'flex', alignItems: 'center', gap: 12 }}
          >
            <div className="header-desktop-title-trail" style={{ fontFamily: HELVETICA_FONT, marginRight: 4 }}>
              <span
                style={{
                  color: 'var(--text-primary)',
                  fontWeight: 700,
                  fontSize: '0.90rem',
                  letterSpacing: -0.2,
                  padding: '5px 14px',
                  borderRadius: 20,
                  backgroundColor: 'var(--bg-surface)',
                  boxShadow: 'var(--neu-shadow-raised-sm)',
                  fontFamily: HELVETICA_FONT,
                  display: 'inline-block',
                  whiteSpace: 'nowrap',
                }}
              >
                {breadcrumb}
              </span>
            </div>
          </div>
        </header>

        <main className="content-container">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', maxWidth: 820 }}>
            <section
              style={{
                backgroundColor: 'var(--bg-card)',
                borderRadius: 'var(--radius-xl, 16px)',
                borderLeft: '4px solid var(--brand-gold)',
                padding: '20px 24px',
                boxShadow: 'var(--neu-shadow-raised-sm)',
              }}
            >
              <h1
                style={{
                  margin: 0,
                  fontSize: 'clamp(1.25rem, 2.8vw, 1.65rem)',
                  fontWeight: 800,
                  lineHeight: 1.3,
                  color: 'var(--text-primary)',
                }}
              >
                {headline}
              </h1>
              <p
                style={{
                  margin: '10px 0 0',
                  fontSize: '0.94rem',
                  lineHeight: 1.6,
                  color: 'var(--text-secondary)',
                }}
              >
                {intro}
              </p>
            </section>

            {sections.map((section) => (
              <section
                key={section.heading}
                style={{
                  backgroundColor: 'var(--bg-card)',
                  borderRadius: 'var(--radius-lg, 14px)',
                  padding: '18px 22px',
                  boxShadow: 'var(--neu-shadow-raised-sm)',
                }}
              >
                <h2
                  style={{
                    margin: 0,
                    fontSize: '1.1rem',
                    fontWeight: 700,
                    color: 'var(--text-primary)',
                  }}
                >
                  {section.heading}
                </h2>
                {section.body && (
                  <p
                    style={{
                      margin: '8px 0 0',
                      fontSize: '0.92rem',
                      lineHeight: 1.6,
                      color: 'var(--text-secondary)',
                    }}
                  >
                    {section.body}
                  </p>
                )}
                {section.items && section.items.length > 0 && (
                  <ul
                    style={{
                      margin: '10px 0 0',
                      paddingLeft: 20,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 6,
                      fontSize: '0.9rem',
                      lineHeight: 1.55,
                      color: 'var(--text-secondary)',
                    }}
                  >
                    {section.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
                {section.links && section.links.length > 0 && (
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '8px 16px',
                      marginTop: 12,
                      fontSize: '0.88rem',
                    }}
                  >
                    {section.links.map((link) => (
                      <a
                        key={link.href}
                        href={link.href}
                        style={{
                          color: 'var(--brand-primary)',
                          fontWeight: 600,
                          textDecoration: 'underline',
                          textUnderlineOffset: '3px',
                        }}
                      >
                        {link.label}
                      </a>
                    ))}
                  </div>
                )}
              </section>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
