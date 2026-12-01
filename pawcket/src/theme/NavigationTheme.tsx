import { DefaultTheme } from '@react-navigation/native';
import { Colors } from './Colors';

export const NavigationTheme = {
  ...DefaultTheme,

  colors: {
    ...DefaultTheme.colors,
    primary: Colors.espresso,
    background: Colors.cream,
    card: Colors.cream,
    text: Colors.espresso,
    border: Colors.vanilla,
    notification: Colors.dustyNose,
  },
};