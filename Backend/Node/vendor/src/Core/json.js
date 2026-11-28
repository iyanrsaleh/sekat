/**
 * JSON yang mempertahankan objek kosong saat encode.
 * Padanan App\Core\Json — di Node, JSON.stringify sudah benar untuk {} vs [],
 * jadi file ini cuma membungkus encode dengan opsi yang konsisten.
 */
export function encode(value) {
  return JSON.stringify(value);
}
