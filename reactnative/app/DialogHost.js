import { useEffect, useState, Modal, View, Text, TextInput, Pressable, StyleSheet } from 'Sekat';

/**
 * Dimount SEKALI di App.js. Dengarkan 'dialog:prompt-request' dari
 * src/dialog.js (dipakai cuma di Android — iOS pakai Alert.prompt native),
 * tampilkan modal + TextInput, lalu balas lewat 'dialog:prompt-resolve'.
 */
export default function DialogHost({ app }) {
  const [request, setRequest] = useState(null);
  const [text, setText] = useState('');

  useEffect(() => app.events.on('dialog:prompt-request', (payload) => {
    setRequest(payload);
    setText(payload.value ?? '');
  }), [app]);

  if (!request) return null;

  const resolve = (value) => {
    app.events.emit('dialog:prompt-resolve', { id: request.id, value });
    setRequest(null);
  };

  return (
    <Modal transparent animationType="fade" visible onRequestClose={() => resolve(null)}>
      <View style={styles.backdrop}>
        <View style={styles.box}>
          <Text style={styles.title}>{request.title}</Text>
          <Text style={styles.message}>{request.message}</Text>
          <TextInput
            style={styles.input}
            value={text}
            onChangeText={setText}
            placeholder={request.placeholder}
            autoFocus
          />
          <View style={styles.actions}>
            <Pressable style={styles.button} onPress={() => resolve(null)}>
              <Text>Batal</Text>
            </Pressable>
            <Pressable style={[styles.button, styles.primary]} onPress={() => resolve(text)}>
              <Text style={styles.primaryText}>Simpan</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  box: { width: '100%', maxWidth: 360, backgroundColor: '#fff', borderRadius: 12, padding: 20 },
  title: { fontSize: 17, fontWeight: '600', marginBottom: 6 },
  message: { fontSize: 14, color: '#555', marginBottom: 12 },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 10, marginBottom: 16 },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12 },
  button: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 8 },
  primary: { backgroundColor: '#2563eb' },
  primaryText: { color: '#fff', fontWeight: '600' }
});
