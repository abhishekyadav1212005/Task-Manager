import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Screen } from '@/components/common/screen';
import { palette } from '@/constants/colors';
import { Radius, Shadow } from '@/constants/theme';
import { useTaskStore } from '@/store/task-store';
import { getUserInitial } from '@/utils/task-utils';

const settings = [
  { icon: 'cloud-offline-outline' as const, title: 'Local development data', detail: 'Data is temporary until the SQLite phase is connected.', tint: palette.lavender, color: palette.primary },
  { icon: 'notifications-outline' as const, title: 'Reminders', detail: 'Notification scheduling arrives in the calendar phase.', tint: palette.warningSoft, color: palette.warning },
  { icon: 'shield-checkmark-outline' as const, title: 'Account', detail: 'Demo mode is active until Supabase authentication is configured.', tint: palette.successSoft, color: palette.success },
];

export default function SettingsScreen() {
  const userName = useTaskStore((state) => state.userName);
  const setUserName = useTaskStore((state) => state.setUserName);
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(userName);
  const [nameError, setNameError] = useState('');

  const startEditing = () => {
    setDraftName(userName);
    setNameError('');
    setEditingName(true);
  };

  const cancelEditing = () => {
    setDraftName(userName);
    setNameError('');
    setEditingName(false);
  };

  const saveName = () => {
    const trimmed = draftName.trim();
    if (!trimmed) {
      setNameError('Please enter a user name.');
      return;
    }
    setUserName(trimmed);
    setNameError('');
    setEditingName(false);
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Settings</Text>
        <Text style={styles.subtitle}>Your TaskFlow workspace</Text>

        <View style={styles.profileCard}>
          <View style={styles.profileRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{getUserInitial(editingName ? draftName || userName : userName)}</Text>
            </View>
            <View style={styles.profileCopy}>
              <Text numberOfLines={1} style={styles.profileName}>{userName}’s workspace</Text>
              <Text style={styles.profileState}>Local demo mode</Text>
            </View>
            {editingName ? (
              <View style={styles.demoBadge}><Text style={styles.demoBadgeText}>DEMO</Text></View>
            ) : (
              <Pressable accessibilityLabel="Edit user name" onPress={startEditing} style={({ pressed }) => [styles.editButton, pressed && styles.editButtonPressed]}>
                <Ionicons color={palette.primary} name="pencil" size={13} />
                <Text style={styles.editButtonText}>Edit</Text>
              </Pressable>
            )}
          </View>

          {editingName ? (
            <View style={styles.editor}>
              <Text style={styles.editorLabel}>YOUR NAME</Text>
              <TextInput
                autoFocus
                maxLength={40}
                onChangeText={(value) => {
                  setDraftName(value);
                  if (nameError) setNameError('');
                }}
                onSubmitEditing={saveName}
                placeholder="Enter your name"
                placeholderTextColor="#AAA8B6"
                returnKeyType="done"
                style={[styles.nameInput, nameError && styles.nameInputError]}
                value={draftName}
              />
              {nameError ? <Text style={styles.nameError}>{nameError}</Text> : null}
              <View style={styles.editorActions}>
                <Pressable onPress={cancelEditing} style={({ pressed }) => [styles.cancelButton, pressed && styles.cancelButtonPressed]}>
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </Pressable>
                <Pressable onPress={saveName} style={({ pressed }) => [styles.saveButton, pressed && styles.saveButtonPressed]}>
                  <Text style={styles.saveButtonText}>Save</Text>
                </Pressable>
              </View>
            </View>
          ) : null}
        </View>

        <Text style={styles.sectionTitle}>Workspace setup</Text>
        <View style={styles.settingsCard}>
          {settings.map((item, index) => (
            <View key={item.title} style={[styles.settingRow, index > 0 && styles.settingBorder]}>
              <View style={[styles.settingIcon, { backgroundColor: item.tint }]}><Ionicons color={item.color} name={item.icon} size={19} /></View>
              <View style={styles.settingCopy}>
                <Text style={styles.settingTitle}>{item.title}</Text>
                <Text style={styles.settingDetail}>{item.detail}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.infoCard}>
          <Ionicons color={palette.primary} name="sparkles-outline" size={21} />
          <View style={styles.infoCopy}>
            <Text style={styles.infoTitle}>TaskFlow foundation</Text>
            <Text style={styles.infoText}>This build focuses on the premium mobile shell and live task metrics. Sign-in, durable offline storage, sync, preferences, and reminders are deliberately scheduled for their subsequent implementation phases.</Text>
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: 95, paddingHorizontal: 20, paddingTop: 10 },
  title: { color: palette.text, fontSize: 27, fontWeight: '800', letterSpacing: -0.7 },
  subtitle: { color: palette.textSecondary, fontSize: 13, fontWeight: '600', marginTop: 4 },
  profileCard: { backgroundColor: palette.surface, borderRadius: Radius.lg, marginTop: 22, padding: 16, ...Shadow },
  profileRow: { alignItems: 'center', flexDirection: 'row' },
  avatar: { alignItems: 'center', backgroundColor: palette.lavenderStrong, borderRadius: 24, height: 48, justifyContent: 'center', width: 48 },
  avatarText: { color: palette.primary, fontSize: 18, fontWeight: '800' },
  profileCopy: { flex: 1, marginLeft: 12 },
  profileName: { color: palette.text, fontSize: 15, fontWeight: '800' },
  profileState: { color: palette.textSecondary, fontSize: 12, fontWeight: '600', marginTop: 4 },
  demoBadge: { backgroundColor: palette.lavender, borderRadius: Radius.pill, paddingHorizontal: 8, paddingVertical: 5 },
  demoBadgeText: { color: palette.primary, fontSize: 9, fontWeight: '800', letterSpacing: 0.7 },
  editButton: { alignItems: 'center', backgroundColor: palette.lavender, borderRadius: Radius.pill, flexDirection: 'row', gap: 5, paddingHorizontal: 11, paddingVertical: 7 },
  editButtonPressed: { backgroundColor: palette.lavenderStrong },
  editButtonText: { color: palette.primary, fontSize: 12, fontWeight: '800' },
  editor: { borderTopColor: palette.border, borderTopWidth: 1, marginTop: 14, paddingTop: 14 },
  editorLabel: { color: palette.textSecondary, fontSize: 10, fontWeight: '800', letterSpacing: 0.9 },
  nameInput: { backgroundColor: palette.background, borderColor: palette.border, borderRadius: Radius.md, borderWidth: 1, color: palette.text, fontSize: 15, fontWeight: '700', marginTop: 8, minHeight: 46, paddingHorizontal: 13 },
  nameInputError: { borderColor: palette.danger },
  nameError: { color: palette.danger, fontSize: 12, fontWeight: '600', marginTop: 6 },
  editorActions: { flexDirection: 'row', gap: 10, justifyContent: 'flex-end', marginTop: 12 },
  cancelButton: { alignItems: 'center', backgroundColor: palette.background, borderColor: palette.border, borderRadius: Radius.sm, borderWidth: 1, justifyContent: 'center', minHeight: 38, paddingHorizontal: 14 },
  cancelButtonPressed: { backgroundColor: palette.border },
  cancelButtonText: { color: palette.textSecondary, fontSize: 13, fontWeight: '700' },
  saveButton: { alignItems: 'center', backgroundColor: palette.primary, borderRadius: Radius.sm, justifyContent: 'center', minHeight: 38, paddingHorizontal: 16 },
  saveButtonPressed: { backgroundColor: palette.primaryPressed },
  saveButtonText: { color: palette.surface, fontSize: 13, fontWeight: '800' },
  sectionTitle: { color: palette.text, fontSize: 17, fontWeight: '800', marginBottom: 12, marginTop: 30 },
  settingsCard: { backgroundColor: palette.surface, borderRadius: Radius.lg, paddingHorizontal: 14, ...Shadow },
  settingRow: { alignItems: 'center', flexDirection: 'row', minHeight: 76 },
  settingBorder: { borderTopColor: palette.border, borderTopWidth: 1 },
  settingIcon: { alignItems: 'center', borderRadius: 11, height: 38, justifyContent: 'center', width: 38 },
  settingCopy: { flex: 1, marginLeft: 12 },
  settingTitle: { color: palette.text, fontSize: 13, fontWeight: '800' },
  settingDetail: { color: palette.textSecondary, fontSize: 11, lineHeight: 15, marginTop: 3 },
  infoCard: { alignItems: 'flex-start', backgroundColor: palette.lavender, borderRadius: Radius.md, flexDirection: 'row', gap: 10, marginTop: 24, padding: 16 },
  infoCopy: { flex: 1 },
  infoTitle: { color: '#4C4774', fontSize: 14, fontWeight: '800' },
  infoText: { color: '#625D85', fontSize: 12, lineHeight: 18, marginTop: 5 },
});
