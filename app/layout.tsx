import './globals.css';
import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Projector ? Project Management',
  description: 'Simple project management with Kanban and tasks',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="container">
          <header className="header">
            <Link href="/"><strong>Projector</strong></Link>
            <nav className="nav">
              <Link className="button secondary" href="/">Home</Link>
              <a className="button secondary" href="https://vercel.com" target="_blank" rel="noreferrer">Deploy</a>
            </nav>
          </header>
          {children}
          <footer className="footer">
            Built for demo purposes. Data is stored in your browser only.
          </footer>
        </div>
      </body>
    </html>
  );
}
