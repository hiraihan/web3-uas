# 🚀 Web3 DApp - Ethereum Sepolia Integration

Aplikasi DApp (Decentralized Application) sederhana yang mengintegrasikan blockchain Ethereum Sepolia dengan frontend React.js dan backend Node.js/Express. Aplikasi ini mendemonstrasikan koneksi wallet MetaMask, menampilkan balance ETH, transaksi, dan struktur integrasi smart contract.

## 📋 Deskripsi Proyek

Proyek ini dibuat untuk tugas Pemrograman Web dengan fokus pada integrasi blockchain. Aplikasi ini memiliki:

- **Backend API** dengan Express yang menyediakan data transaksi dummy
- **Frontend React** dengan Vite yang menampilkan UI modern dan responsif
- **Integrasi MetaMask** menggunakan ethers.js v6 untuk berinteraksi dengan Ethereum
- **Smart Contract Service** dengan placeholder untuk integrasi contract di Sepolia testnet

## 🏗️ Struktur Proyek

```
pemweb3/
├── backend/
│   ├── server.js              # Express server dengan API endpoints
│   ├── package.json           # Dependencies backend
│   └── .gitignore
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── WalletConnect.jsx      # Komponen koneksi MetaMask
│   │   │   └── TransactionList.jsx    # Komponen daftar transaksi
│   │   ├── services/
│   │   │   └── contractService.js     # Service untuk smart contract
│   │   ├── App.jsx                    # Komponen utama
│   │   ├── App.css                    # Styling responsif
│   │   └── main.jsx                   # Entry point React
│   ├── index.html             # HTML template
│   ├── vite.config.js         # Konfigurasi Vite
│   ├── package.json           # Dependencies frontend
│   └── .gitignore
│
└── README.md                  # Dokumentasi (file ini)
```

## 🔧 Teknologi yang Digunakan

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **CORS** - Enable cross-origin requests

### Frontend
- **React.js 18** - UI library
- **Vite** - Build tool dan development server
- **ethers.js v6** - Library untuk interaksi Ethereum
- **CSS Grid & Flexbox** - Responsive layout

## 📦 Instalasi

### Prasyarat
- Node.js (v16 atau lebih tinggi)
- npm atau yarn
- MetaMask browser extension

### 1. Clone atau Download Project

```bash
cd pemweb3
```

### 2. Install Dependencies Backend

```bash
cd backend
npm install
```

### 3. Install Dependencies Frontend

```bash
cd ../frontend
npm install
```

## 🚀 Cara Menjalankan

### Menjalankan Backend Server

1. Buka terminal di folder `backend`:
```bash
cd backend
npm start
```

Atau untuk development dengan auto-reload:
```bash
npm run dev
```

2. Server akan berjalan di `http://localhost:5000`
3. API endpoint: `http://localhost:5000/api/transactions`

### Menjalankan Frontend

1. Buka terminal baru di folder `frontend`:
```bash
cd frontend
npm run dev
```

2. Aplikasi akan terbuka di browser pada `http://localhost:5173`

### ⚠️ PENTING: Jalankan Keduanya
Untuk aplikasi berfungsi penuh, **backend dan frontend harus berjalan bersamaan** di terminal yang berbeda.

## 🎯 Fitur Aplikasi

### 1. Wallet Connection (WalletConnect Component)
- ✅ Tombol "Connect Wallet" untuk koneksi MetaMask
- ✅ Menampilkan address wallet yang terhubung
- ✅ Menampilkan balance ETH dalam format string (contoh: "0.5 ETH")
- ✅ Error handling untuk kasus koneksi gagal atau user menolak
- ✅ Menampilkan data contract (donations & votes) - placeholder
- ✅ Tombol disconnect wallet

### 2. Transaction List (TransactionList Component)
- ✅ Fetch data transaksi dari backend API
- ✅ Menampilkan daftar transaksi dengan info lengkap:
  - From address
  - To address
  - Value (dalam ETH)
  - Timestamp
- ✅ Tombol refresh untuk reload data
- ✅ Error handling dengan retry button
- ✅ Loading state dengan spinner animation

### 3. Responsive Design
- ✅ Mobile-friendly layout
- ✅ CSS Grid untuk transaction cards
- ✅ Flexbox untuk component layout
- ✅ Modern dark theme dengan gradient
- ✅ Smooth animations dan hover effects

### 4. Smart Contract Integration (Placeholder)
- ✅ Contract service dengan struktur siap pakai
- ✅ Fungsi `getDonations()` dan `getVotes()` sebagai contoh
- ✅ Placeholder `CONTRACT_ADDRESS` dan `CONTRACT_ABI`

## 🔌 Integrasi Smart Contract

### Mengganti Placeholder dengan Contract Asli

1. **Deploy Smart Contract Anda** ke Sepolia testnet
2. **Copy Contract Address** dari deployment
3. **Copy Contract ABI** dari compiled contract (JSON)

4. **Update `contractService.js`**:

Buka file `frontend/src/services/contractService.js` dan ubah:

```javascript
// Ganti dengan address contract Anda
export const CONTRACT_ADDRESS = '0xYourActualContractAddress';

// Ganti dengan ABI contract Anda
export const CONTRACT_ABI = [
  // ... paste ABI dari contract Anda di sini
];
```

