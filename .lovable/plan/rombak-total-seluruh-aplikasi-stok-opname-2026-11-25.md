# Rombak total seluruh aplikasi Stok Opname

Sudah disepakati:
- Semua halaman dan semua pop-up dirombak total dengan gaya baru yang sama.
- Warna tetap Midnight Ember (gelap, aksen oranye).
- Dirancang untuk HP lebih dulu: susunan ringkas di layar kecil, lalu diperlebar untuk komputer.
- Semua fitur detail lama dipertahankan; hanya susunannya yang baru.

Belum dijawab (rencana ini memakai pilihan yang disarankan sampai Anda menjawab):
- Contoh file Excel: belum ada; pengecekan dengan data asli menunggu file

## Yang akan dibangun

1. **Beranda** — halaman ringkasan baru: angka selisih stok dan laba bersih bulan ini, grafik gabungan stok dan penjualan per hari, kartu "perlu perhatian" (barang minus terbesar, hari terburuk), dan pintasan ke menu lain.
2. **Laba Rugi** — susunan baru: angka besar Net Sales, COGS, Gross Profit dan Net Profit; diagram porsi biaya; daftar pos yang bisa dibuka untuk melihat analisis AI dan catatan permanen; pilihan periode di bagian atas.
3. **Pengaturan** — dua kotak upload besar yang bisa menerima file dengan cara ditarik, daftar data yang sudah tersimpan per bulan atau periode dengan tombol hapus, dan pilihan tema.
4. **Semua pop-up** — pilih rentang tanggal, detail Beranda, detail keperluan, pilih periode laba rugi, dan jendela Tanya AI dibuat ulang sebagai panel yang muncul dari bawah di HP dan dari samping di komputer.
5. **Harian & Cek Barang** — menambahkan kembali fitur detail lama ke tampilan baru: penjelasan rumus konversi pack, filter keperluan, dan tombol panduan (i).
6. **Tombol Tanya AI** — satu tombol saja: di menu samping pada komputer, dan tidak menutupi menu bawah pada HP.

## Detail teknis
- Komponen baru di `src/legacy/components/v2/` (BerandaV2, LabaRugiV2, PengaturanV2, Sheet), memakai data dan fungsi hitung yang sudah ada (`computeSummary`, `profitLoss.ts`) tanpa mengubah logika.
- Blok tab lama di `App.tsx` diganti dengan komponen v2; modal lama dibungkus ulang dengan komponen `Sheet` bersama.
- Gaya memakai kelas `v2-*` dan token di `src/styles.css`.
- Pemeriksaan: tangkapan layar komputer dan HP tiap menu dengan data contoh; data asli diuji setelah file diterima.
