import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Animated, Dimensions, Platform, Alert,
} from 'react-native';
import Slider from '@react-native-community/slider';
import { useDispatch } from 'react-redux';
import { api, DaySchedule } from '../../api/client';
import { setUser } from '../../store';
import { colors, typography, spacing, radius } from '../../theme';

const { width } = Dimensions.get('window');

type GoalType = 'lose_weight' | 'tone' | 'strength';
type LocationType = 'gym' | 'home' | 'mixed';

interface OnboardingData {
  name:           string;
  weightKg:       string;
  heightCm:       string;
  ageYears:       string;
  goalType:       GoalType;
  goalWeightKg:   string;
  goalMonths:     number;
  wakeHour:       number;
  workStartHour:  number;
  workEndHour:    number;
  sleepHour:      number;
  workDays:       number[];
  trainLocation:  LocationType;
}

const WEEK_DAYS = ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];

const GOALS: { key: GoalType; label: string; sub: string; color: string }[] = [
  { key: 'lose_weight', label: 'Сбросить вес',  sub: 'Дефицит калорий + кардио', color: colors.primary },
  { key: 'tone',        label: 'Рельеф / тонус', sub: 'Силовые + умеренное кардио', color: colors.accent },
  { key: 'strength',   label: 'Набрать силу',  sub: 'Тяжёлые базовые упражнения',  color: colors.blue },
];

const LOCATIONS: { key: LocationType; label: string; icon: string }[] = [
  { key: 'gym',   label: 'Только зал',    icon: '🏋️' },
  { key: 'home',  label: 'Только дома',   icon: '🏠' },
  { key: 'mixed', label: 'Смешанный',     icon: '🔄' },
];

function pad(h: number) { return `${(h % 24).toString().padStart(2, '0')}:00`; }

