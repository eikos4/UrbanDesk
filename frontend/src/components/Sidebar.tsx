import { LogOut } from 'lucide-react'

import { NavLink, useNavigate } from 'react-router-dom'

import { getNavForRole, getRoleLabel } from '../config/navigation'

import { useAuth } from '../context/AuthContext'

import { Logo } from './Logo'



const inactiveNavClass =

  'text-domo-deepblue/80 hover:text-domo-deepblue hover:bg-domo-cobalt/10 dark:text-domo-softwhite/75 dark:hover:text-domo-softwhite dark:hover:bg-white/8'



const activeNavClass = 'bg-domo-cobalt text-white shadow-sm'



export function Sidebar() {

  const { user, logout } = useAuth()

  const navigate = useNavigate()

  const navItems = user ? getNavForRole(user.role) : []



  const handleLogout = () => {

    logout()

    navigate('/')

  }



  return (

    <aside className="hidden lg:flex flex-col w-64 shrink-0 glass-panel m-4 mr-0 p-4">

      <div className="mb-6">

        <Logo to="/app" />

      </div>

      <nav className="flex-1 space-y-1">

        {navItems.map(({ to, icon: Icon, label, end }) => (

          <NavLink

            key={to}

            to={to}

            end={end ?? to === '/app'}

            className={({ isActive }) =>

              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${

                isActive ? activeNavClass : inactiveNavClass

              }`

            }

          >

            {({ isActive }) => (

              <>

                <Icon

                  className={`w-5 h-5 shrink-0 ${isActive ? 'text-white' : 'dark:text-domo-cobalt'}`}

                />

                {label}

              </>

            )}

          </NavLink>

        ))}

      </nav>

      <div className="mt-auto pt-4 border-t border-domo-black/8 dark:border-white/10">

        <div className="px-2 py-2">

          <p className="text-xs font-semibold text-domo-black dark:text-domo-softwhite/90">

            {user ? getRoleLabel(user.role) : ''}

          </p>

          <p className="text-sm font-medium truncate text-domo-black dark:text-domo-softwhite">{user?.name}</p>

          <p className="text-xs text-domo-black/70 dark:text-domo-softwhite/55 truncate mt-0.5">{user?.community}</p>

        </div>

        <button

          type="button"

          onClick={handleLogout}

          className="mt-2 w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm text-domo-deepblue/70 dark:text-domo-softwhite/70 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-500/5"

        >

          <LogOut className="w-5 h-5 shrink-0 dark:text-domo-cobalt" />

          Cerrar sesión

        </button>

      </div>

    </aside>

  )

}


