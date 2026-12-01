import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AddCatStackParamList } from '../types/Navigation';

import AddCatMenu from '../screens/AddCatMenu';
import AddCat from '../screens/AddCat';
import AddEncounter from '../screens/AddEncounter';

const Stack = createNativeStackNavigator<AddCatStackParamList>();

export default function AddCatStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="AddCatMenu"
        component={AddCatMenu}
        options={{
          title: 'Add Cat',
        }}
      />

      <Stack.Screen
        name="NewCat"
        component={AddCat}
        options={{
          title: 'Collect a new cat',
        }}
      />

      <Stack.Screen
        name="AddEncounter"
        component={AddEncounter}
        options={{
          title: 'Record an encounter',
        }}
      />
    </Stack.Navigator>
  );
}
