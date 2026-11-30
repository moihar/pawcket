import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, Button, Image, Alert, TextInput, ScrollView } from 'react-native';
import { getAuth } from "firebase/auth";
import { app } from "../config/firebase";
import { useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { addCat } from '../services/Cats';
import { saveCatImage } from '../services/Images';
import * as Location from 'expo-location';

export default function AddCat() {
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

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


  async function handleSaveCat() {
    if (!name.trim()) {
        Alert.alert('Please enter a name for the cat.');
        return;
    }
    if (!imageUri) {
      Alert.alert('Please select a photograph.');
      return;
    }

    setSaving(true);
    let savedPhotoUri: string | null = null;

    try {

        const coords = await getLocation();
        savedPhotoUri = saveCatImage(imageUri);

        await addCat(name.trim(), description.trim(), savedPhotoUri, coords.latitude, coords.longitude);

        Alert.alert('Success!', `${name} was added!`);

        setName('');
        setDescription('');
        setImageUri(null);

    } catch (error) {
      console.error('Error saving cat:', error);

      // Delete the copied image if saving to Firebase failed.
      if (savedPhotoUri) {
        try {
          new File(savedPhotoUri).delete();
        } catch (cleanupError) {
          console.error('Image cleanup failed:', cleanupError);
        }
      }

      Alert.alert('Error', 'Could not save the cat.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Add a Cat</Text>

      <View style={styles.buttonContainer}>
        <Button
          title="Choose from Gallery"
          onPress={pickImage}
        />

        <Button
          title="Take a Photo"
          onPress={takePhoto}
        />
      </View>

      {imageUri && (
        <Image
          source={{ uri: imageUri }}
          style={styles.image}
        />
      )}

      <TextInput
        style={styles.input}
        placeholder="Cat's name"
        value={name}
        onChangeText={setName}
      />

      <TextInput
        style={styles.input}
        placeholder="Description (optional)"
        value={description}
        onChangeText={setDescription}
        multiline
      />

      <Button
        title={saving ? 'Saving...' : 'Save Cat'}
        onPress={handleSaveCat}
        disabled={saving}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  buttonContainer: {
    gap: 15,
    marginBottom: 20,
  },
  image: {
    width: 250,
    height: 250,
    borderRadius: 10,
    alignSelf: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 12,
    marginBottom: 15,
    borderRadius: 5,
  },
});