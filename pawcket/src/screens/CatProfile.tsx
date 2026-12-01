import { View, Text, Image, ScrollView, StyleSheet, TextInput, Button, Alert, TouchableOpacity, ActivityIndicator } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CollectionStackParamList } from '../types/Navigation';
import { useState, useEffect, useLayoutEffect } from 'react';
import { ref, onValue } from 'firebase/database';
import { auth, db } from '../config/firebase';
import { Cat } from '../types/Cat';
import FriendshipProgress from '../components/FriendshipProgress';
import { getEncounterCount } from '../utils/Encounters';
import { updateCat, deleteCat } from '../services/Cats';
import { Ionicons, FontAwesome6 } from '@expo/vector-icons';

import { Colors } from '../theme/Colors';
import { Spacing } from '../theme/Spacing';
import { Radius } from '../theme/Radius';

import { getFriendship } from '../utils/Friendship';

type Props = NativeStackScreenProps<
  CollectionStackParamList,
  'CatProfile'
>;

export default function CatProfile({ route, navigation }: Props) {
    const [cat, setCat] = useState<Cat>(route.params.cat);

    useEffect(() => {
        const user = auth.currentUser;

        if (!user) {
            return;
        }

        const catRef = ref(
            db,
            `users/${user.uid}/cats/${route.params.cat.id}`
        );

        const unsubscribe = onValue(catRef, (snapshot) => {
            if (snapshot.exists()) {
            setCat(snapshot.val());
            }
        });

        return () => unsubscribe();
    }, [route.params.cat.id]);

    const encounters = Object.values(cat.encounters ?? {});

    encounters.sort((a, b) => b.createdAt - a.createdAt);

    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);

    const [editedName, setEditedName] = useState('');
    const [editedDescription, setEditedDescription] = useState('');

    const [deleting, setDeleting] = useState(false);

    useLayoutEffect(() => {
        navigation.setOptions({
            title: '',
            headerRight: () =>
            !editing ? (
                <TouchableOpacity
                style={styles.headerEditButton}
                disabled={deleting || saving}
                accessibilityRole="button"
                accessibilityLabel="Edit cat"
                onPress={() => {
                    setEditedName(cat.name);
                    setEditedDescription(cat.description || '');
                    setEditing(true);
                }}
                >
                <Ionicons
                    name="pencil-outline"
                    size={18}
                    color={Colors.espresso}
                />

                <Text style={styles.headerEditText}>
                    Edit
                </Text>
                </TouchableOpacity>
            ) : null,
        });
        }, [navigation, cat, editing, deleting, saving]);
    
    function startEditing() {
        setEditedName(cat.name);
        setEditedDescription(cat.description);
        setEditing(true);
    }

    function cancelEditing() {
        setEditing(false);
    }


    async function handleSaveCat() {
        if (!editedName.trim()) {
            Alert.alert('Please enter a cat name.');
            return;
        }

        setSaving(true);

        try {
            await updateCat(
                cat.id,
                editedName.trim(),
                editedDescription.trim()
            );

            setEditing(false);

            Alert.alert('Success', 'Cat information updated.');

        } catch (error) {
            console.error('Error updating cat:', error);

            Alert.alert(
                'Error',
                'Could not update cat information.'
            );

        } finally {
            setSaving(false);
        }
    }

    async function handleDeleteCat() {
        setDeleting(true);

        try {
            await deleteCat(cat.id);
            navigation.goBack();
        } catch (error) {
            console.error('Error deleting cat:', error);

            Alert.alert(
                'Error',
                'Could not delete the cat.'
            );

            setDeleting(false);
        }
    }

    function confirmDeleteCat() {
        Alert.alert(
            'Delete cat?',
            `Are you sure you want to delete ${cat.name}? All associated encounters will also be deleted. This action cannot be undone.`,
            [
                {
                    text: 'Cancel',
                    style: 'cancel',
                },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: handleDeleteCat,
                },
            ]
        );
    }


    const friendship = getFriendship(cat);


    return (
        <ScrollView
            style={styles.screen}
            contentContainerStyle={styles.container}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
        >
            {cat.photoUri ? (
            <Image
                source={{ uri: cat.photoUri }}
                style={styles.image}
                resizeMode="cover"
            />
            ) : (
            <View style={styles.placeholder}>
                <FontAwesome6
                    name="cat"
                    size={64}
                    color={Colors.cocoaBeige}
                />
            </View>
            )}

            {editing ? (
            <View style={styles.editForm}>
                <Text style={styles.sectionTitle}>Edit cat</Text>
                <Text style={styles.inputLabel}>Name</Text>

                <TextInput
                    style={styles.input}
                    value={editedName}
                    onChangeText={setEditedName}
                    placeholder="Cat name"
                    placeholderTextColor={Colors.warmGray}
                    editable={!saving}
                />

                <Text style={styles.inputLabel}>Description</Text>

                <TextInput
                    style={[
                        styles.input,
                        styles.descriptionInput,
                    ]}
                    value={editedDescription}
                    onChangeText={setEditedDescription}
                    placeholder="Describe this cat"
                    placeholderTextColor={Colors.warmGray}
                    multiline
                    editable={!saving}
                />

                <TouchableOpacity
                    style={[
                        styles.primaryButton,
                        saving && styles.disabledButton,
                    ]}
                    onPress={handleSaveCat}
                    disabled={saving}
                >
                    {saving ? (
                        <ActivityIndicator color={Colors.espresso} />
                    ) : (
                        <Text style={styles.buttonText}>Save changes</Text>
                    )}
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.secondaryButton}
                    onPress={cancelEditing}
                    disabled={saving}
                >
                    <Text style={styles.buttonText}>Cancel</Text>
                </TouchableOpacity>
            </View>
            ) : (
            <>
                <View style={styles.identitySection}>
                    <View style={styles.nameRow}>
                        <Text style={styles.name}>{cat.name}</Text>

                        <View style={styles.friendshipBadge}>
                            <Ionicons
                                name="heart"
                                size={24}
                                color={Colors.dustyNose}
                            />

                            <Text style={styles.friendshipNumber}>{friendship.level}</Text>
                        </View>
                    </View>

                    <Text style={styles.date}>
                        First collected{' '}
                        {new Date(cat.createdAt).toLocaleDateString(
                        'en-GB',
                        {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                        }
                        )}
                    </Text>
                </View>

                <View style={styles.aboutSection}>
                    <Text style={styles.sectionTitle}>About</Text>

                    <Text style={styles.description}>
                        {cat.description || 'No description yet.'}
                    </Text>
                </View>
            </>
            )}

            <FriendshipProgress cat={cat} />

            <View style={styles.historyHeader}>
                <Text style={styles.historyTitle}>Encounter history</Text>

                <Text style={styles.encounterCount}>
                    {getEncounterCount(cat)}{' '}
                    {getEncounterCount(cat) === 1
                    ? 'encounter'
                    : 'encounters'}
                </Text>
            </View>

            {encounters.length === 0 && (
                <Text style={styles.emptyText}>
                    No recorded encounters yet.
                </Text>
            )}

            {encounters.map((encounter) => (
                <View
                    key={encounter.id}
                    style={styles.encounterCard}
                >
                    {encounter.photoUri && (
                        <Image
                            source={{ uri: encounter.photoUri }}
                            style={styles.encounterImage}
                            resizeMode="cover"
                        />
                    )}

                    <View style={styles.encounterInfo}>
                        <Text style={styles.encounterDate}>
                            {new Date(
                                encounter.createdAt
                            ).toLocaleDateString('en-GB', {
                                day: 'numeric',
                                month: 'long',
                                year: 'numeric',
                            })}
                        </Text>

                        <Text style={styles.encounterTime}>
                            {new Date(
                                encounter.createdAt
                            ).toLocaleTimeString('fi-FI', {
                                hour: '2-digit',
                                minute: '2-digit',
                            })}
                        </Text>

                        <Text style={styles.encounterDescription}>
                            {encounter.description || 'No description.'}
                        </Text>
                    </View>
                </View>
            ))}

            {!editing && (
                <TouchableOpacity
                    style={[
                        styles.deleteButton,
                        deleting && styles.disabledButton,
                    ]}
                    onPress={confirmDeleteCat}
                    disabled={deleting || saving}
                >
                    {deleting ? (
                        <ActivityIndicator
                            color={Colors.espresso}
                        />
                    ) : (
                        <Text style={styles.deleteButtonText}>
                            Delete cat
                        </Text>
                    )}
                </TouchableOpacity>
            )}
        </ScrollView>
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
    paddingBottom: Spacing.xxl,
  },

  headerEditButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    minHeight: 44,
    paddingHorizontal: Spacing.sm,
  },

  headerEditText: {
    fontSize: 15,
    fontWeight: '500',
    color: Colors.espresso,
  },

  image: {
    width: '100%',
    aspectRatio: 5 / 4,
    borderRadius: Radius.xl,
    marginBottom: Spacing.lg,
  },

  placeholder: {
    width: '100%',
    aspectRatio: 5 / 4,
    borderRadius: Radius.xl,
    backgroundColor: Colors.vanilla,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },

  identitySection: {
    marginBottom: Spacing.xxl,
  },

  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.xs,
  },

  name: {
    flex: 1,
    fontSize: 30,
    fontWeight: 'bold',
    color: Colors.espresso,
  },

  friendshipBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },

  friendshipNumber: {
    fontSize: 22,
    fontWeight: '600',
    color: Colors.espresso,
  },

  date: {
    fontSize: 13,
    color: Colors.espresso,
  },

  aboutSection: {
    marginBottom: Spacing.xxl,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.espresso,
    marginBottom: Spacing.sm,
  },

  description: {
    fontSize: 15,
    lineHeight: 23,
    color: Colors.espresso,
  },

  historyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },

  historyTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: '600',
    color: Colors.espresso,
  },

  encounterCount: {
    fontSize: 12,
    color: Colors.espresso,
  },

  encounterCard: {
    backgroundColor: Colors.cream,
    borderWidth: 1,
    borderColor: Colors.vanilla,
    borderRadius: Radius.lg,
    padding: Spacing.sm,
    marginBottom: Spacing.lg,
  },

  encounterImage: {
    width: '100%',
    aspectRatio: 16 / 10,
    borderRadius: Radius.md,
  },

  encounterInfo: {
    padding: Spacing.md,
  },

  encounterDate: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.espresso,
    marginBottom: Spacing.xs,
  },

  encounterTime: {
    fontSize: 12,
    color: Colors.espresso,
    marginBottom: Spacing.sm,
  },

  encounterDescription: {
    fontSize: 14,
    lineHeight: 21,
    color: Colors.espresso,
  },

  emptyText: {
    fontSize: 14,
    color: Colors.espresso,
    textAlign: 'center',
    paddingVertical: Spacing.xxl,
  },

  editForm: {
    marginBottom: Spacing.xxl,
  },

  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.espresso,
    marginBottom: Spacing.sm,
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

  primaryButton: {
    backgroundColor: Colors.vanilla,
    borderRadius: Radius.lg,
    minHeight: 48,
    padding: Spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },

  secondaryButton: {
    backgroundColor: Colors.cream,
    borderWidth: 1,
    borderColor: Colors.cocoaBeige,
    borderRadius: Radius.lg,
    minHeight: 48,
    padding: Spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },

  buttonText: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.espresso,
  },

  disabledButton: {
    opacity: 0.6,
  },

  deleteButton: {
    borderWidth: 1,
    borderColor: Colors.dustyNose,
    borderRadius: Radius.lg,
    minHeight: 48,
    padding: Spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.xl,
    marginBottom: Spacing.lg,
  },

  deleteButtonText: {
    fontSize: 15,
    fontWeight: '500',
    color: Colors.espresso,
  },
});