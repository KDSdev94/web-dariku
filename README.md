# Happy Birthday Nissa - Development Mode

Web ucapan ulang spesial buat Nissa. Struktur folder ini sudah dirapikan untuk mode development menggunakan **Vite**.

## Struktur Folder Baru
- `/public/assets`: Berisi file gambar dan SVG (bintang, bunga, dsb).
- `/src/styles`: Berisi file CSS (`main.css`, `index.css`).
- `/src/config.js`: **Konfigurasi Utama**. Ubah nama, pesan, musik, dan nomor WhatsApp di sini.
- `/src/main.js`: Script utama yang menjalankan logika birthday (clean & readable).
- `/src/engine.js`: Script legacy (obfuscated) dari template asal jika diperlukan.
- `index.html`: Entry point utama.
- `package.json`: Definisi project dan dependencies.

## Cara Menjalankan
1. Pastikan sudah menginstal **Node.js**.
2. Jalankan `npm install` (untuk menginstal Vite).
3. Jalankan `npm run dev`.
4. Buka browser di `http://localhost:5173`.

## Cara Mengubah Konten
Cukup edit file `src/config.js`:
```javascript
export const config = {
  nama: "Nissa",
  ucapan: "Selamat ulang tahun ya!...",
  noWhatsapp: "628xxx",
  // ...
};
```
