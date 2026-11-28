import { View, Text, Pressable, StyleSheet, ScreenLayout } from 'Sekat';

export default function DialogScreen({ app, router }) {
  const onAlert = () => app.dialog.alert('Halo dari app.dialog.alert().', 'Sapaan');

  const onConfirm = async () => {
    const ok = await app.dialog.confirm('Lanjutkan aksi demo ini?');
    await app.dialog.alert(ok ? 'Dipilih: Lanjutkan' : 'Dibatalkan', 'Hasil');
  };

  const onPrompt = async () => {
    const name = await app.dialog.prompt('Siapa nama Anda?', { placeholder: 'Nama' });
    if (name) await app.dialog.alert(`Halo, ${name}!`, 'Hasil');
  };

  return (
    <ScreenLayout title="Dialog" router={router}>
      <Text style={styles.subtitle}>
        app.dialog.alert/confirm memanggil Alert.alert() native RN langsung. prompt() di
        Android pakai modal sendiri (DialogHost) karena Alert.prompt cuma ada di iOS.
      </Text>
      <View style={styles.buttons}>
        <Pressable style={styles.primaryButton} onPress={onAlert}>
          <Text style={styles.primaryText}>Alert</Text>
        </Pressable>
        <Pressable style={styles.button} onPress={onConfirm}>
          <Text>Confirm</Text>
        </Pressable>
        <Pressable style={styles.button} onPress={onPrompt}>
          <Text>Prompt</Text>
        </Pressable>
      </View>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  subtitle: { color: '#555' },
  buttons: { gap: 10 },
  primaryButton: { backgroundColor: '#2563eb', padding: 12, borderRadius: 10, alignItems: 'center' },
  primaryText: { color: '#fff', fontWeight: '600' },
  button: { borderWidth: 1, borderColor: '#ddd', padding: 12, borderRadius: 10, alignItems: 'center' }
});
