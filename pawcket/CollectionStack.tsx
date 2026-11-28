import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { CollectionStackParamList } from './types/Navigation';
import Collection from './Collection';
import CatProfile from './CatProfile';


const Stack = createNativeStackNavigator<CollectionStackParamList>();

export default function CollectionStack() {
  return (
    <Stack.Navigator>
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