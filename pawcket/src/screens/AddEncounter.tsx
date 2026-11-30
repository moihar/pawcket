import { View, Text, StyleSheet, TextInput, Image, Button, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useState, useEffect } from 'react';

import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';

import { File } from 'expo-file-system';
import { onAuthStateChanged } from 'firebase/auth';

import { auth } from '../config/firebase';
import { Cat } from '../types/Cat';
import { subscribeToCats } from '../services/Cats';
import { addEncounter } from '../services/Encounters';
import { saveCatImage } from '../services/Images';

export default function AddEncounter() {

    const [cats, setCats] = useState<Cat[]>([]);
    const [userId, setUserId] = useState<string | null>(null);

    const [selectedCat, setSelectedCat] = useState<Cat | null>(null);

    const [description, setDescription] = useState('');
    const [imageUri, setImageUri] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            setUserId(user ? user.uid : null);
            setSelectedCat(null);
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
            Alert.alert('Error', 'Could not load your cats.');
            }
        );

        return () => unsubscribe();
    }, [userId]);


    async function pickImage() {
        const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.8,
        });

        if (!result.canceled) {
        setImageUri(result.assets[0].uri);
        }
    }

    async function takePhoto() {
        const permission =
        await ImagePicker.requestCameraPermissionsAsync();

        if (!permission.granted) {
            Alert.alert('Camera permission required');
            return;
        }

        const result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            quality: 0.8,
        });

        if (!result.canceled) {
            setImageUri(result.assets[0].uri);
        }
    }

    async function getLocation() {
        const permission =
        await Location.requestForegroundPermissionsAsync();

        if (!permission.granted) {
            throw new Error('Location permission was denied.');
        }

        const location = await Location.getCurrentPositionAsync({});

        return location.coords;
    }


    async function handleSaveEncounter() {
        if (!selectedCat) {
            Alert.alert('Please select a cat.');
            return;
        }

        if (!imageUri) {
            Alert.alert('Please add a photograph.');
            return;
        }

        setSaving(true);

        let savedPhotoUri: string | undefined;

        try {
            const coords = await getLocation();

            savedPhotoUri = saveCatImage( imageUri, selectedCat.name);

            await addEncounter(
                selectedCat.id,
                description.trim(),
                savedPhotoUri,
                coords.latitude,
                coords.longitude
            );

            Alert.alert('Success', 'Encounter saved successfully.');

            setSelectedCat(null);
            setDescription('');
            setImageUri(null);

        } catch (error) {
            console.error('Error saving encounter:', error);

            if (savedPhotoUri) {
                try {
                    new File(savedPhotoUri).delete();
                } catch (deleteError) {
                    console.error(deleteError);
                }
            }

            Alert.alert('Error', 'Could not save the encounter.');

        } finally {
            setSaving(false);
        }
    }



    
    return (
        <ScrollView contentContainerStyle={styles.container}>
            <Text style={styles.sectionTitle}>Select a cat</Text>
            {cats.length === 0 && (
                <Text style={styles.emptyText}>
                    No cats in your collection yet.
                </Text>
            )}

            <View style={styles.catList}>
            {cats.map((cat) => (
                <TouchableOpacity
                key={cat.id}
                disabled={saving}
                style={[
                    styles.catCard,
                    selectedCat?.id === cat.id &&
                    styles.selectedCatCard,
                ]}
                onPress={() => setSelectedCat(cat)}
                >
                {cat.photoUri && (
                    <Image
                    source={{ uri: cat.photoUri }}
                    style={styles.catImage}
                    />
                )}

                <Text style={styles.catName}>{cat.name}</Text>
                </TouchableOpacity>
            ))}
            </View>

            <Text style={styles.sectionTitle}>
            Encounter photograph
            </Text>

            {imageUri && (
            <Image
                source={{ uri: imageUri }}
                style={styles.preview}
            />
            )}

            <View style={styles.photoButtons}>
            <Button
                title="Take photo"
                onPress={takePhoto}
                disabled={saving}
            />

            <Button
                title="Choose photo"
                onPress={pickImage}
                disabled={saving}
            />
            </View>

            <Text style={styles.sectionTitle}>Description</Text>

            <TextInput
            style={styles.input}
            placeholder="Describe your encounter..."
            value={description}
            onChangeText={setDescription}
            editable={!saving}
            multiline
            />

            <Text style={styles.locationText}>
            Your current location will be saved with the encounter.
            </Text>

            <Button
            title={saving ? 'Saving...' : 'Save encounter'}
            onPress={handleSaveEncounter}
            disabled={saving || !selectedCat || !imageUri}
            />

        </ScrollView>
    );

}


const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#fff',
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 15,
    marginBottom: 12,
  },
  catList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  catCard: {
    width: '30%',
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
    borderWidth: 2,
    borderColor: 'transparent',
    padding: 8,
  },
  selectedCatCard: {
    borderColor: '#C68F8D',
    backgroundColor: '#FBF8F1',
  },
  catImage: {
    width: '100%',
    height: 80,
    borderRadius: 8,
  },
  catName: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
  },
  emptyText: {
    color: '#666',
    marginBottom: 15,
  },
  preview: {
    width: '100%',
    height: 250,
    borderRadius: 10,
    marginBottom: 15,
  },
  photoButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 15,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    minHeight: 100,
    textAlignVertical: 'top',
    marginBottom: 15,
  },
  locationText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
  },
});

