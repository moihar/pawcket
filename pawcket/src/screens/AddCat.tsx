import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, Button, Image, Alert, TextInput, ScrollView, TouchableOpacity, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { addCat } from '../services/Cats';
import { saveCatImage, deleteCatImage } from '../services/Images';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';

import { Colors } from '../theme/Colors';
import { Spacing } from '../theme/Spacing';
import { Radius } from '../theme/Radius';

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
        savedPhotoUri = saveCatImage(imageUri, name.trim());

        await addCat(name.trim(), description.trim(), savedPhotoUri, coords.latitude, coords.longitude);

        Alert.alert('Success!', `${name} was added!`);

        setName('');
        setDescription('');
        setImageUri(null);

    } catch (error) {
      console.error('Error saving cat:', error);

      // Delete the copied image if saving to Firebase failed.
      if (savedPhotoUri) {
        deleteCatImage(savedPhotoUri);
      }

      Alert.alert('Error', 'Could not save the cat.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.photoSection}>
          {imageUri ? (
            <Image
              source={{ uri: imageUri }}
              style={styles.image}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.placeholder}>
              <Ionicons
                name="camera-outline"
                size={48}
                color={Colors.cocoaBeige}
              />

              <Text style={styles.placeholderTitle}>
                Add a photograph
              </Text>

              <Text style={styles.placeholderText}>
                Capture your new discovery
              </Text>
            </View>
          )}

          <View style={styles.photoActions}>
            <TouchableOpacity
              style={[
                styles.photoButton,
                styles.cameraButton,
                saving && styles.disabledButton,
              ]}
              onPress={takePhoto}
              disabled={saving}
              accessibilityRole="button"
            >
              <Ionicons
                name="camera-outline"
                size={22}
                color={Colors.espresso}
              />

              <Text style={styles.buttonText}>
                Camera
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.photoButton,
                styles.galleryButton,
                saving && styles.disabledButton,
              ]}
              onPress={pickImage}
              disabled={saving}
              accessibilityRole="button"
            >
              <Ionicons
                name="images-outline"
                size={22}
                color={Colors.espresso}
              />

              <Text style={styles.buttonText}>
                Gallery
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.form}>
          <Text style={styles.inputLabel}>
            Cat name
          </Text>

          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Give your new friend a name"
            placeholderTextColor={Colors.warmGray}
            autoCapitalize="words"
            editable={!saving}
            accessibilityLabel="Cat name"
          />

          <View style={styles.labelRow}>
            <Text style={styles.inputLabel}>
              Description
            </Text>

            <Text style={styles.optionalText}>
              Optional
            </Text>
          </View>

          <TextInput
            style={[
              styles.input,
              styles.descriptionInput,
            ]}
            value={description}
            onChangeText={setDescription}
            placeholder="What makes this cat special?"
            placeholderTextColor={Colors.warmGray}
            multiline
            editable={!saving}
            accessibilityLabel="Cat description"
          />
        </View>

        <View style={styles.locationSection}>
          <Ionicons
            name="location-outline"
            size={26}
            color={Colors.felineHazel}
          />

          <View style={styles.locationInfo}>
            <Text style={styles.locationTitle}>
              Encounter location
            </Text>

            <Text style={styles.locationText}>
              Recorded automatically when saving.
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={[
            styles.saveButton,
            saving && styles.disabledButton,
          ]}
          onPress={handleSaveCat}
          disabled={saving}
          accessibilityRole="button"
        >
          {saving ? (
            <View style={styles.savingRow}>
              <ActivityIndicator
                size="small"
                color={Colors.espresso}
              />

              <Text style={styles.saveButtonText}>
                Collecting cat...
              </Text>
            </View>
          ) : (
            <Text style={styles.saveButtonText}>
              Collect cat
            </Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.cream,
  },

  container: {
    flexGrow: 1,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.section,
  },

  photoSection: {
    marginBottom: Spacing.xxl,
  },

  image: {
    width: '100%',
    aspectRatio: 5 / 4,
    borderRadius: Radius.xl,
  },

  placeholder: {
    width: '100%',
    aspectRatio: 5 / 4,
    backgroundColor: Colors.vanilla,
    borderRadius: Radius.xl,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },

  placeholderTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.espresso,
    textAlign: 'center',
    marginTop: Spacing.md,
    marginBottom: Spacing.xs,
  },

  placeholderText: {
    fontSize: 13,
    color: Colors.espresso,
    textAlign: 'center',
  },

  photoActions: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.md,
  },

  photoButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    minHeight: 48,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    borderWidth: 1,
  },

  cameraButton: {
    backgroundColor: Colors.vanilla,
    borderColor: Colors.vanilla,
  },

  galleryButton: {
    backgroundColor: Colors.cream,
    borderColor: Colors.cocoaBeige,
  },

  buttonText: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.espresso,
  },

  form: {
    marginBottom: Spacing.lg,
  },

  inputLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: Colors.espresso,
    marginBottom: Spacing.sm,
  },

  labelRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },

  optionalText: {
    fontSize: 12,
    color: Colors.espresso,
  },

  input: {
    backgroundColor: Colors.cream,
    borderWidth: 1,
    borderColor: Colors.cocoaBeige,
    borderRadius: Radius.md,
    padding: Spacing.lg,
    fontSize: 16,
    color: Colors.espresso,
    marginBottom: Spacing.lg,
  },

  descriptionInput: {
    minHeight: 120,
    textAlignVertical: 'top',
  },

  locationSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.xxl,
  },

  locationInfo: {
    flex: 1,
  },

  locationTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.espresso,
    marginBottom: Spacing.xs,
  },

  locationText: {
    fontSize: 13,
    lineHeight: 19,
    color: Colors.espresso,
  },

  saveButton: {
    backgroundColor: Colors.vanilla,
    borderRadius: Radius.lg,
    minHeight: 52,
    padding: Spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },

  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.espresso,
  },

  savingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },

  disabledButton: {
    opacity: 0.6,
  },
});