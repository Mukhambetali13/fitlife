import axios, { AxiosInstance, AxiosError } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

function getDevApiHost() {
  // Android emulator maps host machine localhost to 10.0.2.2
  if (Platform.OS === 'android') return '10.0.2.2';
  return 'localhost';
}

const BASE_URL = __DEV__
  ? `http://${getDevApiHost()}:8080/api/v1`
  : 'https://api.fitlife.app/api/v1';

// --- Types (зеркало Go models) ---
export interface User {
  id: number;
  email: string;
  name: string;
  is_onboarded: boolean;
  created_at: string;
}

export interface Profile {
  user_id: number;
  weight_kg: number;
  height_cm: number;
  age_years: number;
  goal_type: 'lose_weight' | 'tone' | 'strength';
  goal_weight_kg?: number;
  goal_months: number;
}

export interface DaySchedule {
  wake_hour: number;
  work_start_hour: number;
  work_end_hour: number;
  sleep_hour: number;
  work_days: number[];          // 0=Пн..6=Вс
  train_location: 'gym' | 'home' | 'mixed';
}

export interface TimeBlock {
  hour: number;
  label: string;
  type: 'sleep' | 'work' | 'train' | 'eat' | 'wake' | 'free';
  note?: string;
}

export interface Exercise {
  id: number;
  name_ru: string;
  location: string;
  difficulty: 'easy' | 'medium' | 'hard';
  muscle_groups: string[];
  sets: number;
  reps: number;
  duration_sec?: number;
  calories_est: number;
  video_url?: string;
  tips_good: string;
  tips_bad: string;
}

export interface Workout {
  id: number;
  name: string;
  location: string;
  exercises: Exercise[];
  duration_min: number;
  calories_est: number;
  scheduled_at: string;
  completed_at?: string;
}

export interface DayPlan {
  date: string;
  schedule: TimeBlock[];
  workout?: Workout;
  tips: string[];
}

export interface WeightLog {
  id: number;
  weight_kg: number;
  logged_at: string;
  note?: string;
}

export interface MonthProgress {
  month: string;
  start_weight: number;
  end_weight: number;
  weight_delta: number;
  workouts_total: number;
  workouts_done: number;
  calories_burned: number;
  avg_sleep_hours: number;
  avg_steps_day?: number;
  weekly_weights: { week: number; weight: number; delta: number }[];
  badge?: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  user: User;
}

// --- Client ---
class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: BASE_URL,
      timeout: 10_000,
      headers: { 'Content-Type': 'application/json' },
    });

    // Attach token
    this.client.interceptors.request.use(async (config) => {
      const token = await AsyncStorage.getItem('access_token');
      if (token) config.headers.Authorization = `Bearer ${token}`;
      return config;
    });

    // Auto-refresh on 401
    this.client.interceptors.response.use(
      (r) => r,
      async (error: AxiosError) => {
        if (error.response?.status === 401) {
          const refresh = await AsyncStorage.getItem('refresh_token');
          if (refresh) {
            try {
              const { data } = await axios.post<TokenResponse>(`${BASE_URL}/auth/refresh`, {
                refresh_token: refresh,
              });
              await AsyncStorage.setItem('access_token', data.access_token);
              await AsyncStorage.setItem('refresh_token', data.refresh_token);
              if (error.config) {
                error.config.headers.Authorization = `Bearer ${data.access_token}`;
                return this.client.request(error.config);
              }
            } catch {
              await this.clearTokens();
            }
          }
        }
        return Promise.reject(error);
      }
    );
  }

  private async clearTokens() {
    await AsyncStorage.multiRemove(['access_token', 'refresh_token', 'user']);
  }

  // Auth
  async register(email: string, password: string, name: string): Promise<TokenResponse> {
    const { data } = await this.client.post<TokenResponse>('/auth/register', { email, password, name });
    await this.saveTokens(data);
    return data;
  }

  async login(email: string, password: string): Promise<TokenResponse> {
    const { data } = await this.client.post<TokenResponse>('/auth/login', { email, password });
    await this.saveTokens(data);
    return data;
  }

  async logout() {
    await this.clearTokens();
  }

  private async saveTokens(resp: TokenResponse) {
    await AsyncStorage.setItem('access_token', resp.access_token);
    await AsyncStorage.setItem('refresh_token', resp.refresh_token);
    await AsyncStorage.setItem('user', JSON.stringify(resp.user));
  }

  // Onboarding
  async completeOnboarding(profile: Omit<Profile, 'user_id'>, schedule: DaySchedule): Promise<DayPlan> {
    const { data } = await this.client.post<DayPlan>('/onboarding', { profile, schedule });
    return data;
  }

  async getOnboardingStatus(): Promise<{ is_onboarded: boolean }> {
    const { data } = await this.client.get('/onboarding/status');
    return data;
  }

  // Schedule
  async getTodayPlan(): Promise<DayPlan> {
    const { data } = await this.client.get<DayPlan>('/schedule/today');
    return data;
  }

  async getWeekPlan(): Promise<DayPlan[]> {
    const { data } = await this.client.get<DayPlan[]>('/schedule/week');
    return data;
  }

  async shiftWorkout(date: string, newHour: number, adjustSleep: boolean): Promise<DayPlan> {
    const { data } = await this.client.put<DayPlan>('/schedule/shift', {
      date, new_hour: newHour, adjust_sleep: adjustSleep,
    });
    return data;
  }

  async updateScheduleSettings(schedule: DaySchedule): Promise<void> {
    await this.client.put('/schedule/settings', schedule);
  }

  // Weight
  async logWeight(weightKg: number, note?: string): Promise<WeightLog> {
    const { data } = await this.client.post<WeightLog>('/weight', { weight_kg: weightKg, note });
    return data;
  }

  async getWeightHistory(): Promise<WeightLog[]> {
    const { data } = await this.client.get<WeightLog[]>('/weight/history');
    return data;
  }

  // Workouts
  async getRecommendedWorkouts(): Promise<Workout[]> {
    const { data } = await this.client.get<Workout[]>('/workouts');
    return data;
  }

  async getExercises(location?: string, difficulty?: string): Promise<Exercise[]> {
    const { data } = await this.client.get<Exercise[]>('/workouts/exercises', {
      params: { location, difficulty },
    });
    return data;
  }

  async completeWorkout(workoutId: number): Promise<void> {
    await this.client.post(`/workouts/${workoutId}/complete`);
  }

  // Progress
  async getMonthProgress(): Promise<MonthProgress> {
    const { data } = await this.client.get<MonthProgress>('/progress/month');
    return data;
  }
}

export const api = new ApiClient();
