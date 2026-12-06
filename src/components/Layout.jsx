import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Car, CarFront, CalendarCheck, Bell, LogOut, RefreshCw, Settings, ChevronDown, User, LogIn, UserPlus } from 'lucide-react'
import ThemeToggle from './ThemeToggle'
import ReturnReminderPopups from './ReturnReminderPopups'
import { useAuth } from '../context/AuthContext'
import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import { subscribe } from '../lib/realtime'
import { playChime, soundEnabled } from '../lib/sound'

// Last unread count seen for this account; kept outside the component so moving between pages doesn't chime again.
let lastUnread = { profileId: null, count: null }

const navPillStyle = ({ isActive }) => ({
  background: isActive ? 'var(--gradient-primary)' : 'var(--bg-surface-2)',
  color: isActive ? 'white' : 'var(--text-muted)',
})

function UnreadBadge({ count, inline = false }) {
  if (!count) return null
  return (
    <span
      aria-hidden="true"
      className={`${inline ? 'absolute -top-1 -right-2' : 'absolute -top-1 -right-1'} min-w-4 h-4 px-1 rounded-full flex items-center justify-center text-[10px] font-bold text-white`}
      style={{ background: 'var(--danger)' }}
    >
      {count > 99 ? '99+' : count}
    </span>
  )
}

