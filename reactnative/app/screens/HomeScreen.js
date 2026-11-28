import { View, Text, Pressable, StyleSheet, ScreenLayout } from 'Sekat';

const featureCards = [
  ['Kernel dipakai ulang', 'store.js, events.js, http.js, resource.js, slug.js disalin apa adanya dari sekatjs (web) — murni JS, tanpa DOM.'],
  ['Navigator ditulis ulang', 'Tidak ada location/history di RN — app/router.js versi sendiri, stack navigasi di memori.'],
  ['Dialog: Alert.alert() asli', 'app.dialog.alert/confirm memanggil Alert.alert() native RN langsung — bukan tiruan seperti di web.'],
  ['Tanpa CSS', 'Styling pakai StyleSheet RN, bukan Bulma/Tailwind seperti demo web.']
];

export default function HomeScreen({ router }) {
  return (
    <ScreenLayout title="Sekat UI — React Native" router={router}>
      <Text style={styles.subtitle}>Kernel data dipakai ulang dari sekatjs (web), UI-nya ditulis ulang native.</Text>

      <View style={styles.buttons}>
        <Pressable style={styles.primaryButton} onPress={() => router.navigate('/form')}>
          <Text style={styles.primaryButtonText}>Contoh form</Text>
        </Pressable>
        <Pressable
          style={styles.button}
          onPress={() => router.navigate('/task/99', {
            state: { catatan: 'Dikirim dari Beranda lewat router.navigate()', waktu: new Date().toLocaleTimeString('id-ID') }
          })}
        >
          <Text>Navigate + kirim data ke Task</Text>
        </Pressable>
      </View>

      {featureCards.map(([title, body]) => (
        <View key={title} style={styles.card}>
          <Text style={styles.cardTitle}>{title}</Text>
          <Text style={styles.cardBody}>{body}</Text>
        </View>
      ))}
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  subtitle: { color: '#555' },
  buttons: { gap: 10 },
  primaryButton: { backgroundColor: '#2563eb', padding: 12, borderRadius: 10, alignItems: 'center' },
  primaryButtonText: { color: '#fff', fontWeight: '600' },
  button: { borderWidth: 1, borderColor: '#ddd', padding: 12, borderRadius: 10, alignItems: 'center' },
  card: { borderWidth: 1, borderColor: '#eee', borderRadius: 10, padding: 14, gap: 4 },
  cardTitle: { fontWeight: '600' },
  cardBody: { color: '#555', fontSize: 13 }
});
