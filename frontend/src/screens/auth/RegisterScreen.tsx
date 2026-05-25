import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  Platform, KeyboardAvoidingView, ActivityIndicator,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { AppDispatch, RootState, registerThunk, clearError } from '../../store';
import { AuthStackParamList } from '../../navigation/AppNavigator';
import { colors, typography, spacing, radius } from '../../theme';

type Nav = NativeStackNavigationProp<AuthStackParamList, 'Register'>;

export default function RegisterScreen() {
  const navigation = useNavigation<Nav>();
  const dispatch = useDispatch<AppDispatch>();
  const { loading, error } = useSelector((s: RootState) => s.auth);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleRegister = () => {
    dispatch(clearError());
    dispatch(registerThunk({ email: email.trim(), password, name: name.trim() }));
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.content}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.back}>
          <Text style={styles.backText}>← Назад</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Регистрация</Text>
        <Text style={styles.subtitle}>Создай аккаунт FitLife</Text>

        {error && <Text style={styles.error}>{error}</Text>}

        <Text style={styles.label}>Имя</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="Алексей"
        />

        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          placeholder="you@example.com"
        />

        <Text style={styles.label}>Пароль</Text>
        <TextInput
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholder="минимум 6 символов"
        />

        <TouchableOpacity
          style={[styles.btn, loading && { opacity: 0.6 }]}
          onPress={handleRegister}
          disabled={loading}
          activeOpacity={0.85}
        >
          {loading ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <Text style={styles.btnText}>Создать аккаунт</Text>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content:   { flex: 1, paddingHorizontal: spacing.xl, paddingTop: Platform.OS === 'ios' ? 60 : 32 },
  back:      { marginBottom: spacing.lg },
  backText:  { ...typography.body, color: colors.primary },
  title:     { ...typography.displayM, color: colors.textPrimary },
  subtitle:  { ...typography.bodyS, color: colors.textSecondary, marginTop: spacing.xs, marginBottom: spacing.xl },
  label:     { ...typography.label, color: colors.textSecondary, marginBottom: spacing.xs },
  input:     {
    borderWidth: 0.5, borderColor: colors.border, borderRadius: radius.md,
    paddingHorizontal: spacing.md, paddingVertical: 12, marginBottom: spacing.md,
    ...typography.body, color: colors.textPrimary, backgroundColor: colors.bgSecondary,
  },
  btn:       { backgroundColor: colors.primary, borderRadius: radius.lg, paddingVertical: 16, alignItems: 'center', marginTop: spacing.sm },
  btnText:   { ...typography.h3, color: colors.white },
  error:     { ...typography.bodyS, color: colors.danger, marginBottom: spacing.md },
});
