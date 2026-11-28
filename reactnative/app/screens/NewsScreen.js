import { useEffect, useState, Text, Image, Pressable, ActivityIndicator, StyleSheet, ScreenLayout } from 'Sekat';
import { getPhotos } from '../api.js';
import { slugify } from '../../src/slug.js';

export default function NewsScreen({ app, router }) {
  const [state, setState] = useState({ status: 'loading', photos: [] });

  useEffect(() => {
    let active = true;
    setState({ status: 'loading', photos: [] });
    getPhotos(app)
      .then((photos) => { if (active) setState({ status: 'ready', photos }); })
      .catch((error) => { if (active) setState({ status: 'error', error }); });
    return () => { active = false; };
  }, [app]);

  return (
    <ScreenLayout title="News" router={router}>
      <Text style={styles.subtitle}>
        Data dari jsonplaceholder.typicode.com/photos lewat app.http, di-cache di app.store
        (resource didaftarkan di app/api.js, sama pola dengan public/api.js di demo web).
      </Text>

      {state.status === 'loading' ? <ActivityIndicator style={styles.spinner} /> : null}
      {state.status === 'error' ? <Text style={styles.error}>Gagal memuat data: {state.error.message}</Text> : null}

      {state.status === 'ready' ? state.photos.map((photo) => (
        <Pressable
          key={photo.id}
          style={styles.card}
          onPress={() => router.navigate(`/news/${slugify(photo.title)}`)}
        >
          <Image source={{ uri: photo.thumbnailUrl }} style={styles.thumb} />
          <Text style={styles.cardTitle}>{photo.title}</Text>
        </Pressable>
      )) : null}
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  subtitle: { color: '#555' },
  spinner: { marginTop: 24 },
  error: { color: '#dc2626' },
  card: { flexDirection: 'row', gap: 12, alignItems: 'center', borderWidth: 1, borderColor: '#eee', borderRadius: 10, padding: 10 },
  thumb: { width: 56, height: 56, borderRadius: 8 },
  cardTitle: { flex: 1, fontWeight: '500' }
});
