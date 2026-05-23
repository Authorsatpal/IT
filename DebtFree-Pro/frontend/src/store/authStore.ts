import { create } from 'zustand';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  login: (user: User, accessToken: string, refreshToken: string) => void;
  logout: () => void;
  updateUser: (user: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>((set) => {
  // Load initial state from LocalStorage for persistence
  const persistedUser = localStorage.getItem('df_user');
  const persistedAccessToken = localStorage.getItem('df_access_token');
  const persistedRefreshToken = localStorage.getItem('df_refresh_token');

  return {
    user: persistedUser ? JSON.parse(persistedUser) : null,
    accessToken: persistedAccessToken,
    refreshToken: persistedRefreshToken,
    isAuthenticated: !!persistedAccessToken,
    login: (user, accessToken, refreshToken) => {
      localStorage.setItem('df_user', JSON.stringify(user));
      localStorage.setItem('df_access_token', accessToken);
      localStorage.setItem('df_refresh_token', refreshToken);
      set({ user, accessToken, refreshToken, isAuthenticated: true });
    },
    logout: () => {
      localStorage.removeItem('df_user');
      localStorage.removeItem('df_access_token');
      localStorage.removeItem('df_refresh_token');
      set({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false });
    },
    updateUser: (updatedFields) => {
      set((state) => {
        if (!state.user) return state;
        const newUser = { ...state.user, ...updatedFields };
        localStorage.setItem('df_user', JSON.stringify(newUser));
        return { user: newUser };
      });
    },
  };
});
