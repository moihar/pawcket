import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { FontAwesome6, Ionicons } from '@expo/vector-icons';
import Map from './src/screens/Map'
import AddCatStack from './src/navigation/AddCatStack'
import CollectionStack from './src/navigation/CollectionStack';
import MyProfile from './src/screens/MyProfile'
import { useState, useEffect } from 'react';
import Splash from './src/screens/Splash';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from './src/config/firebase';
import Login from './src/screens/Login';
import { NavigationTheme } from './src/theme/NavigationTheme';
import { Colors } from './src/theme/Colors';
import { Spacing } from './src/theme/Spacing';
import { Radius } from './src/theme/Radius';
import { NavigationStyles } from './src/theme/NavigationStyles';

  
const Tab = createBottomTabNavigator();
  

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setInitializing(false);
    });

    return () => unsubscribe();
  }, []);

  if (showSplash || initializing) {
    return <Splash />;
  }

  if (!user) {
    return <Login />;
  }

  return (
    <NavigationContainer theme={NavigationTheme}>
      <Tab.Navigator
        screenOptions={{
          tabBarActiveTintColor: Colors.espresso,
          tabBarInactiveTintColor: Colors.warmGray,
          tabBarStyle: styles.tabBar,
          tabBarLabelStyle: styles.tabBarLabel,

          headerStyle: NavigationStyles.header,
          headerTitleStyle: NavigationStyles.headerTitle,
          headerTintColor: Colors.espresso,
          headerShadowVisible: false,
        }}
      >

        <Tab.Screen
          name="Collection"
          component={CollectionStack}
          options={{
            headerShown: false,
            tabBarIcon: ({ color, size, focused }) => (
              <View
                style={[
                  styles.tabIcon,
                  focused && styles.activeTabIcon,
                ]}
              >
                <FontAwesome6
                  name="cat"
                  size={size}
                  color={color}
                />
              </View>
            ),
          }}
        />

        <Tab.Screen
          name="Map"
          component={Map}
          options={{
            tabBarIcon: ({ color, size, focused }) => (
              <View
                style={[
                  styles.tabIcon,
                  focused && styles.activeTabIcon,
                ]}
              >
                <FontAwesome6
                  name="map-location-dot"
                  size={size}
                  color={color}
                />
              </View>
            ),
          }}
        />

        <Tab.Screen
          name="Add Cat"
          component={AddCatStack}
          options={{
            headerShown: false,
            tabBarIcon: ({ color, size, focused }) => (
              <View
                style={[
                  styles.tabIcon,
                  focused && styles.activeTabIcon,
                ]}
              >
                <FontAwesome6
                  name="camera"
                  size={size}
                  color={color}
                />
              </View>
            ),
          }}
        />

        <Tab.Screen
          name="Profile"
          component={MyProfile}
          options={{
            title: 'My profile',
            tabBarLabel: 'Profile',
            tabBarIcon: ({ color, size, focused }) => (
              <View
                style={[
                  styles.tabIcon,
                  focused && styles.activeTabIcon,
                ]}
              >
                <Ionicons
                  name="person"
                  size={size}
                  color={color}
                />
              </View>
            ),
          }}
        />

      </Tab.Navigator>
    </NavigationContainer>
  );
}



const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: Colors.cream,
    borderTopColor: Colors.vanilla,
    borderTopWidth: 1,
    paddingTop: Spacing.sm,
  },

  tabBarLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: Colors.espresso,
  },

  header: {
    backgroundColor: Colors.cream,
  },

  headerTitle: {
    color: Colors.espresso,
    fontSize: 20,
    fontWeight: '600',
  },

  tabIcon: {
    width: 56,
    height: 32,
    borderRadius: Radius.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },

  activeTabIcon: {
    backgroundColor: Colors.vanilla,
  },
});
