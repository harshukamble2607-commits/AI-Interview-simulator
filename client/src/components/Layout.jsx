import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Menu, X, LogOut, User, Settings, Home, Briefcase, History, BarChart2 } from 'lucide-react'
import { useState } from 'react'

export function Layout() {
  const { user, logout, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: Home },
    { name: 'Interviews', href: '/interviews', icon: Briefcase },
    { name: 'History', href: '/history', icon: History },
    { name: 'Analytics', href: '/analytics', icon: BarChart2 },
  ]

  return (
    <div className="min-h-screen bg-dark-50 dark:bg-dark-950">
      <header className="bg-white dark:bg-dark-900 border-b border-dark-200 dark:border-dark-800 sticky top-0 z-50">
        <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" aria-label="Global">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center">
              <NavLink to="/dashboard" className="flex items-center space-x-2" aria-label="AI Interview Simulator Home">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-600">
                  <Briefcase className="h-5 w-5 text-white" />
                </div>
                <span className="text-xl font-bold text-dark-900 dark:text-white">AI Interview Simulator</span>
              </NavLink>
            </div>

            <div className="hidden md:flex md:items-center md:space-x-1">
              {navigation.map((item) => (
                <NavLink
                  key={item.name}
                  to={item.href}
                  className={({ isActive }) =>
                    `flex items-center space-x-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300'
                        : 'text-dark-600 hover:bg-dark-100 dark:text-dark-300 dark:hover:bg-dark-800'
                    }`
                  }
                >
                  <item.icon className="h-4 w-4" aria-hidden="true" />
                  <span>{item.name}</span>
                </NavLink>
              ))}
            </div>

            <div className="hidden md:flex md:items-center md:space-x-4">
              {isAuthenticated ? (
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center space-x-2 rounded-lg px-3 py-2 text-sm font-medium text-dark-600 hover:bg-dark-100 dark:text-dark-300 dark:hover:bg-dark-800 transition-colors"
                    aria-expanded={userMenuOpen}
                    aria-haspopup="true"
                  >
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300">
                      <User className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <span className="hidden lg:block">{user?.name}</span>
                  </button>
                  {userMenuOpen && (
                    <div className="absolute right-0 mt-2 w-48 origin-top-right rounded-md bg-white dark:bg-dark-800 py-1 shadow-lg ring-1 ring-black ring-opacity-5 dark:ring-white/10 focus:outline-none">
                      <NavLink
                        to="/profile"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center space-x-2 px-4 py-2 text-sm text-dark-700 dark:text-dark-300 hover:bg-dark-100 dark:hover:bg-dark-700"
                      >
                        <User className="h-4 w-4" aria-hidden="true" />
                        <span>Profile</span>
                      </NavLink>
                      <NavLink
                        to="/settings"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center space-x-2 px-4 py-2 text-sm text-dark-700 dark:text-dark-300 hover:bg-dark-100 dark:hover:bg-dark-700"
                      >
                        <Settings className="h-4 w-4" aria-hidden="true" />
                        <span>Settings</span>
                      </NavLink>
                      <hr className="my-1 border-dark-200 dark:border-dark-700" />
                      <button
                        onClick={handleLogout}
                        className="flex w-full items-center space-x-2 px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-dark-100 dark:hover:bg-dark-700"
                      >
                        <LogOut className="h-4 w-4" aria-hidden="true" />
                        <span>Sign out</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center space-x-3">
                  <NavLink to="/login" className="btn-ghost text-sm">
                    Sign in
                  </NavLink>
                  <NavLink to="/register" className="btn-primary text-sm">
                    Get Started
                  </NavLink>
                </div>
              )}
            </div>

            <div className="flex md:hidden">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="inline-flex items-center justify-center rounded-lg p-2 text-dark-600 hover:bg-dark-100 dark:text-dark-300 dark:hover:bg-dark-800"
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-menu"
                aria-label="Toggle navigation menu"
              >
                {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </nav>

        {mobileMenuOpen && (
          <div className="md:hidden" id="mobile-menu">
            <div className="space-y-1 px-4 pb-4">
              {navigation.map((item) => (
                <NavLink
                  key={item.name}
                  to={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center space-x-3 rounded-lg px-3 py-2.5 text-base font-medium ${
                      isActive
                        ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300'
                        : 'text-dark-600 hover:bg-dark-100 dark:text-dark-300 dark:hover:bg-dark-800'
                    }`
                  }
                >
                  <item.icon className="h-5 w-5" aria-hidden="true" />
                  <span>{item.name}</span>
                </NavLink>
              ))}
              {isAuthenticated ? (
                <div className="pt-4 border-t border-dark-200 dark:border-dark-700">
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center space-x-3 rounded-lg px-3 py-2.5 text-base font-medium text-red-600 dark:text-red-400 hover:bg-dark-100 dark:hover:bg-dark-800"
                  >
                    <LogOut className="h-5 w-5" aria-hidden="true" />
                    <span>Sign out</span>
                  </button>
                </div>
              ) : (
                <div className="pt-4 space-y-2 border-t border-dark-200 dark:border-dark-700">
                  <NavLink to="/login" onClick={() => setMobileMenuOpen(false)} className="btn-secondary w-full justify-center">
                    Sign in
                  </NavLink>
                  <NavLink to="/register" onClick={() => setMobileMenuOpen(false)} className="btn-primary w-full justify-center">
                    Get Started
                  </NavLink>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>

      <footer className="border-t border-dark-200 dark:border-dark-800 py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center text-sm text-dark-500 dark:text-dark-400">
          <p>AI Interview Simulator &copy; {new Date().getFullYear()}</p>
        </div>
      </footer>
    </div>
  )
}