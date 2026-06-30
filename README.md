# AES-128 Cipher Lab

Simulator dan visualizer **enkripsi & dekripsi AES-128** berbasis web. Aplikasi ini mengimplementasikan algoritma Rijndael (AES) secara murni dengan JavaScript, tanpa pustaka kriptografi pihak ketiga, dan menampilkan setiap langkah transformasi secara interaktif.

---

## Deskripsi

**AES-128 Cipher Lab** adalah alat edukasi untuk memahami cara kerja Advanced Encryption Standard (AES) pada tingkat byte. Pengguna dapat memasukkan plaintext/ciphertext beserta kunci, lalu melihat:

- Proses **Key Expansion** (pembangkitan word W0–W43 dan Round Key RK0–RK10)
- Transformasi per ronde: **SubBytes**, **ShiftRows**, **MixColumns**, **AddRoundKey**
- Perubahan **State Matrix 4×4** sebelum dan sesudah setiap operasi
- Byte yang berubah ditandai dengan highlight khusus

Aplikasi dirancang untuk keperluan pembelajaran kriptografi, praktikum, atau demonstrasi algoritma AES-128.

---

## Spesifikasi AES-128

| Parameter | Nilai | Keterangan |
|-----------|-------|------------|
| **Nb** | 4 | Jumlah kolom state (128 bit / 32 bit) |
| **Nk** | 4 | Panjang kunci dalam word (128 bit) |
| **Nr** | 10 | Jumlah ronde enkripsi |
| **Blok** | 16 byte | Satu blok = 128 bit |
| **Kunci** | 32 karakter hex | 16 byte = 128 bit |

---

## Fitur Utama

- **Enkripsi & Dekripsi** — Mode operasi dapat di-switch antara ENKRIPSI dan DEKRIPSI
- **Input fleksibel** — Plaintext bisa berupa teks biasa atau hex 32 karakter; ciphertext wajib hex
- **Visualisasi lengkap** — Tabel state matrix 4×4 untuk setiap langkah transformasi
- **Key Expansion detail** — Tabel pembangkitan word W0–W43, fungsi g (RotWord → SubWord → ⊕ Rcon), dan Round Key RK0–RK10
- **Navigasi ronde** — Panel side-nav untuk loncat ke ronde tertentu
- **Salin hasil** — Tombol copy untuk hex output
- **Mode gelap / terang** — Toggle tema dengan penyimpanan preferensi di `localStorage`
- **Responsif** — Layout adaptif untuk desktop dan mobile (Bootstrap 5)

---

## Struktur File

```
.
├── index.html      # Halaman utama & struktur UI
├── aes-core.js     # Implementasi inti AES-128 (S-box, transformasi, key expansion, log)
├── app.js          # Logika UI, validasi input, rendering visualisasi
├── style.css       # Styling custom (tema, matrix, animasi)
└── README.md       # Dokumentasi aplikasi
```

### Peran Setiap File

| File | Fungsi |
|------|--------|
| `index.html` | Kerangka halaman: panel input, area hasil, footer legend |
| `aes-core.js` | S-box, Inv S-box, operasi GF(2⁸), SubBytes, ShiftRows, MixColumns, AddRoundKey, key expansion, enkripsi/dekripsi dengan logging |
| `app.js` | Event handler, validasi, konversi teks↔byte, render tabel matrix & navigasi |
| `style.css` | Desain visual: dark/light theme, state matrix, chip operasi, animasi partikel |

---

## Cara Menjalankan

### Opsi 1: Buka Langsung (Paling Mudah)

Klik kanan `index.html` → **Open with** → Chrome / Edge / Firefox.

> Aplikasi ini statis (HTML + JS + CSS), sehingga tidak wajib memakai server.

### Opsi 2: Local Server (Python)

```powershell
cd "g:\tugas semester 6\files (2)"
python -m http.server 5500
```

Buka browser: **http://127.0.0.1:5500**

> Hindari port 8080 jika sudah dipakai aplikasi lain di komputer Anda.

### Opsi 3: Live Server (VS Code / Cursor)

Instal ekstensi **Live Server**, klik kanan `index.html` → **Open with Live Server**.

---

## Cara Penggunaan

### Enkripsi

1. Masukkan **Plaintext** — teks biasa (contoh: `Teknik Informatika`) atau hex 32 karakter
2. Masukkan **Kunci AES-128** — 32 digit heksadesimal, contoh:
   ```
   000102030405060708090a0b0c0d0e0f
   ```
3. Pastikan mode **ENKRIPSI** aktif
4. Klik **ENCRYPT ▸**
5. Hasil **Ciphertext** (hex) muncul di panel kiri; detail proses di panel kanan

