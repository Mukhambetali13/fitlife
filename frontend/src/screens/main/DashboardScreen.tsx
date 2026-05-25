import React, { useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  RefreshControl, Platform,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState, fetchTodayPlan, logWeightThunk } from '../../store';
import { colors, typography, spacing, radius, shadows } from '../../theme';

function MetricCard({ label, value, unit, delta, deltaGood }: {
  label: string; value: string; unit?: string;
  delta?: string; deltaGood?: boolean;
}) {
  return (
    <View style={metricStyles.card}>
      <Text style={metricStyles.label}>{label}</Text>
      <Text style={metricStyles.value}>
        {value}<Text style={metricStyles.unit}> {unit}</Text>
      </Text>
      {delta && (
        <Text style={[metricStyles.delta, { color: deltaGood ? colors.primary : colors.warning }]}>
          {delta}
        </Text>
      )}
    </View>
  );
}

const metricStyles = StyleSheet.create({
  card:  {
    flex: 1, backgroundColor: colors.bgSecondary,
    borderRadius: radius.md, padding: spacing.md,
  },
  label: { ...typography.caption, color: colors.textSecondary, marginBottom: 4 },
  value: { ...typography.displayM, color: colors.textPrimary },
  unit:  { ...typography.bodyS, color: colors.textSecondary, fontWeight: '400' },
  delta: { ...typography.caption, marginTop: 3 },
});

