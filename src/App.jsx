
import { useState } from 'react'
import { useAuth } from './contexts/AuthContext'

import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Cashier from './pages/Cashier'
import Products from './pages/Products'
import Members from './pages/Members'
import Transactions from './pages/Transactions'
import SettingsPage from './pages/Settings'

import {
  Store,
  LayoutDashboard,
  ShoppingCart,
  Package,
  Users,
  Receipt,
  Settings,
  LogOut,
  ShieldAlert
} from 'lucide-react'

export default function App() {
  const { user, profile, loading, logout } = useAuth()

  const [activePage, setActivePage] = useState('')

  // Menunggu autentikasi
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Memuat POSKASIR CLOUD...
      </div>
    )
  }

  // Belum login
  if (!user) {
    return <Login />
  }

  // Profil belum ditemukan
  if (!profile) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
        <ShieldAlert size={48} className="text-red-500 mb-4" />

        <h2 className="text-xl font-bold">
          Profil pengguna tidak ditemukan
        </h2>

        <p className="text-slate-500 text-sm mt-2">
          Pastikan akun sudah terdaftar di tabel azzura_profiles.
        </p>

        <button
          onClick={logout}
          className="mt-5 bg-red-600 text-white px-5 py-3 rounded-xl"
        >
          Keluar
        </button>
      </div>
    )
  }

  const role = profile.role

  // Validasi role
  if (!['owner', 'cashier'].includes(role)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <ShieldAlert size={45} className="mx-auto text-red-500" />

          <h2 className="font-bold text-xl mt-3">
            Akses Ditolak
          </h2>

          <p className="text-slate-500 mt-2">
            Role pengguna tidak valid.
          </p>

          <button
            onClick={logout}
            className="mt-4 bg-red-600 text-white px-5 py-2 rounded-xl"
          >
            Keluar
          </button>
        </div>
      </div>
    )
  }

  // Menu Owner
  const ownerNavigation = [
    [LayoutDashboard, 'Dashboard', 'dashboard'],
    [ShoppingCart, 'Kasir', 'cashier'],
    [Package, 'Produk', 'products'],
    [Users, 'Member', 'members'],
    [Receipt, 'Transaksi', 'transactions'],
    [Settings, 'Pengaturan', 'settings']
  ]

  // Menu Kasir
  const cashierNavigation = [
    [ShoppingCart, 'Kasir', 'cashier']
  ]

  const navigation =
    role === 'owner'
      ? ownerNavigation
      : cashierNavigation

  const defaultPage =
    role === 'owner' ? 'dashboard' : 'cashier'

  const selectedPage = navigation.some(
    item => item[2] === activePage
  )
    ? activePage
    : defaultPage

  // Komponen halaman
  const pages = {
    dashboard: <Dashboard />,
    cashier: <Cashier />,
    products: <Products />,
    members: <Members />,
    transactions: <Transactions />,
    settings: <SettingsPage />  }

  async function handleLogout() {
    const { error } = await logout()

    if (error) {
      alert('Gagal keluar: ' + error.message)
    }
  }

  return (
    <div className="min-h-screen bg-[#F4F6F5]">

      {/* HEADER */}
      <header className="sticky top-0 z-30 bg-gradient-to-r from-[#1B7A3D] to-[#27994e] text-white p-4 shadow-md">

        <div className="max-w-7xl mx-auto flex justify-between items-center">

          <div className="flex gap-3 items-center">

            <div className="bg-white text-green-700 p-2 rounded-xl">
              <Store size={25} />
            </div>

            <div>
              <h1 className="font-black">
                POSKASIR CLOUD
              </h1>

              <p className="text-xs text-green-100">
                {profile.full_name || user.email}
              </p>
            </div>

          </div>

          <div className="flex items-center gap-3">

            <span className="hidden sm:block text-xs bg-white/20 px-3 py-2 rounded-lg font-bold">
              {role === 'owner' ? 'OWNER' : 'KASIR'}
            </span>

            <button
              onClick={handleLogout}
              className="bg-red-500 hover:bg-red-600 rounded-xl px-3 py-2 flex gap-2 text-xs font-bold"
            >
              <LogOut size={16} />
              Keluar
            </button>

          </div>

        </div>
      </header>

      {/* CONTENT */}
      <div className="max-w-7xl mx-auto flex">

        {/* SIDEBAR */}
        <aside className="hidden md:block w-60 shrink-0 min-h-[calc(100vh-72px)] bg-white border-r p-4">

          <p className="text-xs font-bold text-slate-400 mb-4 px-3">
            MENU UTAMA
          </p>

          <nav className="space-y-2">

            {navigation.map(([Icon, label, page]) => (

              <button
                key={page}
                onClick={() => setActivePage(page)}
                className={`w-full flex items-center gap-3 p-3 rounded-xl text-sm font-semibold transition ${
                  selectedPage === page
                    ? 'bg-green-50 text-green-700'
                    : 'text-slate-600 hover:bg-green-50 hover:text-green-700'
                }`}
              >
                <Icon size={18} />
                {label}
              </button>

            ))}

          </nav>

        </aside>

        {/* MAIN */}
        <main className="flex-1 min-w-0 p-4 md:p-6 pb-8">

          {pages[selectedPage]}

        </main>

      </div>

      {/* MOBILE NAVIGATION */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t shadow-lg flex justify-around p-2">

        {navigation.slice(0, 4).map(([Icon, label, page]) => (

          <button
            key={page}
            onClick={() => setActivePage(page)}
            className={`flex flex-col items-center gap-1 p-2 text-xs ${
              selectedPage === page
                ? 'text-green-700 font-bold'
                : 'text-slate-500'
            }`}
          >
            <Icon size={21} />
            {label}
          </button>

        ))}

      </nav>

    </div>
  )
}
