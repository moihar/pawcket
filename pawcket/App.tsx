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
    <NavigationContainer>
      <Tab.Navigator>

        <Tab.Screen
          name="Collection"
          component={CollectionStack}
          options={{
            headerShown: false,
            tabBarIcon: ({ color, size }) => (
              <FontAwesome6 name="cat" size={size} color={color} />
            ),
          }}
        />

        <Tab.Screen
          name="Map"
          component={Map}
          options={{
            tabBarIcon: ({ color, size }) => (
              <FontAwesome6 name="map-location-dot" size={size} color={color} />
            ),
          }}
        />

        <Tab.Screen
          name="Add Cat"
          component={AddCatStack}
          options={{
            headerShown: false,
            tabBarIcon: ({ color, size }) => (
              <FontAwesome6 name="camera" size={size} color={color} />
            ),
          }}
        />

        <Tab.Screen
          name="Profile"
          component={MyProfile}
          options={{
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="person" size={size} color={color} />
            ),
          }}
        />

      </Tab.Navigator>
    </NavigationContainer>
  );
}



const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
});
