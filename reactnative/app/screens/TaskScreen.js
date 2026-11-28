import { View, Text, StyleSheet, ScreenLayout } from 'Sekat';

export default function TaskScreen({ router, params, state }) {
  return (
    <ScreenLayout title={`Task #${params.id}`} router={router}>
      <Text style={styles.text}>Rute "/task/:id" menerima parameter id = {params.id}.</Text>
      {state ? (
        <View style={styles.box}>
          <Text style={styles.label}>Data dikirim lewat navigate(path, {'{ state }'}):</Text>
          <Text style={styles.code}>{JSON.stringify(state, null, 2)}</Text>
        </View>
      ) : null}
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  text: { color: '#555' },
  box: { gap: 6 },
  label: { color: '#555', fontSize: 13 },
  code: { fontFamily: 'monospace', backgroundColor: '#f3f4f6', padding: 10, borderRadius: 8 }
});
