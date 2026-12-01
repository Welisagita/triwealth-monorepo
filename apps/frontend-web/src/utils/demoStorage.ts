export const DEMO_LIMITS = {
  CASH_TX: 3,      // Maks. 3 kali simulasi Deposit/Tarik Dana
  WATCHLIST: 3,    // Maks. 3 aset tambahan di Watchlist
  TRADES: 3,       // Maks. 3 transaksi Beli/Jual baru
  POSTS: 3,        // Maks. 3 postingan baru di Komunitas
};

export const isDemoUser = (): boolean => {
  const token = localStorage.getItem('token');
  if (!token) return false;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return Boolean(payload.isDemo || payload.email === 'demo@triwealth.id');
  } catch {
    return false;
  }
};

// --- GLOBAL ACTION TRACKER (Untuk pemicu Pop-up di Fase 5) ---
export const trackDemoAction = (): number => {
  const current = Number(localStorage.getItem('demo_action_count') || '0') + 1;
  localStorage.setItem('demo_action_count', String(current));
  window.dispatchEvent(new CustomEvent('demo-action-tracked', { detail: { count: current } }));
  return current;
};

// --- HELPER GENERIC LOCALSTORAGE ---
export const getDemoList = <T>(key: string): T[] => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const saveDemoList = <T>(key: string, list: T[]): void => {
  localStorage.setItem(key, JSON.stringify(list));
};

// --- KHUSUS KAS DASHBOARD ---
export const getDemoCashDelta = (): number => {
  return Number(localStorage.getItem('demo_cash_delta') || '0');
};

export const getDemoCashTxCount = (): number => {
  return Number(localStorage.getItem('demo_cash_tx_count') || '0');
};

export const recordDemoCashTx = (delta: number): void => {
  const newDelta = getDemoCashDelta() + delta;
  const newCount = getDemoCashTxCount() + 1;
  localStorage.setItem('demo_cash_delta', String(newDelta));
  localStorage.setItem('demo_cash_tx_count', String(newCount));
  trackDemoAction();
};