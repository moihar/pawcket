
import { View, Text, Image, ScrollView, StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CollectionStackParamList } from './types/Navigation';
import { useState, useEffect } from 'react';
import { ref, onValue } from 'firebase/database';
import { auth, db } from './config/firebase';
import { Cat } from './types/Cat';
import FriendshipProgress from './components/FriendshipProgress';
import { getEncounterCount } from './utils/Encounters';

type Props = NativeStackScreenProps<
  CollectionStackParamList,
  'CatProfile'
>;

export default function CatProfile({ route }: Props) {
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

        <Text style={styles.name}>{cat.name}</Text>

        <FriendshipProgress cat={cat} />

        <Text style={styles.sectionTitle}>About</Text>

        <Text style={styles.description}>
            {cat.description || 'No description yet.'}
        </Text>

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
});
