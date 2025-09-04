export type RootStackParamList = {
    Home: undefined;
    Game: undefined;
    GameOver: {
      score: number;
      isNewRecord?: boolean;
    };
  };
  
  declare global {
    namespace ReactNavigation {
      interface RootParamList extends RootStackParamList {}
    }
  }