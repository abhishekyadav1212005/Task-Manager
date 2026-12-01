import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { palette } from '@/constants/colors';
import { Radius, Shadow } from '@/constants/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

interface StatCardProps {
  label: string;
  value: number | string;
  icon: IconName;
  accent: string;
  tint: string;
}

export function StatCard({ label, value, icon, accent, tint }: StatCardProps) {
  return (
    <View style={styles.card}>
      <View style={[styles.icon, { backgroundColor: tint }]}>
        <Ionicons color={accent} name={icon} size={18} />
      </View>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: palette.surface,
    borderRadius: Radius.md,
    flex: 1,
    minHeight: 120,
    padding: 14,
    ...Shadow,
  },
  icon: { alignItems: 'center', borderRadius: 10, height: 34, justifyContent: 'center', width: 34 },
  value: { color: palette.text, fontSize: 24, fontWeight: '800', letterSpacing: -0.6, marginTop: 12 },
  label: { color: palette.textSecondary, fontSize: 12, fontWeight: '600', marginTop: 2 },
});
