# Web3 DApp - Ethereum Sepolia Integration

Aplikasi DApp (Decentralized Application) sederhana yang mengintegrasikan blockchain Ethereum Sepolia dengan frontend React.js dan backend Node.js/Express. Aplikasi ini mendemonstrasikan koneksi wallet MetaMask, menampilkan balance ETH, transaksi, dan struktur integrasi smart contract.

## Deskripsi Proyek

Aplikasi ini memiliki:

- **Backend API** dengan Express yang menyediakan data transaksi dummy
- **Frontend React** dengan Vite yang menampilkan UI modern dan responsif
- **Integrasi MetaMask** menggunakan ethers.js v6 untuk berinteraksi dengan Ethereum
- **Smart Contract Service** dengan placeholder untuk integrasi contract di Sepolia testnet

## Struktur Proyek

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

## Teknologi yang Digunakan

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **CORS** - Enable cross-origin requests

### Frontend
- **React.js 18** - UI library
- **Vite** - Build tool dan development server
- **ethers.js v6** - Library untuk interaksi Ethereum
- **Lucide React** - Modern & lightweight icons
- **React Hot Toast** - Stylish notifications
- **CSS Grid & Flexbox** - Responsive layout

## Instalasi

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

### 4. Konfigurasi Environment Variables

Aplikasi ini membutuhkan contract address Sepolia.

1. Copy file `.env.example` menjadi `.env` di folder `frontend`:
```bash
cp .env.example .env
# atau di Windows CMD:
copy .env.example .env
```

2. Isi `VITE_CONTRACT_ADDRESS` dengan address contract yang sudah dideploy.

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
Untuk aplikasi berfungsi penuh, **backend dan frontend harus berjalan bersamaan**.
Pastikan Anda sudah login ke MetaMask dan terhubung ke **Sepolia Network**.

## 🎯 Fitur Aplikasi

### 1. Wallet Connection (WalletConnect Component)
- ✅ Tombol "Connect Wallet" untuk koneksi MetaMask
- ✅ Menampilkan address wallet yang terhubung
- ✅ Menampilkan balance Sepolia ETH
- ✅ Menampilkan Ringkasan Contract (Total Donations & Total Votes)
- ✅ Auto-detect network (Warning jika bukan Sepolia)

### 2. SimpleVoting Smart Contract Features
- ✅ **Voting System**: User dapat memberikan vote pada proposal yang ada
- ✅ **Donation System**: User dapat mengirim donasi ETH langsung ke contract
- ✅ **Real-time Updates**: Data donasi dan vote diambil langsung dari blockchain
- ✅ **Transparency**: Smart Contract code terbuka dan terverifikasi

### 3. Donation Panel (DonationPanel Component)
- ✅ **Quick Donation**: Pilihan nominal cepat (0.001, 0.005, 0.01, 0.05 ETH)
- ✅ **Input Nominal**: User bebas memasukkan jumlah donasi
- ✅ **Gas Estimation**: Estimasi biaya gas sebelum transaksi
- ✅ **Transaction Feedback**: Loading state dan notifikasi sukses/gagal via Toast
- ✅ **Live Counter**: Total donasi terupdate otomatis setelah transaksi

### 4. UI/UX Modern
- ✅ **Glassmorphism Design**: Tampilan modern dengan efek transparency
- ✅ **Interactive Elements**: Hover effects, loading spinners, disabled states
- ✅ **Responsive**: Tampilan menyesuaikan device (Mobile/Desktop)
- ✅ **Toast Notifications**: Notifikasi informatif menggunakan `react-hot-toast`


## 🔌 Integrasi Smart Contract

Smart Contract `SimpleVoting.sol` terletak di folder `contracts/`. Contract ini menangani:
- Voting proposal
- Penerimaan donasi (ETH)
- Pencatatan total votes dan donasi

### Deploy ke Sepolia

Jika Anda ingin men-deploy ulang contract:

1. Gunakan Remix IDE atau Hardhat/Foundry.
2. Deploy contract `SimpleVoting.sol`.
3. Copy **Contract Address** ke file `.env` (`VITE_CONTRACT_ADDRESS`).
4. Jika Anda mengubah source code contract, update juga `CONTRACT_ABI` di `frontend/src/services/contractService.js` dengan ABI JSON yang baru.

### Contoh Interaksi (Code Snippet)

```javascript
// Read-only (tanpa gas)
const donations = await contract.getDonations();

// Write (perlu gas & signer)
const tx = await contract.donate({
    value: ethers.parseEther("0.1")
});
await tx.wait(); // Tunggu konfirmasi block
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

## API Endpoints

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

## Customization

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

## Troubleshooting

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

### Contract Address Not Configured
⚠️ **Warning**: "Missing VITE_CONTRACT_ADDRESS"

✅ **Solution**:
- Pastikan Anda sudah membuat file `.env` di folder `frontend`
- Cek apakah `VITE_CONTRACT_ADDRESS` sudah diisi dengan benar
- Restart development server (`npm run dev`) setelah mengubah `.env`

### Wrong Network
❌ **Problem**: Wallet terhubung tapi data tidak muncul

✅ **Solution**:
- Pastikan MetaMask sudah switch ke **Sepolia testnet**
- Bukan Ethereum Mainnet atau network lain

## Dependencies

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

## Pembelajaran

Proyek ini mendemonstrasikan:
- ✅ Setup backend API dengan Express
- ✅ Setup frontend modern dengan Vite + React
- ✅ Integrasi Web3 dengan ethers.js v6
- ✅ Koneksi wallet MetaMask
- ✅ Membaca data blockchain (balance, transactions)
- ✅ Struktur untuk interaksi smart contract
- ✅ Error handling yang user-friendly
- ✅ Responsive design dengan CSS modern

## Notes untuk Production

Untuk production deployment, pertimbangkan:

1. **Environment Variables**: Gunakan `.env` untuk sensitive data
2. **API Security**: Tambahkan authentication/API keys
3. **Error Logging**: Implement proper logging (Winston, Morgan)
4. **Build Optimization**: Run `npm run build` untuk production frontend
5. **Network Detection**: Deteksi dan warning jika user di network yang salah
6. **Gas Estimation**: Tampilkan estimasi gas sebelum transaksi
7. **Transaction Confirmation**: Tunggu konfirmasi blockchain sebelum update UI

## Kontribusi

Ini adalah tugas akademik, namun saran dan feedback tetap diterima untuk perbaikan.

## License

MIT License - Free to use for educational purposes.

---

**Blockchain Integration - Ethereum Sepolia Testnet**
