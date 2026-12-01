import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Cat } from '../types/Cat';
import { getFriendship } from '../utils/Friendship';

import { Colors } from '../theme/Colors';
import { Spacing } from '../theme/Spacing';
import { Radius } from '../theme/Radius';

type Props = {
  cat: Cat;
};

export default function FriendshipProgress({ cat }: Props) {
  const friendship = getFriendship(cat);
  const progress = Math.round(friendship.progress * 100);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Ionicons
          name="heart"
          size={22}
          color={Colors.dustyNose}
        />

        <Text style={styles.friendshipTitle}>
          {friendship.title}
        </Text>

        <Text style={styles.level}>
          Level {friendship.level}
        </Text>
      </View>

      <View
        style={styles.progressTrack}
        accessibilityRole="progressbar"
        accessibilityValue={{
          min: 0,
          max: 100,
          now: progress,
        }}
      >
        <View
          style={[
            styles.progressFill,
            progressWidths[progress],
          ]}
        />
      </View>

      <View style={styles.footer}>
        <Text style={styles.xp}>
          {friendship.nextLevel
            ? `${friendship.xp} / ${friendship.nextLevel.xp} XP`
            : `${friendship.xp} XP`}
        </Text>

        <Text style={styles.nextLevel}>
          {friendship.nextLevel
            ? `Next: ${friendship.nextLevel.title}`
            : 'Maximum level reached'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.vanilla,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.xxl,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },

  friendshipTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: Colors.espresso,
  },

  level: {
    fontSize: 13,
    color: Colors.espresso,
  },

  progressTrack: {
    height: 8,
    backgroundColor: Colors.cream,
    borderRadius: Radius.round,
    overflow: 'hidden',
  },

  progressFill: {
    height: '100%',
    backgroundColor: Colors.dustyNose,
    borderRadius: Radius.round,
  },

  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },

  xp: {
    fontSize: 12,
    color: Colors.espresso,
  },

  nextLevel: {
    flex: 1,
    fontSize: 12,
    color: Colors.espresso,
    textAlign: 'right',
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