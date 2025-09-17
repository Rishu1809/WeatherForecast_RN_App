import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import RootNavigator from './src/navigation/RootNavigator';
import { WeatherNewsProvider } from './src/context/AppContext';

const App = () => {
  return (
     <NavigationContainer>
       <WeatherNewsProvider>
      <RootNavigator />
      </WeatherNewsProvider>
    </NavigationContainer>
  );
};

export default App;
