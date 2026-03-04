import { AppState, UserProfile } from '../types';

const DB_PREFIX = 'altbank_db_';
const USERS_KEY = 'altbank_users';

// Initial state template
const INITIAL_STATE: AppState = {
  user: null,
  transactions: [],
  cards: [],
  loans: [],
  bills: [],
  recurringBills: [],
  piggyBank: {
    balance: 0,
    history: []
  }
};

export const loadState = (userId: string): AppState => {
  const key = `${DB_PREFIX}${userId}`;
  const saved = localStorage.getItem(key);
  
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {
      console.error("Error parsing user state", e);
    }
  }
  
  // Return a fresh state for this user
  return JSON.parse(JSON.stringify(INITIAL_STATE));
};

export const saveState = (userId: string, state: AppState) => {
  if (!userId) return;
  const key = `${DB_PREFIX}${userId}`;
  localStorage.setItem(key, JSON.stringify(state));
};
