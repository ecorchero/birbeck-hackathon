import { AppProvider, useApp } from './context/AppContext';
import HomeScreen from './screens/HomeScreen';
import GameScreen from './screens/GameScreen';
import ResultsScreen from './screens/ResultsScreen';
import DisclaimerScreen from './screens/DisclaimerScreen';
import './App.css';

function AppContent() {
  const { 
    navigationState, 
    setNavigationState, 
    currentSession,
    clearHistory
  } = useApp();

  const handleRestart = () => {
    clearHistory();
    setNavigationState('home');
  };

  const handleHome = () => {
    setNavigationState('home');
  };

  return (
    <div className="app">
      {/* Disclaimer overlay - always accessible */}
      <DisclaimerScreen 
        isVisible={navigationState === 'disclaimer'}
        onClose={() => setNavigationState('home')}
      />

      {/* Main screens - conditional rendering */}
      {navigationState === 'home' && <HomeScreen />}
      {navigationState === 'game' && <GameScreen />}
      {navigationState === 'results' && (
        <ResultsScreen 
          sessionData={currentSession}
          onRestart={handleRestart}
          onHome={handleHome}
        />
      )}
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
