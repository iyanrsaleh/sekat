// Skrip pengikat API contoh — panggil backend lewat fetch(), seperti frontend mana pun.
// Padanan public/assets/js/app.js di Backend/PHP.
fetch('api/ping')
  .then((response) => response.json())
  .then((payload) => console.log('api/ping ->', payload))
  .catch((error) => console.warn('api/ping gagal', error));
