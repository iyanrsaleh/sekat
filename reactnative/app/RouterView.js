import { useEffect, useState, BackHandler, View, Text } from 'Sekat';

/**
 * Render screen yang cocok dengan path aktif router, dan dengarkan tombol
 * back fisik Android lewat BackHandler (padanan tombol back browser di web).
 */
export default function RouterView({ app, router }) {
  const [, forceUpdate] = useState(0);

  useEffect(() => router.subscribe(() => forceUpdate((n) => n + 1)), [router]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => router.back());
    return () => subscription.remove();
  }, [router]);

  const found = router.match();
  if (!found) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Text>404 — rute "{router.path}" tidak ditemukan.</Text>
      </View>
    );
  }

  const Screen = found.route.component;
  return <Screen app={app} router={router} params={found.params} state={router.state} />;
}
