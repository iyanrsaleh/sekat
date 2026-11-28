import { Alert, Platform } from 'react-native';

let seq = 0;

/**
 * Dialog ala Alert.alert() React Native — tapi di sini KITA memang di RN,
 * jadi alert/confirm literally memanggil Alert.alert() native, bukan meniru.
 * prompt() beda: Alert.prompt cuma ada di iOS, Android tidak punya versi
 * native-nya sama sekali. Untuk Android, prompt menunggu komponen <DialogHost>
 * (lihat app/DialogHost.js, dimount sekali di App.js) lewat app.events —
 * satu-satunya cara dapat input teks cross-platform tanpa Alert.prompt native.
 */
export function createDialog(app) {
  return {
    alert(message, title = 'Informasi') {
      return new Promise((resolve) => {
        Alert.alert(title, message, [{ text: 'OK', onPress: () => resolve(undefined) }], { cancelable: false });
      });
    },

    confirm(message, title = 'Konfirmasi') {
      return new Promise((resolve) => {
        Alert.alert(title, message, [
          { text: 'Batal', style: 'cancel', onPress: () => resolve(false) },
          { text: 'Lanjutkan', onPress: () => resolve(true) }
        ], { cancelable: false });
      });
    },

    prompt(message, { title = 'Input', placeholder = '', value = '' } = {}) {
      if (Platform.OS === 'ios' && typeof Alert.prompt === 'function') {
        return new Promise((resolve) => {
          Alert.prompt(
            title,
            message,
            [
              { text: 'Batal', style: 'cancel', onPress: () => resolve(null) },
              { text: 'Simpan', onPress: (text) => resolve(text ?? null) }
            ],
            'default',
            value
          );
        });
      }

      return new Promise((resolve) => {
        const id = ++seq;
        const off = app.events.on('dialog:prompt-resolve', ({ id: resolvedId, value: resolvedValue }) => {
          if (resolvedId !== id) return;
          off();
          resolve(resolvedValue);
        });
        app.events.emit('dialog:prompt-request', { id, title, message, placeholder, value });
      });
    }
  };
}
