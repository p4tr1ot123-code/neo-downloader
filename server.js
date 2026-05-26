/**
 * =========================================================================
 * NEOBRUTALISM MULTI-PLATFORM VIDEO DOWNLOADER ENGINE (BACKEND v2.0)
 * =========================================================================
 */

const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch'); // Pastikan Anda sudah menjalankan 'npm i node-fetch@2'

const app = express();
const PORT = process.env.PORT || 3000;

// Gunakan CORS untuk mengizinkan request dari mana saja (Port 5500, File Local, dll.)
app.use(cors());
app.use(express.json());

// RUTE PIN: Sangat aman, tidak mencari file lokal, mencegah server mati tiba-tiba
app.get('/', (req, res) => {
    res.json({ 
        status: "online", 
        message: "Server Neo-Downloader Aktif!",
        version: "2.0.0"
    });
});

/**
 * UTILITY: Fungsi Parser Pengunduh Global (Menggunakan API Bypass Cobalt)
 */
async function processMediaDownload(videoUrl, wantAudio = false) {
    const cobaltApiUrl = "https://api.cobalt.tools/api/json";
    
    // Konfigurasi Payload API Cobalt
    const payload = {
        url: videoUrl,
        videoQuality: "720", // Standar kualitas video
        downloadMode: wantAudio ? "audio" : "auto", // Mode unduh audio atau otomatis video
        audioFormat: "mp3"
    };

    const response = await fetch(cobaltApiUrl, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
    });

    if (!response.ok) {
        throw new Error(`Gagal menghubungi API Cobalt. Status: ${response.status}`);
    }

    const data = await response.json();
    return data;
}

/**
 * =========================================================================
 * ENDPOINT UTAMA: POST /api/download
 * =========================================================================
 */
app.post('/api/download', async (req, res) => {
    const { url } = req.body;
    console.log(`[Request] Menerima proses URL: ${url}`);

    if (!url) {
        return res.status(400).json({
            status: "failed",
            message: "Parameter URL tidak boleh kosong!"
        });
    }

    try {
        // Deteksi Platform Dasar
        let platformName = "Media Sosial";
        if (url.includes("tiktok.com")) platformName = "TikTok";
        else if (url.includes("instagram.com")) platformName = "Instagram";
        else if (url.includes("youtube.com") || url.includes("youtu.be")) platformName = "YouTube";
        else if (url.includes("twitter.com") || url.includes("x.com")) platformName = "Twitter/X";
        else if (url.includes("facebook.com")) platformName = "Facebook";
        else if (url.includes("pinterest.com")) platformName = "Pinterest";
        else if (url.includes("threads.net")) platformName = "Threads";

        // 1. Ekstrak Video (MP4)
        console.log(`[Parsing] Mengambil video untuk ${platformName}...`);
        const videoData = await processMediaDownload(url, false);
        
        // 2. Ekstrak Audio Secara Dinamis (MP3)
        console.log(`[Parsing] Mengambil audio MP3 untuk ${platformName}...`);
        let audioUrl = videoData.url; // Gunakan link video jika audio gagal
        try {
            const audioData = await processMediaDownload(url, true);
            if (audioData && audioData.url) {
                audioUrl = audioData.url;
            }
        } catch (audioErr) {
            console.log(`[Warning] Gagal memisahkan audio MP3, fallback ke video link.`);
        }

        // Return Data Hasil ke Frontend
        return res.json({
            status: "success",
            platform: platformName.toUpperCase(),
            title: videoData.text || `Unduhan Media ${platformName}`,
            username: "kreator_media",
            thumbnail: "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=500", // Fallback thumbnail estetis
            download_url: videoData.url, // Link unduh MP4
            audio_url: audioUrl          // Link unduh MP3
        });

    } catch (err) {
        console.error(`[Error] Terjadi kegagalan proses: ${err.message}`);
        return res.status(500).json({
            status: "failed",
            message: err.message || "Gagal memproses video tersebut. Pastikan link publik!"
        });
    }
});

// Penanganan Global Anti-Crash
process.on('unhandledRejection', (reason, promise) => {
    console.log('[System Warning] Rejection tidak tertangani di:', promise, 'alasan:', reason);
});

// Jalankan Server
app.listen(PORT, () => {
    console.log(`================================================================`);
    console.log(`⚡ SERVER NEO-DOWNLOADER AKTIF DI: http://localhost:${PORT}`);
    console.log(`================================================================`);
});

---

###  Cara Menjalankan Tanpa Error:
1. Pastikan Anda telah menyimpan perubahan file **`server.js`** di atas.
2. Di terminal VS Code Anda, matikan proses lama jika masih menggantung (tekan `Ctrl + C` beberapa kali).
3. Jalankan kembali dengan mengetik:
   ```bash
   node server.js
   4. Buka kembali file `downloader.html` lewat browser Anda. Kotak **Status Koneksi** akan langsung menyala hijau: **`ONLINE (Terhubung ke Node.js)`**!