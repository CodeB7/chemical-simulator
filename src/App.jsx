import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import SimulationCanvas from './components/SimulationCanvas';

function App() {
  const [activeTool, setActiveTool] = useState('drag'); // 'drag', 'spawn', 'heat', 'cool'
  const [activeElement, setActiveElement] = useState('Hydrogen');

  return (
    <div className="app-container">
      <Sidebar 
        activeTool={activeTool} 
        setActiveTool={setActiveTool}
        activeElement={activeElement}
        setActiveElement={setActiveElement}
      />
      <SimulationCanvas 
        activeTool={activeTool}
        activeElement={activeElement}
      />
    </div>
  );
}

export default App;
