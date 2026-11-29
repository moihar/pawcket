import { ref, push, set, onValue } from "firebase/database";
import { auth, db } from "../config/firebase";
import { Cat } from '../types/Cat';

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

  const cat = {
    id: newCatRef.key,
    name,
    description,
    photoUri,
    latitude,
    longitude,
    createdAt: Date.now(),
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