export default function OnboardingScreen() {
  const dispatch = useDispatch();
  const scrollRef = useRef<ScrollView>(null);
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);

  const [data, setData] = useState<OnboardingData>({
    name: '', weightKg: '', heightCm: '', ageYears: '',
    goalType: 'lose_weight', goalWeightKg: '', goalMonths: 2,
    wakeHour: 7, workStartHour: 9, workEndHour: 18, sleepHour: 23,
    workDays: [0, 1, 2, 3, 4], trainLocation: 'mixed',
  });

  const set = (k: keyof OnboardingData, v: any) => setData(prev => ({ ...prev, [k]: v }));

  const sleepHours = (() => {
    const diff = data.wakeHour - data.sleepHour;
    return diff <= 0 ? diff + 24 : diff;
  })();

  const freeHours = Math.max(0, data.sleepHour - data.workEndHour - 1);
  const trainHour = data.workEndHour;

  const goNext = () => {
    const next = step + 1;
    setStep(next);
    scrollRef.current?.scrollTo({ x: next * width, animated: true });
  };

  const goPrev = () => {
    const prev = step - 1;
    setStep(prev);
    scrollRef.current?.scrollTo({ x: prev * width, animated: true });
  };

  const handleFinish = async () => {
    setLoading(true);
    try {
      const schedule: DaySchedule = {
        wake_hour:       data.wakeHour,
        work_start_hour: data.workStartHour,
        work_end_hour:   data.workEndHour,
        sleep_hour:      data.sleepHour,
        work_days:       data.workDays,
        train_location:  data.trainLocation,
      };
      await api.completeOnboarding(
        {
          weight_kg:      parseFloat(data.weightKg),
          height_cm:      parseInt(data.heightCm),
          age_years:      parseInt(data.ageYears),
          goal_type:      data.goalType,
          goal_weight_kg: data.goalWeightKg ? parseFloat(data.goalWeightKg) : undefined,
          goal_months:    data.goalMonths,
        },
        schedule
      );
      // Reload user profile from stored data + mark onboarded
      const stored = await (await import('@react-native-async-storage/async-storage')).default.getItem('user');
      if (stored) {
        const user = JSON.parse(stored);
        dispatch(setUser({ ...user, is_onboarded: true }));
      }
    } catch (e) {
      Alert.alert('Ошибка', 'Не удалось сохранить настройки. Попробуйте снова.');
    } finally {
      setLoading(false);
    }
  };

  const STEPS = [
    // Шаг 0 — Основные данные
    <View style={styles.stepPage} key="step0">
      <Text style={styles.stepTitle}>Расскажи о себе</Text>
      <Text style={styles.stepSub}>Эти данные нужны для точного расчёта плана</Text>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Имя</Text>
        <TextInput
          style={styles.input} placeholder="Алексей"
          value={data.name} onChangeText={v => set('name', v)}
        />
      </View>

      <View style={styles.row}>
        <View style={[styles.inputGroup, { flex: 1, marginRight: spacing.sm }]}>
          <Text style={styles.inputLabel}>Вес (кг)</Text>
          <TextInput
            style={styles.input} placeholder="85" keyboardType="numeric"
            value={data.weightKg} onChangeText={v => set('weightKg', v)}
          />
        </View>
        <View style={[styles.inputGroup, { flex: 1 }]}>
          <Text style={styles.inputLabel}>Рост (см)</Text>
          <TextInput
            style={styles.input} placeholder="178" keyboardType="numeric"
            value={data.heightCm} onChangeText={v => set('heightCm', v)}
          />
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Возраст</Text>
        <TextInput
          style={styles.input} placeholder="28" keyboardType="numeric"
          value={data.ageYears} onChangeText={v => set('ageYears', v)}
        />
      </View>
    </View>,

    // Шаг 1 — Цель
    <View style={styles.stepPage} key="step1">
      <Text style={styles.stepTitle}>Твоя цель</Text>
      <Text style={styles.stepSub}>Система подберёт тренировки под неё</Text>

      {GOALS.map(g => (
        <TouchableOpacity
          key={g.key}
          style={[styles.goalCard, data.goalType === g.key && { borderColor: g.color, backgroundColor: g.color + '12' }]}
          onPress={() => set('goalType', g.key)}
          activeOpacity={0.7}
        >
          <View style={[styles.goalRadio, { borderColor: g.color }, data.goalType === g.key && { backgroundColor: g.color }]} />
          <View>
            <Text style={[styles.goalLabel, data.goalType === g.key && { color: g.color }]}>{g.label}</Text>
            <Text style={styles.goalSub}>{g.sub}</Text>
          </View>
        </TouchableOpacity>
      ))}

      {data.goalType === 'lose_weight' && (
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Целевой вес (кг, необязательно)</Text>
          <TextInput
            style={styles.input} placeholder="80" keyboardType="numeric"
            value={data.goalWeightKg} onChangeText={v => set('goalWeightKg', v)}
          />
        </View>
      )}

      <Text style={[styles.inputLabel, { marginTop: spacing.lg }]}>За сколько месяцев?</Text>
      <View style={styles.monthsRow}>
        {[1, 2, 3, 6].map(m => (
          <TouchableOpacity
            key={m}
            style={[styles.monthChip, data.goalMonths === m && styles.monthChipActive]}
            onPress={() => set('goalMonths', m)}
          >
            <Text style={[styles.monthChipText, data.goalMonths === m && styles.monthChipTextActive]}>
              {m} мес
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>,

    // Шаг 2 — Режим дня (слайдеры)
    <View style={styles.stepPage} key="step2">
      <Text style={styles.stepTitle}>Твой режим дня</Text>
      <Text style={styles.stepSub}>Укажи точное время — план подстроится под тебя</Text>

      {[
        { label: '🌅 Время пробуждения', key: 'wakeHour' as const,       min: 4,  max: 11 },
        { label: '💼 Начало работы',     key: 'workStartHour' as const,  min: 6,  max: 14 },
        { label: '🏁 Конец работы',      key: 'workEndHour' as const,    min: 13, max: 23 },
        { label: '🌙 Отход ко сну',      key: 'sleepHour' as const,      min: 20, max: 26 },
      ].map(item => (
        <View key={item.key} style={styles.sliderBlock}>
          <View style={styles.sliderHeader}>
            <Text style={styles.sliderLabel}>{item.label}</Text>
            <Text style={styles.sliderValue}>{pad(data[item.key] % 24)}</Text>
          </View>
          <Slider
            style={styles.slider}
            minimumValue={item.min}
            maximumValue={item.max}
            step={1}
            value={data[item.key]}
            onValueChange={v => set(item.key, v)}
            minimumTrackTintColor={colors.primary}
            maximumTrackTintColor={colors.bgSecondary}
            thumbTintColor={colors.primary}
          />
        </View>
      ))}

      {/* Sleep quality tip */}
      <View style={[styles.tipBox, sleepHours < 7 && { backgroundColor: colors.warningLight, borderColor: colors.warningBorder }]}>
        <Text style={[styles.tipText, sleepHours < 7 && { color: colors.warning }]}>
          {sleepHours < 7
            ? `⚠️ Сна ${sleepHours} ч — маловато. Это замедляет жиросжигание. Попробуй лечь раньше.`
            : `✓ Сна ${sleepHours} ч — отлично! Тренировка автоматически в ${pad(trainHour)}.`}
        </Text>
      </View>
    </View>,

    // Шаг 3 — Рабочие дни + место тренировок
    <View style={styles.stepPage} key="step3">
      <Text style={styles.stepTitle}>Рабочие дни и зал</Text>
      <Text style={styles.stepSub}>Система не назначит тренировки в неудобное время</Text>

      <Text style={styles.inputLabel}>Рабочие дни</Text>
      <View style={styles.daysRow}>
        {WEEK_DAYS.map((day, idx) => {
          const active = data.workDays.includes(idx);
          return (
            <TouchableOpacity
              key={idx}
              style={[styles.dayChip, active && styles.dayChipActive]}
              onPress={() => {
                const days = active
                  ? data.workDays.filter(d => d !== idx)
                  : [...data.workDays, idx].sort();
                set('workDays', days);
              }}
            >
              <Text style={[styles.dayChipText, active && styles.dayChipTextActive]}>{day}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={[styles.inputLabel, { marginTop: spacing.xl }]}>Где тренируешься?</Text>
      {LOCATIONS.map(loc => (
        <TouchableOpacity
          key={loc.key}
          style={[styles.locCard, data.trainLocation === loc.key && styles.locCardActive]}
          onPress={() => set('trainLocation', loc.key)}
          activeOpacity={0.7}
        >
          <Text style={styles.locIcon}>{loc.icon}</Text>
          <Text style={[styles.locLabel, data.trainLocation === loc.key && { color: colors.primary, fontWeight: '600' }]}>
            {loc.label}
          </Text>
          {data.trainLocation === loc.key && (
            <Text style={styles.locCheck}>✓</Text>
          )}
        </TouchableOpacity>
      ))}

      {/* Day visual timeline */}
      <Text style={[styles.inputLabel, { marginTop: spacing.xl }]}>Как выглядит твой день</Text>
      <View style={styles.timeline}>
        {Array.from({ length: 24 }, (_, h) => {
          const sh = data.sleepHour >= 24 ? data.sleepHour - 24 : data.sleepHour;
          const isSleep = data.wakeHour > sh ? (h < data.wakeHour && h >= sh) : (h >= data.sleepHour || h < data.wakeHour);
          const isWork  = h >= data.workStartHour && h < data.workEndHour;
          const isTrain = h === data.workEndHour;
          const bg = isSleep ? colors.accentLight : isWork ? colors.blueLight : isTrain ? colors.primaryFaded : colors.bgSecondary;
          return <View key={h} style={[styles.timelineCell, { backgroundColor: bg }]} />;
        })}
      </View>
      <View style={styles.legendRow}>
        {[
          { color: colors.accentLight, label: 'Сон' },
          { color: colors.blueLight,   label: 'Работа' },
          { color: colors.primaryFaded, label: 'Тренировка' },
        ].map(l => (
          <View key={l.label} style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: l.color, borderWidth: 0.5, borderColor: colors.border }]} />
            <Text style={styles.legendText}>{l.label}</Text>
          </View>
        ))}
      </View>
    </View>,
  ];

  const totalSteps = STEPS.length;
  const isLast = step === totalSteps - 1;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        {step > 0 && (
          <TouchableOpacity onPress={goPrev} style={styles.backBtn}>
            <Text style={styles.backText}>← Назад</Text>
          </TouchableOpacity>
        )}
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>FitLife</Text>
          <Text style={styles.headerSub}>Шаг {step + 1} из {totalSteps}</Text>
        </View>
        <View style={styles.progressDots}>
          {Array.from({ length: totalSteps }, (_, i) => (
            <View key={i} style={[styles.dot, i === step && styles.dotActive, i < step && styles.dotDone]} />
          ))}
        </View>
      </View>

      {/* Steps */}
      <ScrollView
        ref={scrollRef}
        horizontal pagingEnabled
        scrollEnabled={false}
        showsHorizontalScrollIndicator={false}
        style={styles.stepsScroll}
      >
        {STEPS.map((stepView, i) => (
          <ScrollView key={i} style={{ width }} contentContainerStyle={styles.stepContent} showsVerticalScrollIndicator={false}>
            {stepView}
          </ScrollView>
        ))}
      </ScrollView>

      {/* CTA */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.ctaBtn, loading && { opacity: 0.6 }]}
          onPress={isLast ? handleFinish : goNext}
          disabled={loading}
          activeOpacity={0.85}
        >
          <Text style={styles.ctaBtnText}>
            {loading ? 'Сохраняем...' : isLast ? 'Готово — показать мой план' : 'Далее'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container:    { flex: 1, backgroundColor: colors.bg },
  header:       { paddingHorizontal: spacing.xl, paddingTop: Platform.OS === 'ios' ? 56 : 24, paddingBottom: spacing.md },
  headerCenter: { alignItems: 'center', marginBottom: spacing.sm },
  headerTitle:  { ...typography.h1, color: colors.textPrimary },
  headerSub:    { ...typography.caption, color: colors.textMuted, marginTop: 2 },
  backBtn:      { position: 'absolute', left: spacing.xl, top: Platform.OS === 'ios' ? 60 : 28 },
  backText:     { ...typography.body, color: colors.primary },
  progressDots: { flexDirection: 'row', justifyContent: 'center', gap: 6 },
  dot:          { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.bgTertiary },
  dotActive:    { backgroundColor: colors.primary, width: 18 },
  dotDone:      { backgroundColor: colors.primaryLight },
  stepsScroll:  { flex: 1 },
  stepContent:  { padding: spacing.xl, paddingBottom: spacing.xxxl },
  stepPage:     {},
  stepTitle:    { ...typography.displayM, color: colors.textPrimary, marginBottom: spacing.xs },
  stepSub:      { ...typography.bodyS, color: colors.textSecondary, marginBottom: spacing.xl },

  inputGroup:   { marginBottom: spacing.md },
  inputLabel:   { ...typography.label, color: colors.textSecondary, marginBottom: spacing.xs },
  input:        {
    borderWidth: 0.5, borderColor: colors.border, borderRadius: radius.md,
    paddingHorizontal: spacing.md, paddingVertical: 12,
    ...typography.body, color: colors.textPrimary, backgroundColor: colors.bgSecondary,
  },
  row: { flexDirection: 'row' },

  goalCard:     {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    borderWidth: 0.5, borderColor: colors.border, borderRadius: radius.lg,
    padding: spacing.md, marginBottom: spacing.sm,
  },
  goalRadio:    { width: 18, height: 18, borderRadius: 9, borderWidth: 1.5 },
  goalLabel:    { ...typography.h3, color: colors.textPrimary },
  goalSub:      { ...typography.caption, color: colors.textSecondary, marginTop: 2 },
  monthsRow:    { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  monthChip:    {
    paddingHorizontal: spacing.md, paddingVertical: 8,
    borderRadius: radius.full, borderWidth: 0.5, borderColor: colors.border,
  },
  monthChipActive:     { backgroundColor: colors.primaryFaded, borderColor: colors.primaryBorder },
  monthChipText:       { ...typography.bodyS, color: colors.textSecondary },
  monthChipTextActive: { color: colors.primary, fontWeight: '600' },

  sliderBlock:  { marginBottom: spacing.md },
  sliderHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  sliderLabel:  { ...typography.bodyS, color: colors.textPrimary },
  sliderValue:  { ...typography.h2, color: colors.primary },
  slider:       { width: '100%', height: 36 },
  tipBox:       {
    backgroundColor: colors.primaryFaded, borderWidth: 0.5, borderColor: colors.primaryBorder,
    borderRadius: radius.md, padding: spacing.md, marginTop: spacing.sm,
  },
  tipText:      { ...typography.bodyS, color: colors.primary },

  daysRow:      { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm, flexWrap: 'wrap' },
  dayChip:      {
    width: 40, height: 40, borderRadius: radius.md,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 0.5, borderColor: colors.border, backgroundColor: colors.bgSecondary,
  },
  dayChipActive:     { backgroundColor: colors.primaryFaded, borderColor: colors.primaryBorder },
  dayChipText:       { ...typography.label, color: colors.textSecondary },
  dayChipTextActive: { color: colors.primary },

  locCard:       {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    padding: spacing.md, borderRadius: radius.lg,
    borderWidth: 0.5, borderColor: colors.border, marginBottom: spacing.sm,
  },
  locCardActive: { borderColor: colors.primaryBorder, backgroundColor: colors.primaryFaded },
  locIcon:       { fontSize: 22 },
  locLabel:      { ...typography.body, color: colors.textPrimary, flex: 1 },
  locCheck:      { color: colors.primary, fontWeight: '700' },

  timeline:     { flexDirection: 'row', gap: 2, marginTop: spacing.sm },
  timelineCell: { flex: 1, height: 20, borderRadius: 2 },
  legendRow:    { flexDirection: 'row', gap: spacing.lg, marginTop: spacing.sm },
  legendItem:   { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  legendDot:    { width: 10, height: 10, borderRadius: 2 },
  legendText:   { ...typography.caption, color: colors.textSecondary },

  footer:       { padding: spacing.xl, paddingBottom: Platform.OS === 'ios' ? 36 : 24 },
  ctaBtn:       {
    backgroundColor: colors.primary, borderRadius: radius.lg,
    paddingVertical: 16, alignItems: 'center',
  },
  ctaBtnText:   { ...typography.h3, color: colors.white },
});
