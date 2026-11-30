import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { StyleSheet, FlatList, Text, View, Image, Flatlist, ActivityIndicator, Alert, TouchableOpacity } from 'react-native';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../config/firebase';
import { subscribeToCats } from '../services/Cats';
import { Cat } from '../types/Cat';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CollectionStackParamList } from '../types/Navigation';
import { getFriendship } from '../utils/Friendship';


type Props = NativeStackScreenProps<
  CollectionStackParamList,
  'MyCollection'
>;

export default function Collection({ navigation }: Props) {
  const [cats, setCats] = useState<Cat[]>([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      setUserId(user ? user.uid : null);
    });

    return () => unsubscribeAuth();
  }, []);

  useEffect(() => {
    if (!userId) {
      setCats([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    const unsubscribe = subscribeToCats(
      userId,
      (savedCats) => {
        setCats(savedCats);
        setLoading(false);
      },
      (error) => {
        console.error('Error loading cats:', error);
        Alert.alert('Error', 'Could not load your cats.');
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [userId]);

  function renderCat({ item }: { item: Cat }) {
    const friendship = getFriendship(item);
    return (
      <TouchableOpacity
        style={styles.catCard}
        onPress={() => navigation.navigate('CatProfile', { cat: item })}
      >
        {item.photoUri ? (
          <Image
            source={{ uri: item.photoUri }}
            style={styles.catImage}
          />
        ) : (
          <View style={styles.placeholder}>
            <Text>No photo</Text>
          </View>
        )}

        <Text style={styles.catName}>{item.name}</Text>

        <Text style={styles.friendshipLevel}>
          Level {friendship.level} · {friendship.title}
        </Text>

        <Text style={styles.catDescription}>
          {item.description}
        </Text>
      </TouchableOpacity>
    );
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
        <Text>Loading cats...</Text>
      </View>
    );
  }

  if (!userId) {
    return (
      <View style={styles.centered}>
        <Text>Please log in to see your collection.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Cat Collection</Text>

      <Text style={styles.counter}>
        Cats collected: {cats.length}
      </Text>

      <FlatList
        data={cats}
        keyExtractor={(item) => item.id}
        renderItem={renderCat}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            No cats collected yet!
          </Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 15,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  counter: {
    fontSize: 16,
    marginBottom: 20,
  },
  list: {
    paddingBottom: 20,
  },
  row: {
    justifyContent: 'space-between',
  },
  catCard: {
    width: '48%',
    marginBottom: 20,
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
    padding: 10,
  },
  catImage: {
    width: '100%',
    height: 150,
    borderRadius: 8,
    marginBottom: 10,
  },
  placeholder: {
    width: '100%',
    height: 150,
    backgroundColor: '#ddd',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  catName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  catDescription: {
    fontSize: 14,
    color: '#666',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 30,
    fontSize: 16,
    color: '#666',
  },
  friendshipLevel: {
    fontSize: 12,
    color: '#AD927B',
    fontWeight: 'bold',
    marginBottom: 5,
  },
});