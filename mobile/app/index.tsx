import { useState } from "react";
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import palette from "../../palette.json";

const PRESETS = [
  { name: "Burnt Sienna", bg: palette.surfaces.bg, accent: palette.accent.primary },
  { name: "Tuscan Clay", bg: "#F7F5EE", accent: "#E15E4D" },
  { name: "Sun-Bleached Linen", bg: "#FDFDFB", accent: "#CD825C" },
  { name: "Roman Ochre", bg: "#F9F8F2", accent: "#E19C51" },
] as const;

export default function SiennaMobileScreen() {
  const [presetIdx, setPresetIdx] = useState(0);
  const current = PRESETS[presetIdx];

  const handleShareTokens = async () => {
    const css = `:root {\n  --sienna-bg: ${current.bg};\n  --sienna-fg: ${palette.surfaces.fg};\n  --sienna-accent: ${current.accent};\n}`;
    await Share.share({ title: "Sienna Theme Tokens", message: css });
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: current.bg }]}>
      <StatusBar style="dark" backgroundColor={current.bg} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <Text style={styles.title}>
            Sienna<Text style={{ color: current.accent }}>.</Text>
          </Text>
          <Text style={styles.subtitle}>
            Warm parchment and burnt terracotta synced across desktop, web, iOS, and Android.
          </Text>
        </View>

        <Text style={styles.sectionTitle}>Mineral presets</Text>
        <View style={styles.grid}>
          {PRESETS.map((preset, idx) => {
            const active = idx === presetIdx;
            return (
              <Pressable
                key={preset.name}
                onPress={() => setPresetIdx(idx)}
                style={[
                  styles.presetCard,
                  {
                    backgroundColor: active ? "#FFFFFF" : palette.surfaces.bgSubtle,
                    borderColor: active ? current.accent : palette.surfaces.border,
                  },
                ]}
              >
                <View style={[styles.dot, { backgroundColor: preset.accent }]} />
                <Text style={styles.presetName}>{preset.name}</Text>
                <Text style={styles.mono}>{preset.accent}</Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.sectionTitle}>ANSI 0-15 palette</Text>
        <View style={styles.ansiGrid}>
          {palette.ansi.map((slot) => (
            <View key={slot.slot} style={styles.ansiCell}>
              <View style={[styles.ansiColor, { backgroundColor: slot.hex }]} />
              <Text style={styles.ansiLabel}>
                {slot.slot} {slot.hex}
              </Text>
            </View>
          ))}
        </View>

        <Pressable
          onPress={handleShareTokens}
          style={[styles.cta, { backgroundColor: current.accent }]}
        >
          <Text style={[styles.ctaText, { color: current.bg }]}>Share Sienna CSS tokens</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: 20, gap: 18 },
  hero: { paddingTop: 12, gap: 8 },
  title: { fontSize: 44, fontWeight: "800", letterSpacing: -1.4, color: "#1a1a1a" },
  subtitle: { fontSize: 16, lineHeight: 24, color: "#655f57" },
  sectionTitle: { fontSize: 18, fontWeight: "700", color: "#1a1a1a", marginTop: 8 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  presetCard: {
    width: "48%",
    borderRadius: 14,
    borderWidth: 1.5,
    padding: 14,
    gap: 6,
  },
  dot: { width: 16, height: 16, borderRadius: 999 },
  presetName: { fontSize: 15, fontWeight: "700", color: "#1a1a1a" },
  mono: { fontSize: 13, color: "#655f57", fontFamily: "Courier" },
  ansiGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  ansiCell: {
    width: "23%",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#d5d0c8",
    padding: 6,
    backgroundColor: "#FFFFFF",
    gap: 4,
  },
  ansiColor: { height: 26, borderRadius: 6, borderWidth: 0.5, borderColor: "#d5d0c8" },
  ansiLabel: { fontSize: 11, color: "#1a1a1a", fontFamily: "Courier" },
  cta: { borderRadius: 999, paddingVertical: 14, alignItems: "center", marginTop: 8 },
  ctaText: { fontSize: 15, fontWeight: "700" },
});
