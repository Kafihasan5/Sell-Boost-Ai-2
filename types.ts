export enum Role {
  USER = 'user',
  ADMIN = 'admin',
}

export enum Plan {
  FREE = 'free',
  PRO = 'pro',
}

export interface Usage {
  captions: number;
  offers: number;
  replies: number;
  images: number;
  hooks: number;
  adPacks: number;
  bios: number;
  comments: number;
  plans: number;
  descriptions: number;
  posters: number;
  backgrounds: number;
  // New Features
  winningAngles: number;
  pricePsychology: number;
  bundlePlans: number;
  splitTests: number;
  objections: number;
}

export interface HistoryItem {
  id: string;
  type: 'caption' | 'offer' | 'reply' | 'image' | 'hook' | 'adPack' | 'bio' | 'comment' | 'plan' | 'description' | 'poster' | 'background' | 'winningAngle' | 'pricePsychology' | 'bundlePlan' | 'splitTest' | 'objection';
  content: string; // Text content or Base64 Image
  title: string; // Short summary
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: Role;
  plan: Plan;
  usage: Usage;
  history: HistoryItem[];
  createdAt: string;
}

export const PLAN_LIMITS = {
  [Plan.FREE]: {
    captions: 10,
    offers: 5,
    replies: 0,
    images: 5,
    hooks: 5,
    adPacks: 1,
    bios: 2,
    comments: 5,
    plans: 1,
    descriptions: 3,
    posters: 1,
    backgrounds: 2,
    winningAngles: 2,
    pricePsychology: 2,
    bundlePlans: 2,
    splitTests: 2,
    objections: 5,
  },
  [Plan.PRO]: {
    captions: Infinity,
    offers: Infinity,
    replies: Infinity,
    images: Infinity,
    hooks: Infinity,
    adPacks: Infinity,
    bios: Infinity,
    comments: Infinity,
    plans: Infinity,
    descriptions: Infinity,
    posters: Infinity,
    backgrounds: Infinity,
    winningAngles: Infinity,
    pricePsychology: Infinity,
    bundlePlans: Infinity,
    splitTests: Infinity,
    objections: Infinity,
  }
};