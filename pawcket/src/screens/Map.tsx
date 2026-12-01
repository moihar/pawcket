import { useEffect, useState } from 'react';
import { StyleSheet, Alert } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../config/firebase';
import { subscribeToCats } from '../services/Cats';
import { Cat } from '../types/Cat';



export default function Map() {

    const [cats, setCats] = useState<Cat[]>([]);
    const [userId, setUserId] = useState<string | null>(null);
    const [location, setLocation] = useState<Location.LocationObject | null>(null); // State where location is saved

    useEffect(() => {
        (async () => {
            try {
                const { status } =
                    await Location.requestForegroundPermissionsAsync();

                if (status !== 'granted') {
                    Alert.alert('No permission to get location');
                    return;
                }

                const currentLocation =
                    await Location.getCurrentPositionAsync({});

                setLocation(currentLocation);

            } catch (error) {
                console.error('Error getting location:', error);

                Alert.alert(
                    'Location unavailable',
                    'Could not retrieve your current location.'
                );
            }
        })();
    }, []);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            setUserId(user ? user.uid : null);
        });

        return () => unsubscribe();
    }, []);

    useEffect(() => {
        if (!userId) {
            setCats([]);
            return;
        }

        const unsubscribe = subscribeToCats(
            userId,
            (savedCats) => {
            setCats(savedCats);
            },
            (error) => {
            console.error('Error loading cats:', error);
            }
        );

        return () => unsubscribe();
    }, [userId]);



  return (
    <MapView
        style={styles.map}
        initialRegion={{
            latitude: 60.200692,
            longitude: 24.934302,
            latitudeDelta: 0.0322,
            longitudeDelta: 0.0221,
        }}
        showsUserLocation={!!location}
        >

        {cats.map((cat) => {
            const encounters = Object.values(cat.encounters ?? {});

            if (encounters.length > 0) {
                return encounters.map((encounter) => (
                <Marker
                    key={`${cat.id}-${encounter.id}`}
                    coordinate={{
                        latitude: encounter.latitude,
                        longitude: encounter.longitude,
                    }}
                    title={cat.name}
                    description={
                        new Date(encounter.createdAt).toLocaleString('fi-FI')
                    }
                    pinColor="#C68F8D"
                />
                ));
            }

            if (cat.latitude === undefined || cat.longitude === undefined) {
                return null;
            }

            return (
                <Marker
                key={cat.id}
                coordinate={{
                    latitude: cat.latitude,
                    longitude: cat.longitude,
                }}
                title={cat.name}
                description={
                    new Date(cat.createdAt).toLocaleString('fi-FI')
                }
                pinColor="#C68F8D"
                />
            );
        })}


    </MapView>
  );
}

const styles = StyleSheet.create({
  map: {
    flex: 1,
  },
});