# CONTEXT — Jalan Santai: Simulator Mengemudi (`kingofr/driving-sim-`)

Live URL: https://kingofr.github.io/driving-sim-/

## Arsitektur Kode (PENTING — BACA SEBELUM EDIT)
- **TIDAK menggunakan ES Modules.** Jangan gunakan `type="module"`, `import`, atau `export` di file mana pun.
- Semua file JavaScript dimuat menggunakan tag `<script src="...">` klasik di `index.html`, sehingga seluruh variabel dan fungsi global saling terhubung langsung.
- Nama file sensitif huruf besar/kecil di GitHub Pages (gunakan huruf kecil semua).

## Urutan Pemanggilan Script di `index.html`
1. `https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js` (Three.js r128)
2. `sounds.js` — Data audio base64 (`const SK`, `WSX`, `EA`, `EC`, `ES`). Kata `export` sudah dihapus agar kompatibel dengan skrip global.
3. `audio.js` — Setup `AudioContext` (`AC`, `sTick`, `sTock`), `audioInit()`, `voices()`, `engineAudio(dt)`, `sfxInit()`, `sfxDoor()`, `sfxWin()`, sampai `function snd(buf, v)`.
4. `world.js` — Diawali setup global `T` (`THREE`), `R` (renderer), `S` (scene), `cam`, `size()`, `M`, `box()`, `hemi` di baris 1–7, dilanjutkan generasi kota, jalan, bangunan, dan tabrakan.
5. `car.js` — Model mobil, roda (`wheels`), pintu (`doors`), setir (`wheel`), kursi (`seats`), dan bodi.
6. `main.js` — Kontrol (`st`, `acts`, input), sosok pemain (`body`, `fig`), dan *game loop* utama (`function loop(now)` sampai `requestAnimationFrame(loop)`).

## Styling
- `style.css` — Seluruh CSS terpisah dari HTML.

## Aturan Modifikasi untuk AI
- Selalu pertahankan struktur skrip global (tanpa `import`/`export` dan tanpa `type="module"`).
- Saat memberikan perubahan kode, sebutkan nama file, lokasi baris/fungsi yang diganti, dan cukup berikan fungsi atau blok yang berubah saja agar mudah di-copy-paste di Acode.
- Status saat ini: Visual, kontrol, dan audio sudah berjalan normal 100% di GitHub Pages.
