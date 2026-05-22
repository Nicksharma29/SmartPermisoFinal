// Custom HTML root for the static web export — injects PWA meta tags & manifest.
// Only runs on web. Mobile (native) ignores this.
import { ScrollViewStyleReset } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="es">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no, viewport-fit=cover" />

        {/* PWA */}
        <meta name="theme-color" content="#2563eb" />
        <meta name="application-name" content="SmartPermiso" />
        <meta name="description" content="Aprueba el Permiso B sin estrés. Aprende, practica y domina la teoría DGT." />
        <link rel="manifest" href="/manifest.webmanifest" />

        {/* iOS PWA */}
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="SmartPermiso" />
        <link rel="apple-touch-icon" href="/assets/assets/images/icon.png" />

        <title>SmartPermiso · Permiso B</title>

        <ScrollViewStyleReset />
        <style dangerouslySetInnerHTML={{ __html: responsiveBackground }} />
      </head>
      <body>{children}</body>
    </html>
  );
}

const responsiveBackground = `
body { background-color: #eff6ff; }
@media (prefers-color-scheme: dark) { body { background-color: #0f172a; } }
`;
