type Key = 'ny-lang' | 'ny-tz' | 'ny-who' | 'ny-sound';

// localStorage може кидати помилку (приватний режим, заборонені куки)
export const storage = {
  get(key: Key): string | null {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key: Key, value: string): void {
    try {
      localStorage.setItem(key, value);
    } catch {
      // налаштування просто не збережуться
    }
  },
};
