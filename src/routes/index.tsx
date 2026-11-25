import { createFileRoute } from '@tanstack/react-router';
import { lazy, Suspense, useEffect, useState } from 'react';

const StockApp = lazy(() => import('@/legacy/AppShell'));

export const Route = createFileRoute('/')({
  head: () => ({
    meta: [
      { title: 'Wizzmie Stok Opname — Pantau Stok & Laba Rugi' },
      { name: 'description', content: 'Dashboard stok opname, selisih barang, dan laporan laba rugi outlet Wizzmie dengan asisten AI.' },
      { property: 'og:title', content: 'Wizzmie Stok Opname' },
      { property: 'og:description', content: 'Pantau stok opname harian, cek barang, dan laba rugi outlet dengan asisten AI.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
  }),
  component: Index,
});

function Splash() {
  return (
    <div className="app-canvas-bg flex min-h-screen items-center justify-center">
      <div className="splash-loader" aria-label="Memuat" />
    </div>
  );
}

function Index() {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  if (!ready) return <Splash />;
  return (
    <Suspense fallback={<Splash />}>
      <StockApp />
    </Suspense>
  );
}
