import { View, Text, StyleSheet, TextInput, Image, Button, TouchableOpacity, ScrollView, Alert, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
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
import { Ionicons, FontAwesome6 } from '@expo/vector-icons';

import { Colors } from '../theme/Colors';
import { Spacing } from '../theme/Spacing';
import { Radius } from '../theme/Radius';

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
        <KeyboardAvoidingView
            style={styles.screen}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <ScrollView
                contentContainerStyle={styles.container}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.selectionSection}>
                    <Text style={styles.sectionTitle}>Who did you meet?</Text>

                    <Text style={styles.subtitle}>Select a cat from your collection.</Text>

                    {cats.length === 0 ? (
                        <View style={styles.emptyContainer}>
                            <FontAwesome6
                                name="cat"
                                size={40}
                                color={Colors.cocoaBeige}
                            />

                            <Text style={styles.emptyTitle}>No cats available</Text>

                            <Text style={styles.emptyText}>
                                Collect a cat before recording an encounter.
                            </Text>
                        </View>
                    ) : (
                        <View style={styles.catGrid}>
                            {cats.map((cat) => {
                                const isSelected = selectedCat?.id === cat.id;

                                return (
                                    <TouchableOpacity
                                    key={cat.id}
                                    style={[
                                        styles.catCard,
                                        isSelected && styles.selectedCatCard,
                                    ]}
                                    activeOpacity={0.8}
                                    disabled={saving}
                                    accessibilityRole="button"
                                    accessibilityState={{
                                        selected: isSelected,
                                        disabled: saving,
                                    }}
                                    accessibilityLabel={cat.name}
                                    onPress={() => setSelectedCat(cat)}
                                    >
                                    {cat.photoUri ? (
                                        <Image
                                        source={{ uri: cat.photoUri }}
                                        style={styles.catImage}
                                        resizeMode="cover"
                                        />
                                    ) : (
                                        <View style={styles.catPlaceholder}>
                                        <FontAwesome6
                                            name="cat"
                                            size={32}
                                            color={Colors.cocoaBeige}
                                        />
                                        </View>
                                    )}

                                    <View style={styles.catInfo}>
                                        <Text
                                        style={styles.catName}
                                        numberOfLines={1}
                                        >
                                        {cat.name}
                                        </Text>

                                        {isSelected && (
                                        <Ionicons
                                            name="checkmark-circle"
                                            size={20}
                                            color={Colors.espresso}
                                        />
                                        )}
                                    </View>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    )}
                </View>

            <View style={styles.divider} />

            <Text style={styles.sectionTitle}>Your encounter</Text>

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

                        <Text style={styles.placeholderTitle}>Add a photograph</Text>

                        <Text style={styles.placeholderText}>Capture another little memory</Text>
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

                        <Text style={styles.buttonText}>Camera</Text>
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

                        <Text style={styles.buttonText}>Gallery</Text>
                    </TouchableOpacity>
                </View>
            </View>

            <View style={styles.form}>
                <View style={styles.labelRow}>
                    <Text style={styles.inputLabel}>Description</Text>

                    <Text style={styles.optionalText}>Optional</Text>
                </View>

                <TextInput
                    style={styles.descriptionInput}
                    value={description}
                    onChangeText={setDescription}
                    placeholder="What happened during this encounter?"
                    placeholderTextColor={Colors.warmGray}
                    multiline
                    editable={!saving}
                    accessibilityLabel="Encounter description"
                />
            </View>

            <View style={styles.locationSection}>
                <Ionicons
                    name="location-outline"
                    size={26}
                    color={Colors.felineHazel}
                />

                <View style={styles.locationInfo}>
                    <Text style={styles.locationTitle}>Encounter location</Text>

                    <Text style={styles.locationText}>Recorded automatically when saving.</Text>
                </View>
            </View>

            <View style={styles.xpSection}>
                <Ionicons
                    name="heart"
                    size={22}
                    color={Colors.dustyNose}
                />

                <Text style={styles.xpText}>+10 Friendship XP</Text>
            </View>

            <TouchableOpacity
                style={[
                styles.saveButton,
                (saving || cats.length === 0) &&
                    styles.disabledButton,
                ]}
                onPress={handleSaveEncounter}
                disabled={saving || cats.length === 0}
                accessibilityRole="button"
            >
                {saving ? (
                <View style={styles.savingRow}>
                    <ActivityIndicator
                    size="small"
                    color={Colors.espresso}
                    />

                    <Text style={styles.saveButtonText}>
                    Saving encounter...
                    </Text>
                </View>
                ) : (
                <Text style={styles.saveButtonText}>
                    Save encounter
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
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.section,
  },

  selectionSection: {
    marginBottom: Spacing.lg,
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.espresso,
    marginBottom: Spacing.sm,
  },

  subtitle: {
    fontSize: 14,
    lineHeight: 21,
    color: Colors.espresso,
    marginBottom: Spacing.lg,
  },

  catGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },

  catCard: {
    width: '48%',
    backgroundColor: Colors.cream,
    borderWidth: 2,
    borderColor: Colors.vanilla,
    borderRadius: Radius.lg,
    padding: Spacing.sm,
    marginBottom: Spacing.md,
  },

  selectedCatCard: {
    backgroundColor: Colors.vanilla,
    borderColor: Colors.cocoaBeige,
  },

  catImage: {
    width: '100%',
    aspectRatio: 4 / 3,
    borderRadius: Radius.md,
  },

  catPlaceholder: {
    width: '100%',
    aspectRatio: 4 / 3,
    backgroundColor: Colors.cream,
    borderRadius: Radius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },

  catInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.sm,
    minHeight: 24,
  },

  catName: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    color: Colors.espresso,
  },

  emptyContainer: {
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
    paddingHorizontal: Spacing.lg,
  },

  emptyTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: Colors.espresso,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },

  emptyText: {
    fontSize: 14,
    lineHeight: 21,
    color: Colors.espresso,
    textAlign: 'center',
  },

  divider: {
    height: 1,
    backgroundColor: Colors.vanilla,
    marginBottom: Spacing.xxl,
  },

  photoSection: {
    marginTop: Spacing.sm,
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
    marginBottom: Spacing.xxl,
  },

  labelRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },

  inputLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: Colors.espresso,
  },

  optionalText: {
    fontSize: 12,
    color: Colors.espresso,
  },

  descriptionInput: {
    backgroundColor: Colors.cream,
    borderWidth: 1,
    borderColor: Colors.cocoaBeige,
    borderRadius: Radius.md,
    padding: Spacing.lg,
    fontSize: 16,
    color: Colors.espresso,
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

  xpSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },

  xpText: {
    fontSize: 14,
    fontWeight: '500',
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