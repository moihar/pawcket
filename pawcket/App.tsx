import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Feed from './Feed'
import Map from './Map'
import AddCat from './AddCat'
import Collection from './Collection'
import MyProfile from './MyProfile'
import FirebaseTest from './FirebaseTest'

  
const Tab = createBottomTabNavigator();
  
export default function App() {
  return (
    <NavigationContainer>
      <Tab.Navigator>
        <Tab.Screen name="Feed" component={Feed} />
        <Tab.Screen name="Map" component={Map} />
        <Tab.Screen name="Add Cat" component={AddCat} />
        <Tab.Screen name="Collection" component={Collection} />
        <Tab.Screen name="Profile" component={MyProfile} />
        <Tab.Screen name="Firebase Test" component={FirebaseTest} />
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
