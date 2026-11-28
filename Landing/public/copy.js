/**
 * Tombol salin blok kode di halaman beranda.
 * Tombolnya dirender ulang tiap rute "home" tampil, jadi dipasang lewat
 * delegasi event (bukan langsung ke elemen) agar tetap bekerja setelah
 * halaman dirender ulang oleh router.
 */
export function setupCopy() {
  document.addEventListener('click', async (event) => {
    const trigger = event.target.closest('[data-action="copy-code"]');
    if (!trigger) return;

    const code = document.getElementById('code-sample');
    if (!code) return;

    const original = trigger.textContent;
    const copied = await copyText(code.innerText);
    trigger.textContent = copied ? 'Tersalin' : 'Gagal';
    setTimeout(() => { trigger.textContent = original; }, 1600);
  });
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    document.body.removeChild(area);
    return ok;
  }
}