**Catatan input teks:**
- Teks **kurang dari 16 byte** → di-pad dengan `0x00`
- Teks **lebih dari 16 byte** → dipotong ke 16 byte pertama
- AES-128 memproses **1 blok 128-bit** per operasi

### Dekripsi

1. Switch ke mode **DEKRIPSI**
2. Masukkan **Ciphertext** (hex 32 karakter) — hasil enkripsi sebelumnya
3. Masukkan **kunci yang sama** saat enkripsi
4. Klik **DECRYPT ▸**
5. Hasil **Plaintext** (hex) ditampilkan; konversi ke teks dapat dilakukan manual jika perlu

### Kontrol Lainnya

| Tombol / Opsi | Fungsi |
|---------------|--------|
| **RESET** | Hapus semua input dan hasil |
| **Tampilkan detail proses** | Sembunyikan/tampilkan key expansion & visualisasi ronde |
| **⧉ (Copy)** | Salin hex hasil ke clipboard |
| **🌙 / ☀️** | Ganti tema gelap/terang |

---

## Alur Enkripsi

```
Plaintext (16 byte)
       │
       ▼
┌─────────────────────┐
│  Initial Round      │
│  AddRoundKey ⊕ RK0  │
└─────────────────────┘
       │
       ▼
┌─────────────────────┐
│  Round 1 – 9        │
│  1. SubBytes        │
│  2. ShiftRows       │
│  3. MixColumns      │
│  4. AddRoundKey     │
└─────────────────────┘
       │
       ▼
┌─────────────────────┐
│  Round 10 (Final)   │
│  1. SubBytes        │
│  2. ShiftRows       │
│  3. AddRoundKey     │  ← tanpa MixColumns
└─────────────────────┘
       │
       ▼
  Ciphertext (16 byte)
```

## Alur Dekripsi (Invers)

```
Ciphertext
    → AddRoundKey ⊕ RK10
    → [Ronde 9..1] InvShiftRows → InvSubBytes → AddRoundKey → InvMixColumns
    → [Ronde 0] InvShiftRows → InvSubBytes → AddRoundKey ⊕ RK0
    → Plaintext
```

---

## Key Expansion

Kunci 128-bit diperluas menjadi **44 word** (W0–W43), yang membentuk **11 Round Key** (RK0–RK10):

- **W0–W3** — Diambil langsung dari cipher key
- **W4, W8, W12, …** — Memakai **fungsi g**: RotWord → SubWord → XOR Rcon
- **Word lainnya** — W[i] = W[i−4] ⊕ W[i−1]

Visualisasi menampilkan setiap langkah pembaca fungsi g dan tabel Round Key lengkap.

---

## Legenda Warna Operasi

| Chip | Operasi |
|------|---------|
| **SubBytes** | Substitusi byte via S-box |
| **ShiftRows** | Pergeseran baris state matrix |
| **MixColumns** | Perkalian matriks di GF(2⁸) |
| **AddRoundKey** | XOR state dengan round key |
| **Berubah** | Byte yang berbeda dari state sebelumnya (highlight) |

---

## Dependensi Eksternal

Di-load via CDN (perlu koneksi internet saat pertama kali dibuka):

- [Bootstrap 5.3.3](https://getbootstrap.com/) — Layout & komponen UI
- [Google Fonts](https://fonts.google.com/) — JetBrains Mono, Space Grotesk

Implementasi AES **tidak** menggunakan Web Crypto API atau pustaka kriptografi pihak ketiga.

---

## Contoh Uji Coba

| Item | Nilai |
|------|-------|
| Plaintext (hex) | `00112233445566778899aabbccddeeff` |
| Kunci (hex) | `000102030405060708090a0b0c0d0e0f` |
| Ciphertext (hex) | `69c4e0d86a7b0430d8cdb78070b4c55a` |

Gunakan nilai di atas untuk memverifikasi enkripsi dan dekripsi berjalan benar.

---

## Teknologi

- HTML5, CSS3, JavaScript (ES6+)
- Bootstrap 5.3.3
- Pure JavaScript — tanpa framework frontend

---

## Catatan Keamanan

Aplikasi ini **hanya untuk edukasi**, bukan untuk enkripsi data produksi. Untuk keperluan nyata, gunakan API kriptografi standar (mis. Web Crypto API) dengan mode operasi yang aman (CBC, GCM, dll.) dan manajemen kunci yang proper.

---

## Lisensi

Proyek edukasi — bebas digunakan untuk pembelajaran dan demonstrasi.
