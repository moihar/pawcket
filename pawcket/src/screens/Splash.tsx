import { Image, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';

export default function Splash() {
  return (
    <View style={styles.container}>
      <StatusBar hidden />
      <Image
        source={require('../../assets/splash2.png')}
        style={styles.image}
        resizeMode="cover"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  image: {
    width: '100%',
    height: '100%',
  },
});