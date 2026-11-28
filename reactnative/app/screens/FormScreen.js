import { useState, View, Text, TextInput, Pressable, StyleSheet, ScreenLayout } from 'Sekat';

const PRIORITAS_OPTIONS = ['rendah', 'sedang', 'tinggi'];
const KATEGORI_OPTIONS = ['umum', 'teknis', 'desain'];

/**
 * Padanan public/pages/form.js di demo web: submit → app.dialog.alert() →
 * navigate('/') terprogram. RN tidak punya <select>/radio native, jadi
 * "chip" (Pressable) dipakai sebagai pengganti — bukan dari kernel, ini
 * keputusan UI screen ini sendiri.
 */
export default function FormScreen({ app, router }) {
  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [prioritas, setPrioritas] = useState('sedang');
  const [kategori, setKategori] = useState('umum');
  const [setuju, setSetuju] = useState(false);
  const [errors, setErrors] = useState({});

  const submit = async () => {
    const nextErrors = {};
    if (nama.trim().length < 3) nextErrors.nama = 'Minimal 3 karakter.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) nextErrors.email = 'Format email tidak valid.';
    if (!setuju) nextErrors.setuju = 'Harus disetujui.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    await app.dialog.alert(JSON.stringify({ nama, email, prioritas, kategori, setuju }, null, 2), 'Data form');
    router.navigate('/', { replace: true });
  };

  return (
    <ScreenLayout title="Form" router={router}>
      <View style={styles.field}>
        <Text style={styles.label}>Nama</Text>
        <TextInput style={styles.input} value={nama} onChangeText={setNama} placeholder="Nama lengkap" />
        {errors.nama ? <Text style={styles.error}>{errors.nama}</Text> : null}
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          placeholder="nama@contoh.com"
          keyboardType="email-address"
          autoCapitalize="none"
        />
        {errors.email ? <Text style={styles.error}>{errors.email}</Text> : null}
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Prioritas</Text>
        <View style={styles.chipRow}>
          {PRIORITAS_OPTIONS.map((option) => (
            <Pressable
              key={option}
              style={[styles.chip, prioritas === option && styles.chipActive]}
              onPress={() => setPrioritas(option)}
            >
              <Text style={prioritas === option ? styles.chipTextActive : styles.chipText}>{option}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Kategori</Text>
        <View style={styles.chipRow}>
          {KATEGORI_OPTIONS.map((option) => (
            <Pressable
              key={option}
              style={[styles.chip, kategori === option && styles.chipActive]}
              onPress={() => setKategori(option)}
            >
              <Text style={kategori === option ? styles.chipTextActive : styles.chipText}>{option}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <Pressable style={styles.checkboxRow} onPress={() => setSetuju((value) => !value)}>
        <View style={[styles.checkbox, setuju && styles.checkboxChecked]} />
        <Text>Saya setuju dengan ketentuan.</Text>
      </Pressable>
      {errors.setuju ? <Text style={styles.error}>{errors.setuju}</Text> : null}

      <Pressable style={styles.submitButton} onPress={submit}>
        <Text style={styles.submitText}>Kirim</Text>
      </Pressable>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  field: { gap: 6 },
  label: { fontWeight: '600' },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 10 },
  error: { color: '#dc2626', fontSize: 12 },
  chipRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  chip: { borderWidth: 1, borderColor: '#ddd', borderRadius: 999, paddingVertical: 6, paddingHorizontal: 14 },
  chipActive: { backgroundColor: '#2563eb', borderColor: '#2563eb' },
  chipText: { color: '#333' },
  chipTextActive: { color: '#fff' },
  checkboxRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  checkbox: { width: 20, height: 20, borderWidth: 1, borderColor: '#999', borderRadius: 4 },
  checkboxChecked: { backgroundColor: '#2563eb', borderColor: '#2563eb' },
  submitButton: { backgroundColor: '#2563eb', padding: 12, borderRadius: 10, alignItems: 'center', marginTop: 8 },
  submitText: { color: '#fff', fontWeight: '600' }
});
