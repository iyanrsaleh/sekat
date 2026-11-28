/**
 * Satu pintu impor untuk React + React Native yang dipakai berulang di tiap
 * screen — supaya tidak ada 2 baris import 'react'/'react-native' yang sama
 * diketik ulang di setiap file. Cuma re-export API bawaan, bukan abstraksi
 * atau komponen baru — tambah satu baris export di sini kalau screen baru
 * butuh primitive yang belum ada, jangan import langsung dari 'react-native'
 * lagi di file screen.
 */
export { useState, useEffect, useMemo, useCallback, useRef } from 'react';
export {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Modal,
  ScrollView,
  Image,
  ActivityIndicator,
  BackHandler,
  SafeAreaView
} from 'react-native';
/**
 * ScreenLayout ikut di sini (bukan cuma primitive react/react-native) supaya
 * tiap screen cukup SATU baris import. ScreenLayout.js sendiri sengaja TIDAK
 * import dari file ini (import 'react-native' langsung) — kalau ikut, jadi
 * circular (native.js -> ScreenLayout.js -> native.js).
 */
export { default as ScreenLayout } from './ScreenLayout.js';
