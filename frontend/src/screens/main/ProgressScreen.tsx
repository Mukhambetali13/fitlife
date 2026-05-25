import React, { useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Platform,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState, fetchMonthProgress } from '../../store';
import { colors, typography, spacing, radius } from '../../theme';

function StatRow({ icon, label, value, progress, color }: {
  icon: string; label: string; value: string; progress: number; color: string;
}) {
  return (
    <View style={statStyles.row}>
      <View style={[statStyles.icon, { backgroundColor: color + '20' }]}>
        <Text style={{ fontSize: 14 }}>{icon}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <View style={statStyles.rowTop}>
          <Text style={statStyles.label}>{label}</Text>
          <Text style={[statStyles.value, { color }]}>{value}</Text>
        </View>
        <View style={statStyles.track}>
          <View style={[statStyles.fill, { width: `${Math.min(progress, 100)}%`, backgroundColor: color }]} />
        </View>
      </View>
    </View>
  );
}

const statStyles = StyleSheet.create({
  row:    { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.md },
  icon:   { width: 32, height: 32, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  label:  { ...typography.bodyS, color: colors.textPrimary },
  value:  { ...typography.label, fontWeight: '600' },
  track:  { height: 5, backgroundColor: colors.bgSecondary, borderRadius: 3, overflow: 'hidden' },
  fill:   { height: '100%', borderRadius: 3 },
});

export default function ProgressScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const { month, loading } = useSelector((s: RootState) => s.progress);

  useEffect(() => { dispatch(fetchMonthProgress()); }, []);

  const weeklyWeights = month?.weekly_weights ?? [
    { week: 1, weight: 87.2, delta: 0 },
    { week: 2, weight: 86.1, delta: -1.1 },
    { week: 3, weight: 85.0, delta: -1.1 },
    { week: 4, weight: 84.2, delta: -0.8 },
  ];

  const maxW = Math.max(...weeklyWeights.map(w => w.weight));
  const minW = Math.min(...weeklyWeights.map(w => w.weight)) - 0.5;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Прогресс</Text>
        <Text style={styles.subtitle}>{month?.month ?? 'Май 2026'}</Text>
      </View>

      {/* Weight delta big card */}
      <View style={styles.deltaCard}>
        <View>
          <Text style={styles.deltaLabel}>Изменение веса</Text>
          <Text style={styles.deltaValue}>{month ? `${month.weight_delta > 0 ? '+' : ''}${month.weight_delta.toFixed(1)}` : '−3.0'} кг</Text>
          <Text style={styles.deltaSub}>
            {month ? `${month.start_weight} → ${month.end_weight} кг` : '87.2 → 84.2 кг'}
          </Text>
        </View>
        {(month?.badge || true) && (
          <View style={styles.badge}>
            <Text style={{ fontSize: 18 }}>🏆</Text>
            <Text style={styles.badgeText}>Лучший месяц</Text>
          </View>
        )}
      </View>

      {/* Weekly weight chart */}
      <Text style={styles.sectionLabel}>ДИНАМИКА ПО НЕДЕЛЯМ</Text>
      <View style={styles.chartCard}>
        <View style={styles.chart}>
          {weeklyWeights.map((w, i) => {
            const pct = ((w.weight - minW) / (maxW - minW)) * 70 + 15;
            const isLast = i === weeklyWeights.length - 1;
            return (
              <View key={i} style={styles.bar}>
                <Text style={styles.barVal}>{w.weight}</Text>
                <View style={[
                  styles.barFill,
                  { height: pct, backgroundColor: isLast ? colors.primary : colors.primaryLight },
                ]} />
                <Text style={styles.barLabel}>Нед {w.week}</Text>
                {w.delta !== 0 && (
                  <Text style={[styles.barDelta, { color: w.delta < 0 ? colors.primary : colors.warning }]}>
                    {w.delta > 0 ? '+' : ''}{w.delta.toFixed(1)}
                  </Text>
                )}
              </View>
            );
          })}
        </View>
      </View>

      {/* Stats */}
      <Text style={[styles.sectionLabel, { marginTop: spacing.xl }]}>ПОДРОБНАЯ СТАТИСТИКА</Text>
      <View style={styles.statsCard}>
        <StatRow
          icon="🏋️" label="Тренировок выполнено"
          value={`${month?.workouts_done ?? 9} / ${month?.workouts_total ?? 12}`}
          progress={((month?.workouts_done ?? 9) / (month?.workouts_total ?? 12)) * 100}
          color={colors.primary}
        />
        <StatRow
          icon="🌙" label="Среднее время сна"
          value={`${month?.avg_sleep_hours?.toFixed(1) ?? '6.8'} ч`}
          progress={((month?.avg_sleep_hours ?? 6.8) / 9) * 100}
          color={colors.accent}
        />
        <StatRow
          icon="🔥" label="Калорий сожжено"
          value={`${(month?.calories_burned ?? 14200).toLocaleString('ru')}`}
          progress={70}
          color={colors.warning}
        />
        <StatRow
          icon="👟" label="Среднее шагов в день"
          value={`${(month?.avg_steps_day ?? 7200).toLocaleString('ru')}`}
          progress={72}
          color={colors.blue}
        />
      </View>

      {/* Coach summary */}
      <View style={styles.coachCard}>
        <Text style={styles.coachTitle}>⭐ Итог месяца</Text>
        <Text style={styles.coachText}>
          Отличный старт! −3 кг за месяц — это здоровый темп. Если улучшить сон до 7.5+ часов, следующий месяц пойдёт ещё лучше. Продолжай в том же духе.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container:  { flex: 1, backgroundColor: colors.bg },
  content:    { paddingHorizontal: spacing.xl, paddingTop: Platform.OS === 'ios' ? 60 : 24, paddingBottom: 100 },
  header:     { marginBottom: spacing.xl },
  title:      { ...typography.displayM, color: colors.textPrimary },
  subtitle:   { ...typography.bodyS, color: colors.textSecondary, marginTop: 4 },

  deltaCard:  {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: colors.primaryFaded, borderWidth: 0.5,
    borderColor: colors.primaryBorder, borderRadius: radius.lg,
    padding: spacing.xl, marginBottom: spacing.xl,
  },
  deltaLabel: { ...typography.label, color: colors.primary, marginBottom: 4 },
  deltaValue: { ...typography.displayL, color: colors.primary },
  deltaSub:   { ...typography.bodyS, color: colors.primary, opacity: 0.7, marginTop: 4 },
  badge:      {
    alignItems: 'center', backgroundColor: colors.white,
    borderRadius: radius.lg, padding: spacing.md, gap: 4,
  },
  badgeText:  { ...typography.caption, color: colors.primary, fontWeight: '600' },

  sectionLabel: { ...typography.micro, color: colors.textMuted, marginBottom: spacing.md },

  chartCard:  {
    backgroundColor: colors.bg, borderWidth: 0.5, borderColor: colors.border,
    borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.sm,
  },
  chart:      { flexDirection: 'row', alignItems: 'flex-end', height: 130, gap: spacing.sm },
  bar:        { flex: 1, alignItems: 'center', gap: 4 },
  barVal:     { ...typography.micro, color: colors.textSecondary },
  barFill:    { width: '100%', borderRadius: radius.sm },
  barLabel:   { ...typography.micro, color: colors.textMuted },
  barDelta:   { ...typography.micro },

  statsCard:  {
    backgroundColor: colors.bg, borderWidth: 0.5, borderColor: colors.border,
    borderRadius: radius.lg, padding: spacing.lg,
  },
  coachCard:  {
    backgroundColor: colors.primaryFaded, borderWidth: 0.5,
    borderColor: colors.primaryBorder, borderRadius: radius.lg,
    padding: spacing.lg, marginTop: spacing.xl,
  },
  coachTitle: { ...typography.h3, color: colors.primary, marginBottom: spacing.sm },
  coachText:  { ...typography.body, color: colors.primary, lineHeight: 22, opacity: 0.85 },
});
