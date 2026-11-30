import { Encounter } from './Encounter';

export type Cat = {
  id: string;
  name: string;
  description: string;
  photoURL?: string;
  createdAt: number;
  latitude?: number;
  longitude?: number;
  encounters?: Record<string, Encounter>;
};