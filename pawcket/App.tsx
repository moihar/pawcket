import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { FontAwesome6, Ionicons } from '@expo/vector-icons';
import Feed from './Feed'
import Map from './Map'
import AddCatStack from './AddCatStack'
import CollectionStack from './CollectionStack';
import MyProfile from './MyProfile'
import FirebaseTest from './FirebaseTest'
import { useState, useEffect } from 'react';
import Splash from './Splash';

  
const Tab = createBottomTabNavigator();
  
export default function App() {
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  if (showSplash) {
    return <Splash />;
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

        <Tab.Screen
          name="Firebase Test"
          component={FirebaseTest}
          options={{
            tabBarIcon: ({ color, size }) => (
              <FontAwesome6 name="burger" size={size} color={color} />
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
});
