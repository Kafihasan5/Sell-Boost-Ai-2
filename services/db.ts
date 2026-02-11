import { User, Role, Plan, Usage, HistoryItem } from '../types';

const USERS_KEY = 'sellboost_users';
const CURRENT_USER_KEY = 'sellboost_current_user';

const defaultUsage: Usage = {
  captions: 0, offers: 0, replies: 0, images: 0,
  hooks: 0, adPacks: 0, bios: 0, comments: 0, plans: 0, descriptions: 0,
  posters: 0, backgrounds: 0,
  winningAngles: 0, pricePsychology: 0, bundlePlans: 0, splitTests: 0, objections: 0
};

export const getUsers = (): User[] => {
  const usersJson = localStorage.getItem(USERS_KEY);
  const users: User[] = usersJson ? JSON.parse(usersJson) : [];
  
  // Migration: Ensure all users have the new usage fields and history array
  return users.map(u => ({
    ...u,
    usage: {
      ...defaultUsage,
      ...u.usage // Overwrite defaults with existing values
    },
    history: u.history || []
  }));
};

export const saveUser = (user: User) => {
  const users = getUsers();
  const index = users.findIndex(u => u.id === user.id);
  if (index >= 0) {
    users[index] = user;
  } else {
    users.push(user);
  }
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  
  // If updating current user
  const currentUser = getCurrentUser();
  if (currentUser && currentUser.id === user.id) {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  }
};

// Helper to add history and cleanup old items (30 days)
export const addHistoryItem = (user: User, item: HistoryItem): User => {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const currentHistory = user.history || [];
  
  // Filter out old items first, BUT keep adPack items forever as requested
  const validHistory = currentHistory.filter(h => {
    if (h.type === 'adPack') return true; 
    return new Date(h.createdAt) > thirtyDaysAgo;
  });

  // Add new item to the beginning
  const newHistory = [item, ...validHistory];

  const updatedUser: User = {
    ...user,
    history: newHistory
  };

  try {
    saveUser(updatedUser);
  } catch (e) {
    console.error("Storage quota exceeded", e);
    // Emergency cleanup if quota exceeded. Slice to safe limit (50).
    updatedUser.history = newHistory.slice(0, 50); 
    saveUser(updatedUser);
  }
  
  return updatedUser;
};

export const getCurrentUser = (): User | null => {
  const userJson = localStorage.getItem(CURRENT_USER_KEY);
  if (!userJson) return null;
  
  const user = JSON.parse(userJson);
  // Ensure runtime compatibility for current session
  return {
    ...user,
    usage: {
      ...defaultUsage,
      ...user.usage
    },
    history: user.history || []
  };
};

export const setCurrentUser = (user: User | null) => {
  if (user) {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(CURRENT_USER_KEY);
  }
};

export const deleteUser = (userId: string) => {
  const users = getUsers().filter(u => u.id !== userId);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

// Initialize DB and Seed Data
const initDb = () => {
  let users = getUsers();
  let hasChanges = false;

  // Create or Update Admin 'kafihasan'
  const adminIndex = users.findIndex(u => u.role === Role.ADMIN);
  
  const adminData: User = {
    id: 'admin-1',
    name: 'Kafi Hasan',
    email: 'kafihasan', // Username
    password: '123',
    role: Role.ADMIN,
    plan: Plan.PRO,
    usage: defaultUsage,
    history: [],
    createdAt: new Date().toISOString(),
  };

  if (adminIndex >= 0) {
    // Force update credentials if they don't match
    if (users[adminIndex].email !== 'kafihasan' || users[adminIndex].password !== '123') {
       users[adminIndex] = {
         ...users[adminIndex],
         email: 'kafihasan',
         password: '123',
         name: 'Kafi Hasan'
       };
       hasChanges = true;
    }
  } else {
    // Create new admin
    users.push(adminData);
    hasChanges = true;
  }

  if (hasChanges) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }
};

// Seed DB
initDb();