export default function DashboardScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const { today, loading } = useSelector((s: RootState) => s.schedule);
  const user = useSelector((s: RootState) => s.auth.user);

  useEffect(() => { dispatch(fetchTodayPlan()); }, []);

  const workout = today?.workout;
  const tips    = today?.tips ?? [];

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Доброе утро';
    if (h < 18) return 'Добрый день';
    return 'Добрый вечер';
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={() => dispatch(fetchTodayPlan())} />}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>{greeting()}</Text>
          <Text style={styles.name}>{user?.name ?? 'Пользователь'}</Text>
        </View>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{(user?.name ?? 'A')[0].toUpperCase()}</Text>
        </View>
      </View>

      {/* Metrics */}
      <View style={styles.metricsRow}>
        <MetricCard label="Вес" value="84.2" unit="кг" delta="−0.8 за неделю" deltaGood />
        <MetricCard label="Сон" value="6.5" unit="ч" delta="⚠ маловато" deltaGood={false} />
      </View>
      <View style={[styles.metricsRow, { marginTop: spacing.sm }]}>
        <MetricCard label="Калории" value="1840" unit="ккал" delta="✓ в норме" deltaGood />
        <MetricCard label="Шаги" value="7 200" delta="цель 10 000" deltaGood={false} />
      </View>

      {/* Tips */}
      {tips.map((tip, i) => (
        <View key={i} style={[styles.tipCard, i > 0 && { marginTop: spacing.xs }]}>
          <Text style={styles.tipIcon}>💡</Text>
          <Text style={styles.tipText}>{tip}</Text>
        </View>
      ))}
      {tips.length === 0 && (
        <View style={styles.tipCard}>
          <Text style={styles.tipIcon}>💡</Text>
          <Text style={styles.tipText}>Всё в норме сегодня — продолжай в том же духе!</Text>
        </View>
      )}

      {/* Today's workout */}
      <Text style={styles.sectionTitle}>Тренировка сегодня</Text>
      {workout ? (
        <View style={[styles.workoutCard, shadows.md]}>
          <View style={styles.workoutHeader}>
            <View style={styles.workoutIconWrap}>
              <Text style={styles.workoutIcon}>{workout.location === 'gym' ? '🏋️' : '🏠'}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.workoutName}>{workout.name}</Text>
              <Text style={styles.workoutMeta}>{workout.duration_min} мин · {workout.calories_est} ккал</Text>
            </View>
            <View style={styles.workoutTimeBadge}>
              <Text style={styles.workoutTimeText}>
                {new Date(workout.scheduled_at).getHours().toString().padStart(2,'0')}:
                {new Date(workout.scheduled_at).getMinutes().toString().padStart(2,'0')}
              </Text>
            </View>
          </View>
          <View style={styles.workoutExList}>
            {workout.exercises.slice(0, 3).map((ex, i) => (
              <Text key={i} style={styles.workoutExItem}>• {ex.name_ru}</Text>
            ))}
            {workout.exercises.length > 3 && (
              <Text style={styles.workoutExMore}>+ ещё {workout.exercises.length - 3}</Text>
            )}
          </View>
          <TouchableOpacity style={styles.startBtn} activeOpacity={0.85}>
            <Text style={styles.startBtnText}>Начать тренировку</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.restCard}>
          <Text style={styles.restIcon}>🛋️</Text>
          <Text style={styles.restText}>Сегодня день отдыха. Лёгкая прогулка не помешает!</Text>
        </View>
      )}

      {/* Quick weight log */}
      <Text style={styles.sectionTitle}>Записать вес</Text>
      <View style={styles.weightLogRow}>
        {[83.5, 84.0, 84.5, 85.0].map(w => (
          <TouchableOpacity
            key={w}
            style={styles.weightChip}
            onPress={() => dispatch(logWeightThunk({ kg: w }))}
            activeOpacity={0.7}
          >
            <Text style={styles.weightChipText}>{w}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container:  { flex: 1, backgroundColor: colors.bg },
  content:    { paddingHorizontal: spacing.xl, paddingTop: Platform.OS === 'ios' ? 60 : 24, paddingBottom: 100 },

  header:     { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.xl },
  greeting:   { ...typography.bodyS, color: colors.textSecondary },
  name:       { ...typography.h1, color: colors.textPrimary },
  avatar:     {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: colors.accentLight, alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { ...typography.h3, color: colors.accent },

  metricsRow: { flexDirection: 'row', gap: spacing.sm },

  tipCard:    {
    flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start',
    backgroundColor: colors.primaryFaded, borderWidth: 0.5,
    borderColor: colors.primaryBorder, borderRadius: radius.md,
    padding: spacing.md, marginTop: spacing.md,
  },
  tipIcon:    { fontSize: 16 },
  tipText:    { ...typography.bodyS, color: colors.primary, flex: 1, lineHeight: 20 },

  sectionTitle: { ...typography.h2, color: colors.textPrimary, marginTop: spacing.xl, marginBottom: spacing.md },

  workoutCard:   {
    backgroundColor: colors.bg, borderRadius: radius.lg,
    borderWidth: 0.5, borderColor: colors.border, padding: spacing.lg,
  },
  workoutHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.md },
  workoutIconWrap: {
    width: 44, height: 44, borderRadius: radius.md,
    backgroundColor: colors.primaryFaded, alignItems: 'center', justifyContent: 'center',
  },
  workoutIcon:    { fontSize: 22 },
  workoutName:    { ...typography.h3, color: colors.textPrimary },
  workoutMeta:    { ...typography.caption, color: colors.textSecondary, marginTop: 2 },
  workoutTimeBadge: {
    backgroundColor: colors.primaryFaded, borderRadius: radius.md,
    paddingHorizontal: spacing.sm, paddingVertical: 6,
  },
  workoutTimeText: { ...typography.label, color: colors.primary },
  workoutExList:   { marginBottom: spacing.md },
  workoutExItem:   { ...typography.bodyS, color: colors.textSecondary, marginBottom: 3 },
  workoutExMore:   { ...typography.caption, color: colors.textMuted },
  startBtn:        {
    backgroundColor: colors.primary, borderRadius: radius.md,
    paddingVertical: 12, alignItems: 'center',
  },
  startBtnText:    { ...typography.h3, color: colors.white },

  restCard:  {
    flexDirection: 'row', gap: spacing.md, alignItems: 'center',
    backgroundColor: colors.bgSecondary, borderRadius: radius.lg, padding: spacing.lg,
  },
  restIcon:  { fontSize: 24 },
  restText:  { ...typography.body, color: colors.textSecondary, flex: 1 },

  weightLogRow: { flexDirection: 'row', gap: spacing.sm },
  weightChip:   {
    flex: 1, paddingVertical: 12, borderRadius: radius.md,
    backgroundColor: colors.bgSecondary, borderWidth: 0.5, borderColor: colors.border,
    alignItems: 'center',
  },
  weightChipText: { ...typography.h3, color: colors.textPrimary },
});
