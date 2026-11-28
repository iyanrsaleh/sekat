/**
 * Base path tempat proyek ini disajikan — TIDAK dipakai secara default
 * (default router sekarang mode "hash", tidak butuh base sama sekali).
 * File ini dormant, cuma infrastruktur siap pakai kalau kamu upgrade ke
 * mode "history" untuk URL yang SEO-friendly — lihat README-1.md untuk
 * langkah lengkapnya (termasuk kenapa nilai ini tidak bisa dideteksi
 * otomatis dari location.pathname, dan harus disamakan manual dengan
 * href absolut di index.html serta RewriteBase di .htaccess).
 */
export const BASE = '/sekatjs';
