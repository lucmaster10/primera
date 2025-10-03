import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';

const navLinkClass = (currentPath, target) =>
  currentPath === target ? 'nav-link nav-link-active' : 'nav-link';

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const router = useRouter();

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-inner">
          <Link href="/" className="brand">
            Chambex
          </Link>
          <nav className="nav-links">
            <Link href="/jobs" className={navLinkClass(router.pathname, '/jobs')}>
              Find Jobs
            </Link>
            {user && user.role === 'employer' && (
              <Link href="/dashboard" className={navLinkClass(router.pathname, '/dashboard')}>
                Employer Dashboard
              </Link>
            )}
            {user && user.role === 'jobseeker' && (
              <Link href="/dashboard" className={navLinkClass(router.pathname, '/dashboard')}>
                My Applications
              </Link>
            )}
            {user ? (
              <div className="nav-auth">
                <Link href={`/profile/${user.id}`} className="nav-link">
                  {user.name || 'Profile'}
                </Link>
                <button type="button" onClick={logout} className="primary-button">
                  Logout
                </button>
              </div>
            ) : (
              <Link href="/auth" className="primary-button">
                Login / Sign up
              </Link>
            )}
          </nav>
        </div>
      </header>
      <main className="app-main">{children}</main>
      <footer className="app-footer">
        <div className="footer-inner">
          <span>© {new Date().getFullYear()} Chambex. Connecting talent with opportunity.</span>
          <span>Demo job marketplace built with Next.js.</span>
        </div>
      </footer>
    </div>
  );
}
