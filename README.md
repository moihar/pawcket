# Pawcket

Pawcket is a mobile application that allows users to collect cats they encounter in real life, record their encounters and increase their friendship levels through repeated encounters.

## Features

- User registration, login and logout
- Personal cat collection
- Cat photography using the camera or photo gallery
- Cat profile editing and deletion
- Encounter history
- Friendship XP, levels and progression
- Interactive map displaying encounter locations
- Personal collection statistics

## Technologies used

| Technology | Purpose |
|---|---|
| React Native | Development of the mobile application and user interface |
| Expo | Development environment and access to native device functionality |
| TypeScript | Type-safe application development |
| React Navigation | Bottom tab and stack navigation |
| Firebase Authentication | User registration and authentication |
| Firebase Realtime Database | Storage and retrieval of cat and encounter data |
| Expo ImagePicker | Taking photographs and selecting existing images |
| Expo Location | Retrieving geographical coordinates for cat encounters |
| Expo FileSystem | Saving photographs locally on the device |
| React Native Maps | Displaying encounter locations on an interactive map |
| Expo Vector Icons | Application icons and navigation elements |
| Expo Font | Font support for vector icons |
| Git and GitHub | Version control and source code hosting |

## Running the application

Clone the repository and navigate to the application directory.

Install the project dependencies:

```bash
npm ci
```

Start the Expo development server:

```bash
npx expo start
```

Open the application with Expo Go.

Firebase is already configured. Users can register an account directly within the application and start collecting cats.

## Data storage

Cat and encounter data are stored in Firebase Realtime Database. Photographs are stored locally on the device using Expo FileSystem.

Firebase security rules restrict users to accessing and modifying their own collections.

Photographs are stored locally and are therefore not synchronised across devices.# pawcket