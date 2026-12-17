import { Users } from 'lucide-react'
export default function Members() {
  return <div className="space-y-4"><div><p className="text-sm font-bold text-green-700">PELANGGAN</p><h2 className="text-3xl font-black mt-1">Member</h2><p className="text-slate-500">Data pelanggan dan program member</p></div><div className="bg-white border rounded-2xl p-8 text-center"><Users size={40} className="mx-auto text-green-700"/><h3 className="font-bold mt-3">Modul member</h3><p className="text-sm text-slate-500 mt-2">Belum terhubung karena tabel member belum terlihat di daftar tabel Supabase yang dikirim.</p></div></div>
}
