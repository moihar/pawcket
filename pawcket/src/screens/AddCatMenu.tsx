import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AddCatStackParamList } from '../types/Navigation';

type Props = NativeStackScreenProps<
  AddCatStackParamList,
  'AddCatMenu'
>;

export default function AddCatMenu({ navigation }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        Who did you encounter today?
      </Text>

      <TouchableOpacity
        style={styles.option}
        onPress={() => navigation.navigate('NewCat')}
      >
        <Text style={styles.optionTitle}>
          Collect a new cat
        </Text>

        <Text style={styles.description}>
          Add a new cat to your collection.
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.option}
        onPress={() => navigation.navigate('AddEncounter')}
      >
        <Text style={styles.optionTitle}>
          Record an encounter
        </Text>

        <Text style={styles.description}>
          Record another meeting with a familiar cat.
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 25,
  },
  option: {
    backgroundColor: '#f5f5f5',
    padding: 20,
    borderRadius: 12,
    marginBottom: 15,
  },
  optionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
    color: '#666',
  },
});
