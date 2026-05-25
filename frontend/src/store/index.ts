import { configureStore, createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { api, User, DayPlan, WeightLog, MonthProgress, DaySchedule } from '../api/client';

// ─── Auth slice ───────────────────────────────────────────────
export const loginThunk = createAsyncThunk(
  'auth/login',
  async ({ email, password }: { email: string; password: string }) =>
    api.login(email, password)
);

export const registerThunk = createAsyncThunk(
  'auth/register',
  async ({ email, password, name }: { email: string; password: string; name: string }) =>
    api.register(email, password, name)
);

interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
}

const authSlice = createSlice({
  name: 'auth',
  initialState: { user: null, loading: false, error: null } as AuthState,
  reducers: {
    setUser: (state, action: PayloadAction<User>) => { state.user = action.payload; },
    logout: (state) => { state.user = null; api.logout(); },
    clearError: (state) => { state.error = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginThunk.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(loginThunk.fulfilled, (s, a) => { s.loading = false; s.user = a.payload.user; })
      .addCase(loginThunk.rejected, (s, a) => { s.loading = false; s.error = a.error.message ?? 'Ошибка входа'; })
      .addCase(registerThunk.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(registerThunk.fulfilled, (s, a) => { s.loading = false; s.user = a.payload.user; })
      .addCase(registerThunk.rejected, (s, a) => { s.loading = false; s.error = a.error.message ?? 'Ошибка регистрации'; });
  },
});

// ─── Schedule slice ───────────────────────────────────────────
export const fetchTodayPlan = createAsyncThunk('schedule/today', () => api.getTodayPlan());
export const fetchWeekPlan  = createAsyncThunk('schedule/week',  () => api.getWeekPlan());
export const shiftWorkout   = createAsyncThunk(
  'schedule/shift',
  ({ date, newHour, adjustSleep }: { date: string; newHour: number; adjustSleep: boolean }) =>
    api.shiftWorkout(date, newHour, adjustSleep)
);

interface ScheduleState {
  today: DayPlan | null;
  week: DayPlan[];
  loading: boolean;
  shiftLoading: boolean;
}

const scheduleSlice = createSlice({
  name: 'schedule',
  initialState: { today: null, week: [], loading: false, shiftLoading: false } as ScheduleState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchTodayPlan.pending, (s) => { s.loading = true; })
      .addCase(fetchTodayPlan.fulfilled, (s, a) => { s.loading = false; s.today = a.payload; })
      .addCase(fetchTodayPlan.rejected, (s) => { s.loading = false; })
      .addCase(fetchWeekPlan.fulfilled, (s, a) => { s.week = a.payload; })
      .addCase(shiftWorkout.pending, (s) => { s.shiftLoading = true; })
      .addCase(shiftWorkout.fulfilled, (s, a) => { s.shiftLoading = false; s.today = a.payload; })
      .addCase(shiftWorkout.rejected, (s) => { s.shiftLoading = false; });
  },
});

// ─── Weight slice ─────────────────────────────────────────────
export const fetchWeightHistory = createAsyncThunk('weight/history', () => api.getWeightHistory());
export const logWeightThunk = createAsyncThunk(
  'weight/log',
  ({ kg, note }: { kg: number; note?: string }) => api.logWeight(kg, note)
);

interface WeightState {
  logs: WeightLog[];
  loading: boolean;
}

const weightSlice = createSlice({
  name: 'weight',
  initialState: { logs: [], loading: false } as WeightState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchWeightHistory.pending, (s) => { s.loading = true; })
      .addCase(fetchWeightHistory.fulfilled, (s, a) => { s.loading = false; s.logs = a.payload; })
      .addCase(logWeightThunk.fulfilled, (s, a) => { s.logs.unshift(a.payload); });
  },
});

// ─── Progress slice ───────────────────────────────────────────
export const fetchMonthProgress = createAsyncThunk('progress/month', () => api.getMonthProgress());

interface ProgressState {
  month: MonthProgress | null;
  loading: boolean;
}

const progressSlice = createSlice({
  name: 'progress',
  initialState: { month: null, loading: false } as ProgressState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchMonthProgress.pending, (s) => { s.loading = true; })
      .addCase(fetchMonthProgress.fulfilled, (s, a) => { s.loading = false; s.month = a.payload; })
      .addCase(fetchMonthProgress.rejected, (s) => { s.loading = false; });
  },
});

// ─── Store ────────────────────────────────────────────────────
export const store = configureStore({
  reducer: {
    auth:     authSlice.reducer,
    schedule: scheduleSlice.reducer,
    weight:   weightSlice.reducer,
    progress: progressSlice.reducer,
  },
});

export type RootState   = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export const { setUser, logout, clearError } = authSlice.actions;
