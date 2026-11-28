import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useState, SafeAreaView, View, Text, Pressable, StyleSheet } from 'Sekat';
import { createApp } from './app/createApp.js';
import { Router } from './app/router.js';
import RouterView from './app/RouterView.js';
import DialogHost from './app/DialogHost.js';
import { routes } from './app/routes.js';

/** Peran sama seperti public/main.js di sekatjs: bikin app, pasang routes,
 *  render navigator + dialog host. Tab bawah di sini gantinya navbar web. */
const NAV_ITEMS = [
  { path: '/', label: 'Beranda' },
  { path: '/form', label: 'Form' },
  { path: '/dialog', label: 'Dialog' },
  { path: '/news', label: 'News' }
];

export default function App() {
  const app = useMemo(() => createApp(), []);
  const router = useMemo(() => new Router({ routes, events: app.events }), [app]);
  const [activePath, setActivePath] = useState(router.path);

  useEffect(() => router.subscribe(() => setActivePath(router.path)), [router]);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.content}>
        <RouterView app={app} router={router} />
      </View>

      <View style={styles.nav}>
        {NAV_ITEMS.map((item) => {
          const active = activePath === item.path;
          return (
            <Pressable key={item.path} style={styles.navItem} onPress={() => router.navigate(item.path, { replace: true })}>
              <Text style={[styles.navLabel, active && styles.navLabelActive]}>{item.label}</Text>
            </Pressable>
          );
        })}
      </View>

      <DialogHost app={app} />
      <StatusBar style="auto" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fff' },
  content: { flex: 1 },
  nav: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: '#eee' },
  navItem: { flex: 1, padding: 12, alignItems: 'center' },
  navLabel: { fontWeight: '500', color: '#777' },
  navLabelActive: { color: '#2563eb', fontWeight: '700' }
});
