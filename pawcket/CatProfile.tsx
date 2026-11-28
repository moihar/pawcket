
import { View, Text, Image, ScrollView, StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CollectionStackParamList } from './types/Navigation';

type Props = NativeStackScreenProps<
  CollectionStackParamList,
  'CatProfile'
>;

export default function CatProfile({ route }: Props) {
  const { cat } = route.params;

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

      <Text style={styles.sectionTitle}>About</Text>

      <Text style={styles.description}>
        {cat.description || 'No description yet.'}
      </Text>

      <Text style={styles.sectionTitle}>First collected</Text>

      <Text style={styles.date}>
        {new Date(cat.createdAt).toLocaleDateString('fi-FI')}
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
});
