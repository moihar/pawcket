import { StatusBar } from 'expo-status-bar';
import { useEffect, useState, useLayoutEffect } from 'react';
import { StyleSheet, FlatList, Text, View, Image, ActivityIndicator, Alert, TouchableOpacity } from 'react-native';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../config/firebase';
import { subscribeToCats } from '../services/Cats';
import { Cat } from '../types/Cat';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CollectionStackParamList } from '../types/Navigation';
import { getFriendship } from '../utils/Friendship';
import { Ionicons, FontAwesome6 } from '@expo/vector-icons';
import { Colors } from '../theme/Colors';
import { Spacing } from '../theme/Spacing';
import { Radius } from '../theme/Radius';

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


  useLayoutEffect(() => {
    navigation.setOptions({
      title: 'My collection',
      headerRight: () => (
        <Text style={styles.counter}>
          {loading || !userId
            ? ''
            : `${cats.length} ${cats.length === 1 ? 'cat' : 'cats'} collected`}
        </Text>
      ),
    });
  }, [navigation, cats.length, loading, userId]);


  function renderCat({ item }: { item: Cat }) {
    const friendship = getFriendship(item);

    return (
      <TouchableOpacity
        style={styles.catCard}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel={`${item.name}, friendship level ${friendship.level}`}
        onPress={() =>
          navigation.navigate('CatProfile', { cat: item })
        }
      >
        {item.photoUri ? (
          <Image
            source={{ uri: item.photoUri }}
            style={styles.catImage}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.placeholder}>
            <FontAwesome6
              name="cat"
              size={40}
              color={Colors.cocoaBeige}
            />
          </View>
        )}

        <View style={styles.catInfo}>
          <Text
            style={styles.catName}
            numberOfLines={1}
          >
            {item.name}
          </Text>

          <View style={styles.friendshipRow}>
            <Ionicons
              name="heart"
              size={16}
              color={Colors.dustyNose}
            />

            <Text style={styles.friendshipLevel}>
              {friendship.level}
            </Text>
          </View>
        </View>

        <Text
          style={styles.catDescription}
          numberOfLines={2}
        >
          {item.description || 'No description yet.'}
        </Text>
      </TouchableOpacity>
    );
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator
          size="large"
          color={Colors.cocoaBeige}
        />

        <Text style={styles.statusText}>
          Loading cats...
        </Text>
      </View>
    );
  }

  if (!userId) {
    return (
      <View style={styles.centered}>
        <Text style={styles.statusText}>
          Please log in to see your collection.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={cats}
        keyExtractor={(item) => item.id}
        renderItem={renderCat}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIcon}>
              <FontAwesome6
                name="cat"
                size={48}
                color={Colors.cocoaBeige}
              />
            </View>

            <Text style={styles.emptyTitle}>
              Your collection is empty
            </Text>

            <Text style={styles.emptyText}>
              Collect your first cat using the Add Cat tab.
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.cream,
  },

  counter: {
    fontSize: 13,
    color: Colors.espresso,
  },

  list: {
    flexGrow: 1,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },

  row: {
    justifyContent: 'space-between',
  },

  catCard: {
    width: '48%',
    marginBottom: Spacing.xxl,
  },

  catImage: {
    width: '100%',
    aspectRatio: 4 / 5,
    borderRadius: Radius.lg,
    marginBottom: Spacing.sm,
  },

  placeholder: {
    width: '100%',
    aspectRatio: 4 / 5,
    borderRadius: Radius.lg,
    backgroundColor: Colors.vanilla,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },

  catInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
  },

  catName: {
    flex: 1,
    fontSize: 17,
    fontWeight: '600',
    color: Colors.espresso,
  },

  friendshipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },

  friendshipLevel: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.espresso,
  },

  catDescription: {
    fontSize: 13,
    lineHeight: 18,
    color: Colors.espresso,
  },

  centered: {
    flex: 1,
    backgroundColor: Colors.cream,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },

  statusText: {
    fontSize: 14,
    color: Colors.espresso,
    textAlign: 'center',
    marginTop: Spacing.md,
  },

  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.section,
  },

  emptyIcon: {
    width: 100,
    height: 100,
    borderRadius: Radius.round,
    backgroundColor: Colors.vanilla,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.xxl,
  },

  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.espresso,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },

  emptyText: {
    fontSize: 14,
    lineHeight: 21,
    color: Colors.espresso,
    textAlign: 'center',
  },
});