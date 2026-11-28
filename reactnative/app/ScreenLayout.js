import { ScrollView, View, Text, Pressable, StyleSheet } from 'react-native';

/**
 * Bingkai halaman: judul + tombol kembali (kalau stack navigasi > 1).
 * Peran mirip shell navbar di index.html demo web, tapi per-screen.
 */
export default function ScreenLayout({ title, router, children }) {
  const canGoBack = router.stack.length > 1;
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        {canGoBack && (
          <Pressable onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backText}>← Kembali</Text>
          </Pressable>
        )}
        <Text style={styles.title}>{title}</Text>
      </View>
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, gap: 16, paddingBottom: 40 },
  header: { gap: 4 },
  backButton: { alignSelf: 'flex-start', marginBottom: 4 },
  backText: { color: '#2563eb', fontWeight: '600' },
  title: { fontSize: 22, fontWeight: '700' }
});
