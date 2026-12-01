import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { CollectionStackParamList } from '../types/Navigation';
import Collection from '../screens/Collection';
import CatProfile from '../screens/CatProfile';
import { Colors } from '../theme/Colors';
import { NavigationStyles } from '../theme/NavigationStyles';


const Stack = createNativeStackNavigator<CollectionStackParamList>();

export default function CollectionStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: NavigationStyles.header,
        headerTitleStyle: NavigationStyles.headerTitle,
        headerTintColor: Colors.espresso,
        headerShadowVisible: false,
        contentStyle: NavigationStyles.content,
      }}
    >
      <Stack.Screen
        name="MyCollection"
        component={Collection}
        options={{ title: 'Collection' }}
      />

      <Stack.Screen
        name="CatProfile"
        component={CatProfile}
        options={{ title: 'Cat Profile' }}
      />
    </Stack.Navigator>
  );
}