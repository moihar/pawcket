import { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, ActivityIndicator, Image, TextInput, Button, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { auth } from '../config/firebase';
import { subscribeToCats } from '../services/Cats';
import { Cat } from '../types/Cat';
import { getEncounterCount } from '../utils/Encounters';
import { signOut } from 'firebase/auth';

import { Colors } from '../theme/Colors';
import { Spacing } from '../theme/Spacing';
import { Radius } from '../theme/Radius';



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

  const totalEncounters = cats.reduce(
    (total, cat) => total + getEncounterCount(cat),
    0
  );

  async function handleLogout() {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Logout error:', error);
      Alert.alert('Error', 'Could not log out.');
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>

      <View style={styles.profileSection}>
        <View style={styles.portraitFrame}>
          <Image
            source={require('../../assets/noelle_ogendicht.png')}
            style={styles.catPortrait}
            resizeMode="cover"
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

      <View style={styles.logoutButton}>
        <Button
          title="Log out"
          onPress={handleLogout}
          color="#B85450"
        />
      </View>


    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: Colors.cream,
    padding: Spacing.xl,
  },

  profileSection: {
    alignItems: 'center',
    marginVertical: Spacing.xxl,
  },

  profileImage: {
    width: 120,
    height: 120,
    borderRadius: Radius.round,
    backgroundColor: Colors.vanilla,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },

  name: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.espresso,
    textAlign: 'center',
    marginBottom: Spacing.xs,
  },

  email: {
    fontSize: 14,
    color: Colors.espresso,
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.espresso,
    marginTop: Spacing.xxl,
    marginBottom: Spacing.lg,
  },

  statsRow: {
    flexDirection: 'row',
    gap: Spacing.lg,
  },

  statCard: {
    flex: 1,
    backgroundColor: Colors.vanilla,
    borderRadius: Radius.lg,
    padding: Spacing.xl,
    alignItems: 'center',
  },

  statNumber: {
    fontSize: 36,
    fontWeight: 'bold',
    color: Colors.espresso,
    marginBottom: Spacing.xs,
  },

  statLabel: {
    fontSize: 14,
    color: Colors.espresso,
    textAlign: 'center',
  },

  date: {
    fontSize: 16,
    color: Colors.espresso,
  },

  logoutButton: {
    marginTop: Spacing.section,
    marginBottom: Spacing.xl,
  },
  portraitFrame: {
    padding: Spacing.xs,
    backgroundColor: Colors.vanilla,
    borderRadius: Radius.round,
  },
  catPortrait: {
      width: 200,
      height: 200,
      borderRadius: Radius.round,
  },
});
