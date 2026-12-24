import { Link, Outlet, useLocation } from 'react-router-dom'
import { SearchBar } from '../components/SearchBar'

export function Layout() {
  const { pathname } = useLocation()
  const home = pathname === '/'
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-line bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center gap-4 px-4 py-3">
          <Link to="/" className="flex shrink-0 items-center gap-2 font-semibold tracking-tight">
            <Logo />
            ChainScope
          </Link>
          {!home && (
            <div className="ml-auto w-full max-w-md">
              <SearchBar compact />
            </div>
          )}
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
        <Outlet />
      </main>
      <footer className="border-t border-line py-6 text-center text-sm text-muted">
        ChainScope reads public Solana data only. It never asks for keys and never moves funds.
      </footer>
    </div>
  )
}

function Logo() {
  return (
    <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden>
      <rect width="32" height="32" rx="8" fill="var(--color-brand)" />
      <circle cx="14" cy="14" r="7" fill="none" stroke="#fff" strokeWidth="3" />
      <path d="M19 19l6 6" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}
