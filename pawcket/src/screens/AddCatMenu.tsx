import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { FontAwesome6, Ionicons } from '@expo/vector-icons';

import { AddCatStackParamList } from '../types/Navigation';

import { Colors } from '../theme/Colors';
import { Spacing } from '../theme/Spacing';
import { Radius } from '../theme/Radius';

type Props = NativeStackScreenProps<
  AddCatStackParamList,
  'AddCatMenu'
>;

export default function AddCatMenu({ navigation }: Props) {
  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.introduction}>
        <Text style={styles.title}>
          A new encounter
        </Text>

        <Text style={styles.subtitle}>
          Have you met someone new or visited a familiar face?
        </Text>
      </View>

      <TouchableOpacity
        style={[styles.card, styles.primaryCard]}
        activeOpacity={0.8}
        accessibilityRole="button"
        onPress={() => navigation.navigate('NewCat')}
      >
        <View style={styles.cardHeader}>
          <View style={styles.primaryIcon}>
            <FontAwesome6
              name="cat"
              size={26}
              color={Colors.espresso}
            />
          </View>

          <Ionicons
            name="arrow-forward"
            size={24}
            color={Colors.espresso}
          />
        </View>

        <Text style={styles.cardTitle}>
          Collect a new cat
        </Text>

        <Text style={styles.cardDescription}>
          Add a new little discovery to your collection.
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.card, styles.secondaryCard]}
        activeOpacity={0.8}
        accessibilityRole="button"
        onPress={() => navigation.navigate('AddEncounter')}
      >
        <View style={styles.cardHeader}>
          <View style={styles.secondaryIcon}>
            <Ionicons
              name="heart"
              size={28}
              color={Colors.dustyNose}
            />
          </View>

          <Ionicons
            name="arrow-forward"
            size={24}
            color={Colors.espresso}
          />
        </View>

        <Text style={styles.cardTitle}>
          Record an encounter
        </Text>

        <Text style={styles.cardDescription}>
          Make another memory with a cat you already know.
        </Text>
      </TouchableOpacity>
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
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xxl,
    paddingBottom: Spacing.section,
  },

  introduction: {
    marginBottom: Spacing.xxxl,
  },

  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.espresso,
    marginBottom: Spacing.sm,
  },

  subtitle: {
    fontSize: 15,
    lineHeight: 23,
    color: Colors.espresso,
  },

  card: {
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    marginBottom: Spacing.lg,
  },

  primaryCard: {
    backgroundColor: Colors.vanilla,
  },

  secondaryCard: {
    backgroundColor: Colors.cream,
    borderWidth: 1,
    borderColor: Colors.cocoaBeige,
  },

  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },

  primaryIcon: {
    width: 56,
    height: 56,
    borderRadius: Radius.round,
    backgroundColor: Colors.cream,
    justifyContent: 'center',
    alignItems: 'center',
  },

  secondaryIcon: {
    width: 56,
    height: 56,
    borderRadius: Radius.round,
    backgroundColor: Colors.vanilla,
    justifyContent: 'center',
    alignItems: 'center',
  },

  cardTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.espresso,
    marginBottom: Spacing.sm,
  },

  cardDescription: {
    fontSize: 14,
    lineHeight: 21,
    color: Colors.espresso,
  },
});