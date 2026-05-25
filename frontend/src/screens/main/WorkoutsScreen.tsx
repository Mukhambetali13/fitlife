import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Platform, ActivityIndicator,
} from 'react-native';
import { api, Workout } from '../../api/client';
import { colors, typography, spacing, radius, shadows } from '../../theme';

export default function WorkoutsScreen() {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getRecommendedWorkouts()
      .then(setWorkouts)
      .catch(() => setWorkouts([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>Тренировки</Text>
      <Text style={styles.subtitle}>Рекомендованные программы</Text>

      {workouts.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>◈</Text>
          <Text style={styles.emptyText}>Тренировки появятся после онбординга</Text>
        </View>
      ) : (
        workouts.map(w => (
          <View key={w.id} style={[styles.card, shadows.sm]}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardIcon}>{w.location === 'gym' ? '🏋️' : '🏠'}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardName}>{w.name}</Text>
                <Text style={styles.cardMeta}>{w.duration_min} мин · {w.calories_est} ккал</Text>
              </View>
            </View>
            {w.exercises.slice(0, 4).map((ex, i) => (
              <Text key={i} style={styles.exItem}>• {ex.name_ru || `Упражнение ${i + 1}`}</Text>
            ))}
            <TouchableOpacity style={styles.btn} activeOpacity={0.85}>
              <Text style={styles.btnText}>Открыть программу</Text>
            </TouchableOpacity>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content:   { paddingHorizontal: spacing.xl, paddingTop: Platform.OS === 'ios' ? 60 : 24, paddingBottom: 100 },
  center:    { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
  title:     { ...typography.displayM, color: colors.textPrimary },
  subtitle:  { ...typography.bodyS, color: colors.textSecondary, marginTop: 4, marginBottom: spacing.xl },
  empty:     { alignItems: 'center', paddingVertical: spacing.huge },
  emptyIcon: { fontSize: 40, marginBottom: spacing.md },
  emptyText: { ...typography.body, color: colors.textSecondary, textAlign: 'center' },
  card:      {
    backgroundColor: colors.bg, borderRadius: radius.lg,
    borderWidth: 0.5, borderColor: colors.border, padding: spacing.lg, marginBottom: spacing.md,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.md },
  cardIcon:   { fontSize: 24 },
  cardName:   { ...typography.h3, color: colors.textPrimary },
  cardMeta:   { ...typography.caption, color: colors.textSecondary, marginTop: 2 },
  exItem:     { ...typography.bodyS, color: colors.textSecondary, marginBottom: 3 },
  btn:        {
    marginTop: spacing.md, backgroundColor: colors.primary,
    borderRadius: radius.md, paddingVertical: 12, alignItems: 'center',
  },
  btnText:    { ...typography.h3, color: colors.white },
});
