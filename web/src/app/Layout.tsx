import { Link, Outlet, useLocation } from 'react-router-dom'
import { SearchBar } from '../components/SearchBar'
import { NightSky } from '../components/scenery/NightSky'
import { Skyline } from '../components/scenery/Skyline'
import { BlockIcon } from '../components/scenery/Pixel'
import { ErrorBoundary } from './ErrorBoundary'

export function Layout() {
  const { pathname } = useLocation()
  const home = pathname === '/'
  return (
    <div className="relative flex min-h-screen flex-col">
      <NightSky />
      <header className="mx-auto w-full max-w-5xl px-4 pt-5">
        <div className="panel flex items-center gap-3 overflow-hidden bg-lilac px-4 py-2.5">
          <Link to="/" className="flex shrink-0 items-center gap-2.5">
            <BlockIcon size={3} />
            <span className="text-xl font-extrabold tracking-tight">ChainScope</span>
          </Link>
          <span className="hidden font-mono text-xs font-bold text-muted sm:inline">chainscope{pathname === '/' ? '/' : pathname}</span>
          {!home && (
            <div className="ml-auto w-full max-w-sm">
              <SearchBar compact />
            </div>
          )}
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10">
        <ErrorBoundary key={pathname}>
          <Outlet />
        </ErrorBoundary>
      </main>
      <footer className="mt-10">
        <p className="label px-4 pb-4 text-center text-lilac">
          Public chain data only · never asks for keys · never moves funds
        </p>
        <Skyline />
      </footer>
    </div>
  )
}
