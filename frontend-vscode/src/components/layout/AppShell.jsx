import {
  BriefcaseBusiness,
  ClipboardList,
  ChevronDown,
  FileText,
  GraduationCap,
  Building2,
  LayoutDashboard,
  LogOut,
  Menu,
  UsersRound,
  UserRound,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../app/providers/useAuth.js'
import { getRoleHomePath, USER_ROLES } from '../../constants/roles.js'

const ROLE_LABELS = {
  [USER_ROLES.STUDENT]: 'Student',
  [USER_ROLES.RECRUITER]: 'Recruiter',
  [USER_ROLES.ADMIN]: 'Administrator',
}

const ROLE_NAVIGATION = {
  [USER_ROLES.STUDENT]: [
    { label: 'Overview', href: '/student', icon: LayoutDashboard },
    { label: 'My profile', href: '/student/profile', icon: UserRound },
    { label: 'Placement drives', href: '/student/drives', icon: BriefcaseBusiness },
    { label: 'Applications', href: '/student/applications', icon: FileText },
  ],
  [USER_ROLES.RECRUITER]: [
    { label: 'Overview', href: '/recruiter', icon: LayoutDashboard },
    { label: 'Company profile', href: '/recruiter/company', icon: Building2 },
    { label: 'Placement drives', href: '/recruiter/drives', icon: BriefcaseBusiness },
  ],
  [USER_ROLES.ADMIN]: [
    { label: 'Overview', href: '/admin', icon: LayoutDashboard },
    { label: 'Students', href: '/admin/students', icon: GraduationCap },
    { label: 'Recruiters', href: '/admin/recruiters', icon: UsersRound },
    { label: 'Companies', href: '/admin/companies', icon: Building2 },
    { label: 'Placement drives', href: '/admin/drives', icon: BriefcaseBusiness },
    { label: 'Placement records', href: '/admin/placements', icon: ClipboardList },
  ],
}

function getBreadcrumb(pathname, role) {
  const homePath = getRoleHomePath(role)
  if (!homePath || pathname === homePath) {
    return ['Overview']
  }

  const parts = pathname
    .split('/')
    .filter(Boolean)
    .slice(1)

  return ['Overview', ...parts.map((part) =>
    part.replace(/-/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase()),
  )]
}

export function AppShell() {
  const { isAuthenticated, logout, restoreError, retrySessionRestore, user } =
    useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const roleHome = getRoleHomePath(user?.role)
  const breadcrumbs = getBreadcrumb(location.pathname, user?.role)

  const handleLogout = () => {
    logout()
    setMobileNavOpen(false)
    navigate('/login', { replace: true })
  }

  const closeNav = () => setMobileNavOpen(false)

  if (!isAuthenticated || !roleHome) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900">
        <header className="border-b border-slate-200/80 bg-white">
          <div className="mx-auto flex h-[4.25rem] max-w-7xl items-center px-5 sm:px-8">
            <Link to="/" className="inline-flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-xl bg-blue-700 text-white shadow-sm shadow-blue-900/20">
                <GraduationCap className="size-5" aria-hidden="true" />
              </span>
              <span className="text-lg font-bold tracking-tight text-slate-950">
                PlaceTrack
              </span>
            </Link>
            <Link
              to="/login"
              className="ml-auto rounded-lg px-3 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              Sign in
            </Link>
          </div>
        </header>
        {restoreError ? (
          <div className="mx-auto max-w-7xl px-5 pt-4 sm:px-8">
            <div className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950 sm:flex-row sm:items-center sm:justify-between">
              <p role="alert">
                We couldn’t restore your session. {restoreError}
              </p>
              <button
                type="button"
                onClick={retrySessionRestore}
                className="shrink-0 font-semibold text-amber-900 underline decoration-amber-400 underline-offset-4 hover:text-amber-700"
              >
                Retry session restore
              </button>
            </div>
          </div>
        ) : null}
        <main>
          <Outlet />
        </main>
      </div>
    )
  }

  const displayName = user.email?.split('@')[0] || 'Account'
  const roleLabel = ROLE_LABELS[user.role] || 'Member'
  const navigationItems = ROLE_NAVIGATION[user.role] || []

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {mobileNavOpen ? (
        <button
          type="button"
          aria-label="Close navigation"
          className="fixed inset-0 z-30 bg-slate-950/40 lg:hidden"
          onClick={closeNav}
        />
      ) : null}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[17rem] flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:translate-x-0 ${
          mobileNavOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Main navigation"
      >
        <div className="flex h-[4.5rem] items-center justify-between border-b border-slate-100 px-6">
          <Link to={roleHome} onClick={closeNav} className="inline-flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded-xl bg-blue-700 text-white shadow-sm shadow-blue-900/20">
              <GraduationCap className="size-5" aria-hidden="true" />
            </span>
            <span className="text-lg font-bold tracking-tight text-slate-950">
              PlaceTrack
            </span>
          </Link>
          <button
            type="button"
            onClick={closeNav}
            className="grid size-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 lg:hidden"
            aria-label="Close menu"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <div className="px-4 pt-6">
          <p className="px-3 text-[11px] font-bold uppercase tracking-[0.17em] text-slate-400">
            Workspace
          </p>
          <nav className="mt-3 space-y-1">
            {navigationItems.map(({ label, href, icon: Icon }) => (
              <NavLink
                key={href}
                to={href}
                onClick={closeNav}
                end={href === roleHome}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-blue-50 text-blue-800'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'
                  }`
                }
              >
                <Icon className="size-[18px]" aria-hidden="true" />
                {label}
              </NavLink>
            ))}
          </nav>
          <p className="px-3 pt-7 text-[11px] font-bold uppercase tracking-[0.17em] text-slate-400">
            Your account
          </p>
          <div className="mt-3 flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-blue-100 text-sm font-bold text-blue-800">
              {displayName.charAt(0).toUpperCase()}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold text-slate-800">
                {displayName}
              </span>
              <span className="mt-0.5 block text-xs text-slate-500">
                {roleLabel}
              </span>
            </span>
          </div>
        </div>

        <div className="mt-auto border-t border-slate-100 px-4 py-4">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-red-50 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <LogOut className="size-[18px]" aria-hidden="true" />
            Sign out
          </button>
        </div>
      </aside>

      <div className="min-h-screen lg:pl-[17rem]">
        <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur">
          <div className="flex h-[4.5rem] items-center gap-4 px-4 sm:px-7">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="grid size-10 shrink-0 place-items-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="size-5" aria-hidden="true" />
            </button>
            <div className="hidden items-center gap-2 text-sm sm:flex" aria-label="Breadcrumb">
              <span className="text-slate-400">{roleLabel}</span>
              {breadcrumbs.map((crumb, index) => (
                <span key={`${crumb}-${index}`} className="flex items-center gap-2">
                  <span className="text-slate-300">/</span>
                  <span
                    className={
                      index === breadcrumbs.length - 1
                        ? 'font-semibold text-slate-800'
                        : 'text-slate-500'
                    }
                  >
                    {crumb}
                  </span>
                </span>
              ))}
            </div>
            <span className="text-base font-bold tracking-tight text-slate-950 sm:hidden">
              PlaceTrack
            </span>

            <details className="group relative ml-auto">
              <summary className="flex cursor-pointer list-none items-center gap-2 rounded-xl py-1 pl-1 pr-2 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 [&::-webkit-details-marker]:hidden">
                <span className="grid size-9 place-items-center rounded-full bg-blue-100 text-sm font-bold text-blue-800">
                  {displayName.charAt(0).toUpperCase()}
                </span>
                <span className="hidden text-left sm:block">
                  <span className="block max-w-36 truncate text-sm font-semibold text-slate-800">
                    {displayName}
                  </span>
                  <span className="block text-xs text-slate-500">{roleLabel}</span>
                </span>
                <ChevronDown className="size-4 text-slate-400 transition group-open:rotate-180" aria-hidden="true" />
              </summary>
              <div className="absolute right-0 top-full z-30 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-2 shadow-xl shadow-slate-900/10">
                <div className="border-b border-slate-100 px-3 py-2.5">
                  <p className="truncate text-sm font-semibold text-slate-900">{displayName}</p>
                  <p className="mt-0.5 truncate text-xs text-slate-500">{user.email}</p>
                </div>
                <div className="px-3 py-2 text-xs font-medium text-slate-500">
                  Signed in as {roleLabel}
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
                >
                  <LogOut className="size-4" aria-hidden="true" />
                  Sign out
                </button>
              </div>
            </details>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] px-4 py-7 sm:px-7 sm:py-9">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