export default function Layout({ children, bare = false }) {
  const { profile, signOut } = useAuth()
  const navigate = useNavigate()
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const [now, setNow] = useState(new Date())
  const [unreadNotifications, setUnreadNotifications] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    if (!profile?.id) {
      setUnreadNotifications(0)
      return
    }

    let active = true
    async function loadUnreadNotifications() {
      try {
        const { count = 0 } = await api.get('/notifications/unread-count')
        if (!active) return
        setUnreadNotifications(count)
        // Chime when a new notification arrives (not for ones already there on sign-in).
        const previous = lastUnread.profileId === profile.id ? lastUnread.count : null
        if (previous !== null && count > previous && soundEnabled()) playChime()
        lastUnread = { profileId: profile.id, count }
      } catch (error) {
        console.error('Unable to load unread notification count:', error.message)
      }
    }

    loadUnreadNotifications()
    const unsubscribe = subscribe('notifications', loadUnreadNotifications)

    return () => {
      active = false
      unsubscribe()
    }
  }, [profile?.id])

  async function handleSignOut() {
    setProfileMenuOpen(false)
    await signOut()
    navigate('/login')
  }

  // The account panel is shared by the desktop header and the phone tab bar; only its position differs.
  function renderProfilePanel(positionClass) {
    return (
      <div className={`absolute ${positionClass} w-64 card p-2 z-50 shadow-xl`}>
        <div className="px-3 py-2 border-b" style={{ borderColor: 'var(--border-soft)' }}>
          <p className="font-semibold">{profile?.full_name ?? 'Customer'}</p>
          <p className="text-sm break-all" style={{ color: 'var(--text-muted)' }}>{profile?.email}</p>
        </div>
        <button onClick={() => { setProfileMenuOpen(false); navigate('/settings') }} className="w-full flex items-center gap-3 px-3 py-2.5 text-left text-sm btn-ghost mt-2"><Settings size={16} /> Settings</button>
        <button onClick={handleSignOut} className="w-full flex items-center gap-3 px-3 py-2.5 text-left text-sm" style={{ color: 'var(--danger)' }}><LogOut size={16} /> Sign out</button>
      </div>
    )
  }

  return (
    // Full-height shell: the header and bottom tabs stay in place; only the content area scrolls.
    <div className="h-dvh flex flex-col app-shell overflow-hidden">
      <header className="customer-header galaxy-bg relative z-30 shrink-0 flex items-center justify-between gap-2 px-3 py-3 sm:px-5 sm:py-4" style={{ borderBottom: '1px solid var(--border-soft)' }}>
        <div className="flex items-center gap-2 min-w-0">
          <div className="pardz-logo w-8 h-8 shrink-0 rounded-lg flex items-center justify-center text-white" aria-label="Pardz Car Rental"><CarFront size={18} /></div>
          <div className="min-w-0">
            <p className="font-display font-semibold leading-none text-sm">WheelSync</p>
            <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>Pardz Car Rental</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-3">
          <div className="hidden lg:block text-right leading-tight">
            <p className="text-sm font-semibold">{now.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</p>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{now.toLocaleTimeString('en-US', { hour12: true })}</p>
          </div>

          <button onClick={() => window.location.reload()} className="btn-ghost p-2" aria-label="Refresh page" title="Refresh page"><RefreshCw size={16} /></button>

          {profile && (
            <NavLink
              to="/notifications"
              className="btn-ghost p-2 relative"
              aria-label={unreadNotifications ? `Open notifications, ${unreadNotifications} unread` : 'Open notifications'}
              title={unreadNotifications ? `${unreadNotifications} unread notifications` : 'Notifications'}
            >
              <Bell size={16} />
              <UnreadBadge count={unreadNotifications} inline />
            </NavLink>
          )}

          <ThemeToggle />

          {/* Desktop only: on phones, sign in / account live in the bottom tab bar */}
          {profile ? (
            <div className="relative hidden sm:block">
              <button onClick={() => setProfileMenuOpen((open) => !open)} className="flex items-center gap-2 rounded-xl px-2 py-1.5" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-soft)' }} aria-label="Open account menu" aria-expanded={profileMenuOpen}>
                <div className="pardz-logo w-8 h-8 rounded-lg flex items-center justify-center text-white font-semibold">{profile?.full_name?.[0]?.toUpperCase() ?? 'C'}</div>
                <div className="leading-tight text-left"><p className="text-sm font-semibold">{profile?.full_name?.split(' ')[0] ?? 'Customer'}</p><p className="text-xs" style={{ color: 'var(--text-muted)' }}>Customer</p></div>
                <ChevronDown size={15} />
              </button>
              {profileMenuOpen && renderProfilePanel('right-0 top-full mt-2')}
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link to="/login" className="btn-ghost px-3 py-2 text-sm">Sign in</Link>
              <Link to="/signup" className="btn-primary px-3 py-2 text-sm">Create account</Link>
            </div>
          )}
        </div>
      </header>

      {/* Desktop tab row */}
      <nav className="hidden sm:flex relative z-20 shrink-0 flex-row gap-2 px-5 py-3 border-b" style={{ borderColor: 'var(--border-soft)' }}>
        <NavLink to="/" end className="px-3 py-1.5 rounded-full text-sm font-medium" style={navPillStyle}>
          <span className="flex items-center gap-1.5"><Car size={15} /> Browse vehicles</span>
        </NavLink>
        {profile && <NavLink to="/bookings" className="px-3 py-1.5 rounded-full text-sm font-medium" style={navPillStyle}>
          <span className="flex items-center gap-1.5"><CalendarCheck size={15} /> My bookings</span>
        </NavLink>}
        {profile && <NavLink to="/notifications" className="px-3 py-1.5 rounded-full text-sm font-medium" style={navPillStyle}>
          <span className="flex items-center gap-1.5"><Bell size={15} /> Notifications</span>
        </NavLink>}
        {profile && <span className="ml-auto text-sm self-center" style={{ color: 'var(--text-muted)' }}>Hi, {profile.full_name?.split(' ')[0]}</span>}
      </nav>

      <div className="flex-1 min-h-0 mt-3 sm:mt-3 overflow-y-auto flex flex-col">
        <main className={bare ? 'flex flex-1 w-full min-w-0 min-h-0' : 'flex-1 p-4 sm:p-5 max-w-5xl w-full mx-auto min-w-0'}>{children}</main>
      </div>

      {/* Phone bottom tab bar: thumb-friendly, always visible, respects the iPhone home indicator */}
      <nav
        className="sm:hidden relative z-20 shrink-0 flex items-stretch border-t px-1 pt-1 pb-[max(0.35rem,env(safe-area-inset-bottom))]"
        style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-soft)' }}
        aria-label="Main navigation"
      >
        <TabLink to="/" end icon={Car} label="Vehicles" />
        {profile ? (
          <>
            <TabLink to="/bookings" icon={CalendarCheck} label="Bookings" />
            <TabLink to="/notifications" icon={Bell} label="Alerts" badge={unreadNotifications} />
            <div className="relative flex-1 flex justify-center">
              <button
                onClick={() => setProfileMenuOpen((open) => !open)}
                aria-label="Open account menu"
                aria-expanded={profileMenuOpen}
                className="flex flex-col items-center gap-0.5 py-1 px-2 text-[11px] font-medium"
                style={{ color: profileMenuOpen ? 'var(--nebula-3)' : 'var(--text-muted)' }}
              >
                <span className="pardz-logo w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-semibold">{profile?.full_name?.[0]?.toUpperCase() ?? 'C'}</span>
                Account
              </button>
              {profileMenuOpen && renderProfilePanel('right-0 bottom-full mb-2')}
            </div>
          </>
        ) : (
          <>
            <TabLink to="/login" icon={LogIn} label="Sign in" />
            <TabLink to="/signup" icon={UserPlus} label="Sign up" />
          </>
        )}
      </nav>

      {profile?.id && <ReturnReminderPopups />}
    </div>
  )
}

function TabLink({ to, end = false, icon: Icon, label, badge = 0 }) {
  return (
    <NavLink to={to} end={end} className="relative flex-1 flex flex-col items-center gap-0.5 py-1 text-[11px] font-medium min-w-0">
      {({ isActive }) => (
        <>
          <span
            className="relative flex items-center justify-center w-12 h-7 rounded-full"
            style={{ background: isActive ? 'var(--gradient-primary)' : 'transparent', color: isActive ? 'white' : 'var(--text-muted)' }}
          >
            <Icon size={18} />
            <UnreadBadge count={badge} inline />
          </span>
          <span className="truncate" style={{ color: isActive ? 'var(--nebula-3)' : 'var(--text-muted)' }}>{label}</span>
        </>
      )}
    </NavLink>
  )
}