5. **Update fungsi sesuai contract Anda**:

Sesuaikan fungsi `getDonations()` dan `getVotes()` dengan nama fungsi yang ada di contract Anda, atau tambahkan fungsi baru sesuai kebutuhan.

### Contoh Interaksi Contract

```javascript
// Read-only function (tidak butuh gas)
const donations = await getDonations(provider);

// Write function (butuh gas, pakai signer)
const contract = await getContractWithSigner(provider);
await contract.donate({ value: ethers.parseEther("0.1") });
```

## 🌐 Testing dengan MetaMask

1. **Install MetaMask** extension di browser
2. **Switch ke Sepolia Network**:
   - Buka MetaMask → Networks → Show test networks
   - Pilih "Sepolia test network"
3. **Dapatkan Test ETH**:
   - Gunakan Sepolia faucet: https://sepoliafaucet.com/
   - Atau: https://www.infura.io/faucet/sepolia
4. **Connect Wallet** melalui aplikasi
5. **Lihat Balance** Sepolia ETH Anda

## 📡 API Endpoints

### Backend API

#### GET `/api/transactions`
Mengembalikan daftar transaksi dummy.

**Response:**
```json
{
  "success": true,
  "count": 5,
  "data": [
    {
      "id": 1,
      "to": "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb",
      "from": "0x8626f6940E2eb28930eFb4CeF49B2d1F2C9C1199",
      "value": "0.5",
      "date": "2024-01-15T10:30:00Z"
    }
    // ... more transactions
  ]
}
```

## 🎨 Customization

### Mengubah Tema Warna

Edit CSS variables di `frontend/src/App.css`:

```css
:root {
  --primary: #6366f1;        /* Warna primary */
  --secondary: #8b5cf6;      /* Warna secondary */
  --success: #10b981;        /* Warna success */
  --error: #ef4444;          /* Warna error */
  /* ... */
}
```

### Menambah Data Transaksi

Edit array `dummyTransactions` di `backend/server.js`:

```javascript
const dummyTransactions = [
  {
    id: 6,
    to: '0xYourAddress',
    from: '0xAnotherAddress',
    value: '1.5',
    date: '2024-01-20T12:00:00Z'
  },
  // ... tambah lebih banyak
];
```

## 🐛 Troubleshooting

### MetaMask tidak terdeteksi
❌ **Problem**: Error "MetaMask tidak terdeteksi"

✅ **Solution**: 
- Pastikan MetaMask extension sudah terinstall
- Refresh browser setelah install MetaMask
- Coba browser lain (Chrome/Firefox/Brave)

### Backend API tidak bisa diakses
❌ **Problem**: Error "Failed to fetch" di TransactionList

✅ **Solution**:
- Pastikan backend server sudah berjalan di port 5000
- Check terminal backend untuk error
- Pastikan CORS enabled di backend (`app.use(cors())`)

### Contract Address Placeholder
⚠️ **Warning**: "Using placeholder contract address"

✅ **Solution**:
- Ini normal jika belum deploy contract
- Data contract akan menggunakan nilai simulasi
- Ganti `CONTRACT_ADDRESS` ketika sudah deploy contract asli

### Wrong Network
❌ **Problem**: Wallet terhubung tapi data tidak muncul

✅ **Solution**:
- Pastikan MetaMask sudah switch ke **Sepolia testnet**
- Bukan Ethereum Mainnet atau network lain

## 📚 Dependencies

### Backend Dependencies
```json
{
  "express": "^4.18.2",
  "cors": "^2.8.5"
}
```

### Frontend Dependencies
```json
{
  "react": "^18.2.0",
  "react-dom": "^18.2.0",
  "ethers": "^6.9.0"
}
```

## 🎓 Pembelajaran

Proyek ini mendemonstrasikan:
- ✅ Setup backend API dengan Express
- ✅ Setup frontend modern dengan Vite + React
- ✅ Integrasi Web3 dengan ethers.js v6
- ✅ Koneksi wallet MetaMask
- ✅ Membaca data blockchain (balance, transactions)
- ✅ Struktur untuk interaksi smart contract
- ✅ Error handling yang user-friendly
- ✅ Responsive design dengan CSS modern

## 📝 Notes untuk Production

Untuk production deployment, pertimbangkan:

1. **Environment Variables**: Gunakan `.env` untuk sensitive data
2. **API Security**: Tambahkan authentication/API keys
3. **Error Logging**: Implement proper logging (Winston, Morgan)
4. **Build Optimization**: Run `npm run build` untuk production frontend
5. **Network Detection**: Deteksi dan warning jika user di network yang salah
6. **Gas Estimation**: Tampilkan estimasi gas sebelum transaksi
7. **Transaction Confirmation**: Tunggu konfirmasi blockchain sebelum update UI

## 🤝 Kontribusi

Ini adalah tugas akademik, namun saran dan feedback tetap diterima untuk perbaikan.

## 📄 License

MIT License - Free to use for educational purposes.

---

**Dibuat dengan ❤️ untuk Tugas Pemrograman Web**
**Blockchain Integration - Ethereum Sepolia Testnet**
