import { Cat } from './Cat';

export type CollectionStackParamList = {
  MyCollection: undefined;
  CatProfile: { cat: Cat };
};

export type AddCatStackParamList = {
  AddCatMenu: undefined;
  NewCat: undefined;
  AddEncounter: undefined;
};