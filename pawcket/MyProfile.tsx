import { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, ActivityIndicator, Image, TextInput, Button, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { auth } from './config/firebase';
import { subscribeToCats } from './services/cats';
import { Cat } from './types/Cat';


export default function MyProfile() {
  const user = auth.currentUser;

  const [cats, setCats] = useState<Cat[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const unsubscribe = subscribeToCats(
      user.uid,
      (savedCats) => {
        setCats(savedCats);
        setLoading(false);
        setError(false);
      },
      (error) => {
        console.error('Error loading statistics:', error);
        setError(true);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user?.uid]);

  const totalCats = cats.length;

  const totalEncounters = cats.reduce((total, cat) => {
    const encounters = Object.values(cat.encounters ?? {});

    const hasFirstEncounter = encounters.some(
      (encounter) => encounter.createdAt === cat.createdAt
    );

    return total + encounters.length + (hasFirstEncounter ? 0 : 1);
  }, 0);

  return (
    <ScrollView contentContainerStyle={styles.container}>

      <View style={styles.profileSection}>
        <View style={styles.profileImage}>
          <Ionicons
            name="person"
            size={60}
            color="#AD927B"
          />
        </View>

        <Text style={styles.name}>
          {user?.displayName || 'Cat Collector'}
        </Text>

        <Text style={styles.email}>
          {user?.email}
        </Text>
      </View>

      <Text style={styles.sectionTitle}>
        My journey
      </Text>

      {loading ? (
        <ActivityIndicator size="large" />
      ) : error ? (
        <Text>Could not load collection statistics.</Text>
      ) : (
        <View style={styles.statsRow}>

          <View style={styles.statCard}>
            <Text style={styles.statNumber}>
              {totalCats}
            </Text>

            <Text style={styles.statLabel}>
              Cats collected
            </Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statNumber}>
              {totalEncounters}
            </Text>

            <Text style={styles.statLabel}>
              Encounters
            </Text>
          </View>

        </View>
      )}

      <Text style={styles.sectionTitle}>
        Collecting cats since
      </Text>

      <Text style={styles.date}>
        {user?.metadata.creationTime
          ? new Date(
              user.metadata.creationTime
            ).toLocaleDateString('fi-FI')
          : 'Unknown'}
      </Text>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#fff',
    padding: 20,
  },
  profileSection: {
    alignItems: 'center',
    marginVertical: 25,
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  name: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  email: {
    fontSize: 14,
    color: '#666',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 25,
    marginBottom: 15,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 15,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 30,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  date: {
    fontSize: 16,
    color: '#666',
  },
});
