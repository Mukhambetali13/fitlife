import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform, Alert,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, logout } from '../../store';
import { colors, typography, spacing, radius } from '../../theme';

export default function ProfileScreen() {
  const dispatch = useDispatch();
  const user = useSelector((s: RootState) => s.auth.user);

  const handleLogout = () => {
    Alert.alert('Выход', 'Выйти из аккаунта?', [
      { text: 'Отмена', style: 'cancel' },
      { text: 'Выйти', style: 'destructive', onPress: () => dispatch(logout()) },
    ]);
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{(user?.name ?? '?')[0].toUpperCase()}</Text>
        </View>
        <Text style={styles.name}>{user?.name ?? 'Пользователь'}</Text>
        <Text style={styles.email}>{user?.email ?? ''}</Text>
      </View>

      <Text style={styles.sectionLabel}>НАСТРОЙКИ</Text>
      {[
        { icon: '◷', label: 'Режим дня', sub: 'Пробуждение, работа, сон' },
        { icon: '◎', label: 'Цели', sub: 'Вес, тип тренировок' },
        { icon: '◉', label: 'Уведомления', sub: 'Напоминания о тренировках' },
      ].map(item => (
        <TouchableOpacity key={item.label} style={styles.row} activeOpacity={0.7}>
          <Text style={styles.rowIcon}>{item.icon}</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.rowLabel}>{item.label}</Text>
            <Text style={styles.rowSub}>{item.sub}</Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>
      ))}

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.85}>
        <Text style={styles.logoutText}>Выйти</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container:   { flex: 1, backgroundColor: colors.bg },
  content:     { paddingHorizontal: spacing.xl, paddingTop: Platform.OS === 'ios' ? 60 : 24, paddingBottom: 100 },
  header:      { alignItems: 'center', marginBottom: spacing.xxxl },
  avatar:      {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: colors.primaryFaded, alignItems: 'center', justifyContent: 'center',
    marginBottom: spacing.md,
  },
  avatarText:  { ...typography.displayM, color: colors.primary },
  name:        { ...typography.h1, color: colors.textPrimary },
  email:       { ...typography.bodyS, color: colors.textSecondary, marginTop: 4 },
  sectionLabel:{ ...typography.micro, color: colors.textMuted, marginBottom: spacing.sm },
  row:         {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    padding: spacing.md, borderRadius: radius.lg,
    borderWidth: 0.5, borderColor: colors.border, marginBottom: spacing.sm,
  },
  rowIcon:     { fontSize: 18, color: colors.primary },
  rowLabel:    { ...typography.h3, color: colors.textPrimary },
  rowSub:      { ...typography.caption, color: colors.textSecondary, marginTop: 2 },
  chevron:     { ...typography.h2, color: colors.textMuted },
  logoutBtn:   {
    marginTop: spacing.xxxl, borderRadius: radius.lg,
    borderWidth: 0.5, borderColor: colors.dangerLight,
    backgroundColor: colors.dangerLight, paddingVertical: 14, alignItems: 'center',
  },
  logoutText:  { ...typography.h3, color: colors.danger },
});
