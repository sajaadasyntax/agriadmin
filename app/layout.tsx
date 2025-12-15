import './globals.css';
import type { ReactNode } from 'react';

export const metadata = {
  title: 'Agribook Admin',
  description: 'Admin panel for managing Agribook users',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900">
        <div className="max-w-5xl mx-auto px-4 py-6">
          <header className="mb-6 border-b border-slate-200 pb-4 flex items-center justify-between">
            <h1 className="text-2xl font-semibold text-slate-900">Agribook Admin</h1>
            <span className="text-xs text-slate-500">
              Admin access only
            </span>
          </header>
          <main>{children}</main>
        </div>
      </body>
    </html>
  );
}


