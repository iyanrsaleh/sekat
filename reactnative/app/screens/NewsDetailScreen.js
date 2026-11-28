import { useEffect, useState, View, Text, Image, ActivityIndicator, StyleSheet, ScreenLayout } from 'Sekat';
import { getPhotos } from '../api.js';
import { slugify } from '../../src/slug.js';

export default function NewsDetailScreen({ app, router, params }) {
  const [state, setState] = useState({ status: 'loading' });

  useEffect(() => {
    let active = true;
    getPhotos(app)
      .then((photos) => {
        if (!active) return;
        const photo = photos.find((item) => slugify(item.title) === params.slug);
        setState(photo ? { status: 'ready', photo } : { status: 'not-found' });
      })
      .catch((error) => { if (active) setState({ status: 'error', error }); });
    return () => { active = false; };
  }, [app, params.slug]);

  return (
    <ScreenLayout title="Detail News" router={router}>
      {state.status === 'loading' ? <ActivityIndicator style={styles.spinner} /> : null}
      {state.status === 'not-found' ? <Text>Berita tidak ditemukan.</Text> : null}
      {state.status === 'error' ? <Text style={styles.error}>Gagal memuat detail: {state.error.message}</Text> : null}
      {state.status === 'ready' ? (
        <View style={styles.box}>
          <Image source={{ uri: state.photo.url }} style={styles.image} />
          <Text style={styles.title}>{state.photo.title}</Text>
          <Text style={styles.meta}>Album #{state.photo.albumId} · Foto #{state.photo.id}</Text>
        </View>
      ) : null}
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  spinner: { marginTop: 24 },
  error: { color: '#dc2626' },
  box: { gap: 8 },
  image: { width: '100%', height: 220, borderRadius: 10 },
  title: { fontSize: 18, fontWeight: '700' },
  meta: { color: '#555' }
});
