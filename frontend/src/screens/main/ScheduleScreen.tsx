import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Modal, Platform, Alert,
} from 'react-native';
import Slider from '@react-native-community/slider';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState, fetchTodayPlan, shiftWorkout } from '../../store';
import { TimeBlock } from '../../api/client';
import { colors, typography, spacing, radius } from '../../theme';

const TYPE_COLORS: Record<string, { bg: string; dot: string; text: string }> = {
  sleep: { bg: colors.accentLight,   dot: '#534AB7', text: colors.accent },
  work:  { bg: colors.blueLight,     dot: '#185FA5', text: colors.blue },
  train: { bg: colors.primaryFaded,  dot: colors.primary, text: colors.primary },
  eat:   { bg: colors.warningLight,  dot: colors.warning, text: colors.warning },
  wake:  { bg: colors.accentLight,   dot: '#534AB7', text: colors.accent },
  free:  { bg: colors.bgSecondary,   dot: colors.textMuted, text: colors.textMuted },
};

function pad(h: number) { return `${h.toString().padStart(2, '0')}:00`; }

export default function ScheduleScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const { today, loading, shiftLoading } = useSelector((s: RootState) => s.schedule);
  const [shiftModal, setShiftModal] = useState(false);
  const [newHour, setNewHour]       = useState(19);
  const [adjustSleep, setAdjustSleep] = useState(true);

  useEffect(() => { dispatch(fetchTodayPlan()); }, []);

  const workout = today?.workout;
  const scheduleBlocks = today?.schedule ?? [];

  const handleShift = async () => {
    if (!today) return;
    try {
      await dispatch(shiftWorkout({ date: today.date, newHour, adjustSleep })).unwrap();
      setShiftModal(false);
      Alert.alert('Готово', `Тренировка перенесена на ${pad(newHour)}${adjustSleep ? `, сон скорректирован` : ''}`);
    } catch {
      Alert.alert('Ошибка', 'Не удалось перенести тренировку');
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Расписание</Text>
          <Text style={styles.subtitle}>
            {today?.date ? new Date(today.date).toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' }) : ''}
          </Text>
        </View>

        {/* Shift banner */}
        {workout && !workout.completed_at && (
          <View style={styles.shiftBanner}>
            <View style={{ flex: 1 }}>
              <Text style={styles.shiftBannerTitle}>Задержались на работе?</Text>
              <Text style={styles.shiftBannerSub}>Можно перенести тренировку на удобное время</Text>
            </View>
            <TouchableOpacity
              style={styles.shiftBannerBtn}
              onPress={() => setShiftModal(true)}
              activeOpacity={0.8}
            >
              <Text style={styles.shiftBannerBtnText}>Перенести</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Timeline blocks */}
        <Text style={styles.sectionLabel}>ПЛАН НА СЕГОДНЯ</Text>
        {scheduleBlocks.map((block, i) => {
          const theme = TYPE_COLORS[block.type] ?? TYPE_COLORS.free;
          const isTraining = block.type === 'train';
          return (
            <View
              key={i}
              style={[
                styles.block,
                isTraining && { borderColor: colors.primaryBorder, backgroundColor: colors.primaryFaded },
              ]}
            >
              <View style={[styles.blockDot, { backgroundColor: theme.dot }]} />
              <Text style={styles.blockTime}>{pad(block.hour)}</Text>
              <Text style={[styles.blockLabel, isTraining && { color: colors.primary, fontWeight: '600' }]}>
                {block.label}
              </Text>
              {block.note && (
                <Text style={[styles.blockNote, { color: theme.text }]}>{block.note}</Text>
              )}
            </View>
          );
        })}

        {/* 24-hour visual bar */}
        <Text style={[styles.sectionLabel, { marginTop: spacing.xl }]}>ШКАЛА ДНЯ</Text>
        <View style={styles.hourBar}>
          {Array.from({ length: 24 }, (_, h) => {
            const block = scheduleBlocks.find(b => b.hour === h);
            const theme = block ? (TYPE_COLORS[block.type] ?? TYPE_COLORS.free) : TYPE_COLORS.free;
            return (
              <View
                key={h}
                style={[styles.hourCell, { backgroundColor: block ? theme.bg : colors.bgSecondary }]}
              />
            );
          })}
        </View>
        <View style={styles.hourLabels}>
          {['00','06','12','18','23'].map(l => (
            <Text key={l} style={styles.hourLabel}>{l}</Text>
          ))}
        </View>

        {/* Week overview */}
        <Text style={[styles.sectionLabel, { marginTop: spacing.xl }]}>НЕДЕЛЯ</Text>
        <View style={styles.weekRow}>
          {['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map((d, i) => {
            const today = new Date().getDay();
            const isToday = (today === 0 ? 6 : today - 1) === i;
            const hasTrain = [0, 2, 4].includes(i);
            return (
              <View key={i} style={[styles.weekDay, isToday && styles.weekDayToday]}>
                <Text style={[styles.weekDayLabel, isToday && { color: colors.primary }]}>{d}</Text>
                <View style={[styles.weekDayDot, hasTrain ? styles.weekDotTrain : styles.weekDotRest]} />
              </View>
            );
          })}
        </View>
        <View style={styles.weekLegend}>
          <View style={styles.legendItem}><View style={[styles.legendDot, { backgroundColor: colors.primary }]} /><Text style={styles.legendText}>Тренировка</Text></View>
          <View style={styles.legendItem}><View style={[styles.legendDot, { backgroundColor: colors.bgTertiary }]} /><Text style={styles.legendText}>Отдых</Text></View>
        </View>
      </ScrollView>

      {/* Shift Modal */}
      <Modal visible={shiftModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Перенести тренировку</Text>
            <Text style={styles.modalSub}>Выбери новое время</Text>

            <View style={styles.modalTimeRow}>
              <Text style={styles.modalTimeValue}>{pad(newHour)}</Text>
            </View>
            <Slider
              style={styles.modalSlider}
              minimumValue={6} maximumValue={23} step={1}
              value={newHour} onValueChange={setNewHour}
              minimumTrackTintColor={colors.primary}
              maximumTrackTintColor={colors.bgSecondary}
              thumbTintColor={colors.primary}
            />
            <View style={styles.sliderTicks}>
              {['06','10','14','18','22'].map(t => <Text key={t} style={styles.sliderTick}>{t}</Text>)}
            </View>

            <TouchableOpacity
              style={[styles.adjustRow]}
              onPress={() => setAdjustSleep(!adjustSleep)}
              activeOpacity={0.7}
            >
              <Text style={styles.adjustLabel}>Скорректировать время сна автоматически</Text>
              <View style={[styles.toggle, adjustSleep && styles.toggleOn]}>
                <View style={[styles.toggleThumb, adjustSleep && styles.toggleThumbOn]} />
              </View>
            </TouchableOpacity>

            <View style={styles.modalBtns}>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalBtnCancel]}
                onPress={() => setShiftModal(false)}
              >
                <Text style={styles.modalBtnCancelText}>Отмена</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalBtnConfirm, shiftLoading && { opacity: 0.6 }]}
                onPress={handleShift}
                disabled={shiftLoading}
              >
                <Text style={styles.modalBtnConfirmText}>{shiftLoading ? 'Сохраняем...' : 'Перенести'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container:  { flex: 1, backgroundColor: colors.bg },
  content:    { paddingHorizontal: spacing.xl, paddingTop: Platform.OS === 'ios' ? 60 : 24, paddingBottom: 100 },
  header:     { marginBottom: spacing.xl },
  title:      { ...typography.displayM, color: colors.textPrimary },
  subtitle:   { ...typography.bodyS, color: colors.textSecondary, marginTop: 4, textTransform: 'capitalize' },

  shiftBanner: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    backgroundColor: colors.warningLight, borderWidth: 0.5,
    borderColor: colors.warningBorder, borderRadius: radius.lg,
    padding: spacing.md, marginBottom: spacing.xl,
  },
  shiftBannerTitle:   { ...typography.h3, color: colors.warning },
  shiftBannerSub:     { ...typography.caption, color: colors.warning, marginTop: 2 },
  shiftBannerBtn:     {
    backgroundColor: colors.warning, borderRadius: radius.md,
    paddingHorizontal: spacing.md, paddingVertical: 8,
  },
  shiftBannerBtnText: { ...typography.label, color: colors.white },

  sectionLabel: { ...typography.micro, color: colors.textMuted, marginBottom: spacing.sm },
  block:        {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
    padding: spacing.md, borderRadius: radius.md,
    borderWidth: 0.5, borderColor: colors.border, marginBottom: 6,
  },
  blockDot:   { width: 8, height: 8, borderRadius: 4 },
  blockTime:  { ...typography.label, color: colors.textPrimary, minWidth: 42 },
  blockLabel: { ...typography.bodyS, color: colors.textPrimary, flex: 1 },
  blockNote:  { ...typography.caption },

  hourBar:    { flexDirection: 'row', gap: 2 },
  hourCell:   { flex: 1, height: 20, borderRadius: 2 },
  hourLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  hourLabel:  { ...typography.micro, color: colors.textMuted },

  weekRow:        { flexDirection: 'row', gap: spacing.sm },
  weekDay:        {
    flex: 1, alignItems: 'center', paddingVertical: spacing.sm,
    borderRadius: radius.md, borderWidth: 0.5, borderColor: colors.border,
  },
  weekDayToday:   { borderColor: colors.primaryBorder, backgroundColor: colors.primaryFaded },
  weekDayLabel:   { ...typography.label, color: colors.textSecondary, marginBottom: 6 },
  weekDayDot:     { width: 8, height: 8, borderRadius: 4 },
  weekDotTrain:   { backgroundColor: colors.primary },
  weekDotRest:    { backgroundColor: colors.bgTertiary },
  weekLegend:     { flexDirection: 'row', gap: spacing.lg, marginTop: spacing.sm },
  legendItem:     { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  legendDot:      { width: 8, height: 8, borderRadius: 2 },
  legendText:     { ...typography.caption, color: colors.textSecondary },

  modalOverlay:   { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalSheet:     {
    backgroundColor: colors.bg, borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl, padding: spacing.xl,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
  },
  modalTitle:     { ...typography.h1, color: colors.textPrimary, marginBottom: spacing.xs },
  modalSub:       { ...typography.bodyS, color: colors.textSecondary, marginBottom: spacing.xl },
  modalTimeRow:   { alignItems: 'center', marginBottom: spacing.sm },
  modalTimeValue: { ...typography.displayL, color: colors.primary },
  modalSlider:    { width: '100%', height: 40 },
  sliderTicks:    { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.lg },
  sliderTick:     { ...typography.micro, color: colors.textMuted },

  adjustRow:    {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    paddingVertical: spacing.md, marginBottom: spacing.lg,
  },
  adjustLabel:  { ...typography.bodyS, color: colors.textPrimary, flex: 1 },
  toggle:       { width: 44, height: 24, borderRadius: 12, backgroundColor: colors.bgTertiary, padding: 3 },
  toggleOn:     { backgroundColor: colors.primary },
  toggleThumb:  { width: 18, height: 18, borderRadius: 9, backgroundColor: colors.white },
  toggleThumbOn:{ transform: [{ translateX: 20 }] },

  modalBtns:         { flexDirection: 'row', gap: spacing.sm },
  modalBtn:          { flex: 1, paddingVertical: 14, borderRadius: radius.md, alignItems: 'center' },
  modalBtnCancel:    { backgroundColor: colors.bgSecondary },
  modalBtnCancelText:{ ...typography.h3, color: colors.textSecondary },
  modalBtnConfirm:   { backgroundColor: colors.primary },
  modalBtnConfirmText:{ ...typography.h3, color: colors.white },
});
