import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { Store, Eye, EyeOff, ShieldCheck } from 'lucide-react'

export default function Login() {
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { error } = await login(email.trim(), password)
      if (error) setError('Login gagal. Periksa email dan kata sandi, lalu coba lagi.')
    } catch {
      setError('Tidak dapat menghubungi server. Periksa koneksi dan konfigurasi Supabase.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-green-50 via-white to-emerald-100">
      <section className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-green-100 p-7 sm:p-9">
        <div className="w-14 h-14 rounded-2xl bg-green-700 text-white flex items-center justify-center mx-auto">
          <Store size={28}/>
        </div>
        <h1 className="text-2xl font-black text-center mt-4 text-slate-900">POSKASIR CLOUD</h1>
        <p className="text-center text-sm text-slate-500 mt-1">Azzura Kosmetik · Login Owner & Kasir</p>
        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <label className="block text-sm font-semibold text-slate-700">Email akun
            <input required type="email" autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} className="mt-2 w-full border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-green-600" placeholder="nama@email.com"/>
          </label>
          <label className="block text-sm font-semibold text-slate-700">Kata sandi
            <div className="relative mt-2">
              <input required type={showPassword?'text':'password'} autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} className="w-full border rounded-xl px-4 py-3 pr-12 outline-none focus:ring-2 focus:ring-green-600" placeholder="Masukkan kata sandi"/>
              <button type="button" onClick={()=>setShowPassword(v=>!v)} className="absolute right-3 top-3 text-slate-500" aria-label="Tampilkan kata sandi">{showPassword?<EyeOff size={20}/>:<Eye size={20}/>}</button>
            </div>
          </label>
          {error && <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-100 rounded-xl p-3">{error}</p>}
          <button disabled={loading} className="w-full rounded-xl bg-green-700 hover:bg-green-800 disabled:opacity-60 text-white font-bold py-3.5">
            {loading?'Sedang masuk…':'Masuk ke aplikasi'}
          </button>
        </form>
        <p className="text-xs text-slate-500 text-center mt-6 flex gap-2 justify-center items-center"><ShieldCheck size={15}/> Akses berdasarkan role dan cabang akun Anda</p>
      </section>
    </main>
  )
}
