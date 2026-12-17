POSKASIR CLOUD - PATCH LANJUTAN
Database CSV menunjukkan tabel azzura_profiles, azzura_branches, azzura_products, azzura_branch_stock, azzura_sales, azzura_sale_items.

1. Backup proyek StackBlitz dan .env.
2. Replace file halaman di src/pages dengan versi dari ZIP ini.
3. Pastikan package.json memuat @supabase/supabase-js dan lucide-react; jalankan npm install.
4. .env harus berisi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY. Jangan gunakan service_role key di browser.
5. Review supabase/sql/azzura_checkout.sql, lalu jalankan di Supabase SQL Editor untuk mengaktifkan checkout + pengurangan stok dalam satu transaksi database.
6. Akun Supabase Auth harus punya profil azzura_profiles dengan id sama, role owner/cashier, dan branch_id yang sesuai.
7. Tes dulu dengan data uji sebelum transaksi riil.

Produk, dashboard, riwayat, dan kasir membaca tabel berdasarkan CSV. Checkout bergantung pada SQL function yang disediakan. Modul Member masih placeholder karena tabel member tidak muncul di skema yang diekspor. Jalankan npm run build; jika error, kirim screenshot terminal.
