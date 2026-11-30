import { View, Text, Image, ScrollView, StyleSheet, TextInput, Button, Alert } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CollectionStackParamList } from '../types/Navigation';
import { useState, useEffect } from 'react';
import { ref, onValue } from 'firebase/database';
import { auth, db } from '../config/firebase';
import { Cat } from '../types/Cat';
import FriendshipProgress from '../components/FriendshipProgress';
import { getEncounterCount } from '../utils/Encounters';
import { updateCat, deleteCat } from '../services/Cats';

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


    return (
        <ScrollView contentContainerStyle={styles.container}>
            {cat.photoUri ? (
                <Image
                    source={{ uri: cat.photoUri }}
                    style={styles.image}
                />
            ) : (
                <View style={styles.placeholder}>
                    <Text>No photo</Text>
                </View>
            )}

        
            {editing ? (
                <View style={styles.editForm}>

                    <Text style={styles.inputLabel}> Cat name </Text>
                    <TextInput
                        style={styles.input}
                        value={editedName}
                        onChangeText={setEditedName}
                        placeholder="Cat name"
                        editable={!saving}
                    />
                    <Text style={styles.inputLabel}> Description </Text>
                    <TextInput
                        style={[styles.input, styles.descriptionInput]}
                        value={editedDescription}
                        onChangeText={setEditedDescription}
                        placeholder="Description"
                        multiline
                        editable={!saving}
                    />
                    <Button
                        title={saving ? 'Saving...' : 'Save changes'}
                        onPress={handleSaveCat}
                        disabled={saving}
                    />
                    <View style={styles.cancelButton}>
                    <Button
                        title="Cancel"
                        onPress={cancelEditing}
                        disabled={saving}
                    />
                    </View>

                </View>
            ) : (
                <>
                    <Text style={styles.name}> {cat.name} </Text>
                    <View style={styles.editButton}>
                    <Button
                        title="Edit cat"
                        onPress={startEditing}
                        disabled={deleting}
                    />
                    </View>
                </>
            )}


        <FriendshipProgress cat={cat} />

        {!editing && (
            <>
                <Text style={styles.sectionTitle}>About</Text>

                <Text style={styles.description}>
                    {cat.description || 'No description yet.'}
                </Text>
            </>
        )}

        <Text style={styles.sectionTitle}>First collected</Text>

        <Text style={styles.date}>
            {new Date(cat.createdAt).toLocaleDateString('fi-FI')}
        </Text>


        <Text style={styles.sectionTitle}>Encounter history</Text>
        <Text style={styles.encounterCount}>
            Total encounters: {getEncounterCount(cat)}
        </Text>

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
                    />
                )}

                <View style={styles.encounterInfo}>
                <Text style={styles.encounterDate}>
                    {new Date(encounter.createdAt).toLocaleString('fi-FI')}
                </Text>

                <Text style={styles.encounterDescription}>
                    {encounter.description || 'No description.'}
                </Text>
                </View>
            </View>
        ))}

        {!editing && (
            <View style={styles.deleteButton}>
                <Button
                    title={deleting ? 'Deleting...' : 'Delete cat'}
                    onPress={confirmDeleteCat}
                    color="#B85450"
                    disabled={deleting || saving}
                />
            </View>
        )}


        </ScrollView>
    );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#fff',
    padding: 20,
  },
  image: {
    width: '100%',
    height: 300,
    borderRadius: 15,
  },
  placeholder: {
    width: '100%',
    height: 300,
    backgroundColor: '#ddd',
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  name: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
  },
  date: {
    fontSize: 16,
    color: '#666',
  },
  encounterCount: {
        fontSize: 16,
        color: '#666',
        marginBottom: 15,
    },
    emptyText: {
        fontSize: 14,
        color: '#666',
        marginBottom: 15,
    },
    encounterCard: {
        flexDirection: 'row',
        backgroundColor: '#f5f5f5',
        borderRadius: 10,
        padding: 10,
        marginBottom: 12,
    },
    encounterImage: {
        width: 100,
        height: 100,
        borderRadius: 8,
        marginRight: 12,
    },
    encounterInfo: {
        flex: 1,
    },
    encounterDate: {
        fontSize: 14,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    encounterDescription: {
        fontSize: 14,
        color: '#666',
    },
    editForm: {
        marginTop: 20,
        marginBottom: 15,
    },
    inputLabel: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    input: {
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
        marginBottom: 15,
    },
    descriptionInput: {
        minHeight: 100,
        textAlignVertical: 'top',
    },
    editButton: {
        marginBottom: 10,
    },
    cancelButton: {
        marginTop: 10,
    },
    deleteButton: {
        marginTop: 30,
        marginBottom: 20,
    },
});
