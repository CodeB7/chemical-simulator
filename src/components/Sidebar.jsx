import React from 'react';
import { ELEMENTS } from '../simulation/Elements';

const Sidebar = ({ activeTool, setActiveTool, activeElement, setActiveElement }) => {
  return (
    <div className="sidebar">
      <div>
        <h1>CHEM.SIM</h1>
        <p className="subtitle">Molecular Dynamics Sandbox</p>
      </div>

      <div className="section-title">Tools</div>
      <div className="tool-grid">
        <button 
          className={`btn ${activeTool === 'drag' ? 'active' : ''}`}
          onClick={() => setActiveTool('drag')}
        >
          🖐 Drag
        </button>
        <button 
          className={`btn ${activeTool === 'spawn' ? 'active' : ''}`}
          onClick={() => setActiveTool('spawn')}
        >
          ➕ Spawn
        </button>
        <button 
          className={`btn ${activeTool === 'heat' ? 'active' : ''}`}
          onClick={() => setActiveTool('heat')}
        >
          🔥 Heat
        </button>
        <button 
          className={`btn ${activeTool === 'cool' ? 'active' : ''}`}
          onClick={() => setActiveTool('cool')}
        >
          ❄️ Cool
        </button>
      </div>

      <div className="section-title" style={{ marginTop: '32px' }}>Elements</div>
      <div className="element-list">
        {Object.entries(ELEMENTS).map(([name, data]) => (
          <div 
            key={name}
            className={`element-btn ${activeElement === name && activeTool === 'spawn' ? 'active' : ''}`}
            onClick={() => {
              setActiveElement(name);
              setActiveTool('spawn');
            }}
          >
            <div className="element-info">
              <div 
                className="element-symbol" 
                style={{ backgroundColor: data.color, color: '#fff', textShadow: '0 0 5px rgba(255,255,255,0.5)' }}
              >
                {data.symbol}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span className="element-name">{name}</span>
                <span className="element-valence">Valence: {data.valence}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Sidebar;
