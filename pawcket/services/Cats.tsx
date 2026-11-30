import { ref, push, set, onValue, update, remove, get } from "firebase/database";
import { auth, db } from "../config/firebase";
import { Cat } from '../types/Cat';
import { Encounter } from '../types/Encounter';
import { deleteCatImage } from './Images';

export async function addCat(
  name: string,
  description: string,
  photoUri: string,
  latitude: number,
  longitude: number
) {
  const user = auth.currentUser;

  if (!user) {
    throw new Error('You must be logged in.');
  }

  // Find the logged-in user's cats in Firebase.
  const catsRef = ref(db, `users/${user.uid}/cats`);
  // Generate a unique ID for the new cat.
  const newCatRef = push(catsRef);

  const firstEncounterRef = push(
    ref(db, `users/${user.uid}/cats/${newCatRef.key}/encounters`)
  );

  if (!firstEncounterRef.key) {
    throw new Error('Could not generate encounter ID.');
  }

  const createdAt = Date.now();

  const firstEncounter: Encounter = {
    id: firstEncounterRef.key,
    description,
    photoUri,
    latitude,
    longitude,
    createdAt,
  };



  const cat = {
    id: newCatRef.key,
    name,
    description,
    photoUri,
    latitude,
    longitude,
    createdAt,
    encounters: { [firstEncounter.id]: firstEncounter },
  };

  await set(newCatRef, cat);

  return cat;
}


export function subscribeToCats(
  userId: string,
  callback: (cats: Cat[]) => void,
  onError: (error: Error) => void
) {
  const catsRef = ref(db, `users/${userId}/cats`);

  const unsubscribe = onValue(
    catsRef,
    (snapshot) => {
      const data = snapshot.val();

      if (!data) {
        callback([]);
        return;
      }

      const cats: Cat[] = Object.values(data);

      // Display newest cats first.
      cats.sort((a, b) => b.createdAt - a.createdAt);

      callback(cats);
    },
    onError
  );

  return unsubscribe;
}


export async function updateCat(
  catId: string,
  name: string,
  description: string
) {
  const user = auth.currentUser;

  if (!user) {
    throw new Error('You must be logged in.');
  }

  const catRef = ref(
    db,
    `users/${user.uid}/cats/${catId}`
  );

  await update(catRef, {
    name,
    description,
  });
}



export async function deleteCat(catId: string) {
  const user = auth.currentUser;

  if (!user) {
    throw new Error('You must be logged in.');
  }

  const catsRef = ref( db, `users/${user.uid}/cats` );

  const catRef = ref( db, `users/${user.uid}/cats/${catId}`);

  const snapshot = await get(catsRef);

  const cats: Record<string, Cat> =
    snapshot.val() ?? {};

  const cat = cats[catId];

  if (!cat) {
    return;
  }

  const imageUris = new Set<string>();

  if (cat.photoUri) {
    imageUris.add(cat.photoUri);
  }

  const encounters = Object.values(
    cat.encounters ?? {}
  );

  for (const encounter of encounters) {
    if (encounter.photoUri) {
      imageUris.add(encounter.photoUri);
    }
  }

  // Preserve images referenced by other cats.
  for (const otherCat of Object.values(cats)) {
    if (otherCat.id === catId) {
      continue;
    }

    if (otherCat.photoUri) {
      imageUris.delete(otherCat.photoUri);
    }

    for (const encounter of Object.values(
      otherCat.encounters ?? {}
    )) {
      if (encounter.photoUri) {
        imageUris.delete(encounter.photoUri);
      }
    }
  }

  // Delete the Firebase record first.
  await remove(catRef);

  // Clean up locally stored photographs.
  for (const imageUri of imageUris) {
    deleteCatImage(imageUri);
  }
}
