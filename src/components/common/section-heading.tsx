import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { palette } from '@/constants/colors';

interface SectionHeadingProps {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
  accessory?: ReactNode;
}

export function SectionHeading({ title, actionLabel, onAction, accessory }: SectionHeadingProps) {
  return (
    <View style={styles.row}>
      <Text style={styles.title}>{title}</Text>
      {accessory}
      {actionLabel && onAction ? (
        <Pressable accessibilityRole="button" hitSlop={8} onPress={onAction} style={styles.action}>
          <Text style={styles.actionText}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14 },
  title: { color: palette.text, fontSize: 19, fontWeight: '700', letterSpacing: -0.3 },
  action: { paddingVertical: 4 },
  actionText: { color: palette.primary, fontSize: 14, fontWeight: '700' },
});
