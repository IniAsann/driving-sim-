# Konteks Proyek: Jalan Santai (Simulator Mengemudi Web Three.js)

## Arsitektur File (ES Modules + Three.js r128 Global)
- `index.html`: Kerangka HTML & kontrol sentuh (setir SVG, Gas/Rem, joystick), memuat `three.min.js` r128 dari CDN dan `main.js` sebagai module.
- `style.css`: Layout responsif kontrol sentuh layar HP dan media query landscape.
- `sounds.js`: Konstanta Base64 WAV (`SK`, `SO`, `DO`, `DC`, `EA`, `EB`, `EC`, `ES`, `EI`, `ER`, `WSX`). **JANGAN unggah/baca file ini ke AI kecuali saat mengubah aset suara.**
- `audio.js`: Modul Web Audio API (`createAudioSystem`) untuk suara mesin CVT, kompresor/kipas AC, sein, pintu, dan kaca jendela.
- `world.js`: Generator kota 2000x2000 (`buildWorld`), jalan arteri/lokal, zebra cross, lampu jalan malam (`poolMat`), polisi tidur, mobil parkir, dan grid kolisi (`cgrid`, `obs`, `gh`).
- `car.js`: Model 3D mobil SUV putih setir kanan (`createCar`) dengan `ACESFilmicToneMapping`, suspensi pegas oranye (`sprs`), 6 pintu/kap/bagasi (`doors`), kaca elektrik, wiper, 3 spion (`mirrors`), cluster instrumen digital penuh (`drawCluster`), dan karakter/tangan pengemudi.
- `main.js`: State utama (`st`), tombol UI (`Kamera`, `Siang/malam`, `P`, `Pindah kursi`), kontrol sentuh, fisika suspensi (`roll`, `pitchB`, `vy`), dan `requestAnimationFrame(loop)`.

## Aturan Kerja AI
- Selalu gunakan `THREE` global (bukan `import * as THREE`).
- Tampilkan hanya fungsi atau bagian kode yang diubah agar hemat token dan mudah disalin di layar HP.
