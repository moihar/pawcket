
import { ref, push, set } from 'firebase/database';
import { auth, db } from '../config/firebase';
import { Encounter } from '../types/Encounter';

export async function addEncounter(
  catId: string,
  description: string,
  photoUri: string,
  latitude: number,
  longitude: number
) {
  const user = auth.currentUser;

  if (!user) {
    throw new Error('You must be logged in.');
  }

  const encountersRef = ref(
    db,
    `users/${user.uid}/cats/${catId}/encounters`
  );

  const newEncounterRef = push(encountersRef);

  if (!newEncounterRef.key) {
    throw new Error('Could not generate encounter ID.');
  }

  const encounter: Encounter = {
    id: newEncounterRef.key,
    description,
    photoUri,
    latitude,
    longitude,
    createdAt: Date.now(),
  };

  await set(newEncounterRef, encounter);

  return encounter;
}
