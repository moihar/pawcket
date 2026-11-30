
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Cat } from '../types/Cat';
import { getFriendship } from '../utils/Friendship';

type Props = {
  cat: Cat;
};

export default function FriendshipProgress({ cat }: Props) {
  const friendship = getFriendship(cat);

  return (
    <View style={styles.container}>

      <View style={styles.header}>
        <View style={styles.badge}>
          <Ionicons
            name="heart"
            size={55}
            color="#C68F8D"
          />

          <Text style={styles.level}>
            {friendship.level}
          </Text>
        </View>

        <View style={styles.info}>
          <Text style={styles.label}>
            Friendship level {friendship.level}
          </Text>

          <Text style={styles.title}>
            {friendship.title}
          </Text>

          <Text style={styles.xp}>
            {friendship.xp} friendship XP
          </Text>
        </View>
      </View>

      <View style={styles.progressBar}>
        <View
            style={[
            styles.progressFill,
            progressWidths[Math.round(friendship.progress * 100)],
            ]}
        />
      </View>

      <Text style={styles.nextLevel}>
        {friendship.nextLevel
          ? `${friendship.nextLevel.xp - friendship.xp} XP until ${friendship.nextLevel.title}`
          : 'Maximum friendship level reached'}
      </Text>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    padding: 15,
    marginVertical: 15,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  badge: {
    width: 65,
    height: 65,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  level: {
    position: 'absolute',
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  info: {
    flex: 1,
  },
  label: {
    fontSize: 14,
    color: '#666',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginVertical: 3,
  },
  xp: {
    fontSize: 14,
    color: '#666',
  },
  progressBar: {
    height: 12,
    backgroundColor: '#e0e0e0',
    borderRadius: 6,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#C68F8D',
    borderRadius: 6,
  },
  nextLevel: {
    fontSize: 13,
    color: '#666',
    marginTop: 8,
  },
});

const progressWidths = StyleSheet.create(
  Object.fromEntries(
    Array.from({ length: 101 }, (_, index) => [
      index,
      {
        width: `${index}%` as `${number}%`,
      },
    ])
  )
);
