import React, { useRef, useEffect, useState } from 'react';
import { Engine } from '../simulation/Engine';
import { Atom } from '../simulation/Atom';

const SimulationCanvas = ({ activeTool, activeElement }) => {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const engineRef = useRef(null);
  
  // Interaction state
  const isMouseDown = useRef(false);
  const mousePos = useRef({ x: 0, y: 0 });
  const draggedAtom = useRef(null);
  
  const [stats, setStats] = useState({ atoms: 0, bonds: 0, fps: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    const ctx = canvas.getContext('2d');
    
    // Initialize engine
    engineRef.current = new Engine(container.clientWidth, container.clientHeight);
    const engine = engineRef.current;

    const handleResize = () => {
      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight;
      engine.resize(canvas.width, canvas.height);
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    // Initial Spawns for fun
    for(let i=0; i<15; i++) {
      engine.addAtom(new Atom('Hydrogen', canvas.width/2 + (Math.random()-0.5)*200, canvas.height/2 + (Math.random()-0.5)*200));
    }
    for(let i=0; i<5; i++) {
      engine.addAtom(new Atom('Oxygen', canvas.width/2 + (Math.random()-0.5)*200, canvas.height/2 + (Math.random()-0.5)*200));
    }

    let animationFrameId;
    let lastTime = performance.now();
    let frameCount = 0;
    let lastFpsTime = lastTime;

    const render = (time) => {
      // Calculate FPS
      frameCount++;
      if (time - lastFpsTime >= 1000) {
        setStats({
          atoms: engine.atoms.length,
          bonds: engine.bonds.length,
          fps: Math.round((frameCount * 1000) / (time - lastFpsTime))
        });
        frameCount = 0;
        lastFpsTime = time;
      }

      // Step physics multiple times per frame for stability if needed, 
      // but 1 step of 16ms is okay for start.
      engine.step();

      // Tool actions while mouse down
      if (isMouseDown.current) {
        const { x, y } = mousePos.current;
        if (activeTool === 'heat') {
          engine.applyHeat(x, y, 60, 20); // radius 60, intensity 20
        } else if (activeTool === 'cool') {
          engine.applyCool(x, y, 60, 0.05); // radius 60, damp 5%
        } else if (activeTool === 'drag' && draggedAtom.current) {
          // Pull atom to mouse
          const dx = x - draggedAtom.current.x;
          const dy = y - draggedAtom.current.y;
          draggedAtom.current.vx = dx * 5;
          draggedAtom.current.vy = dy * 5;
        }
      }

      // Clear canvas with trail effect (not full clear) for slight motion blur
      ctx.fillStyle = 'rgba(11, 12, 16, 0.4)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // We want glowing effects
      ctx.globalCompositeOperation = 'lighter';

      // Draw Bonds
      for (let bond of engine.bonds) {
        const ax = bond.atomA.x;
        const ay = bond.atomA.y;
        const bx = bond.atomB.x;
        const by = bond.atomB.y;
        
        const dx = bx - ax;
        const dy = by - ay;
        const dist = Math.sqrt(dx*dx + dy*dy);
        
        // Color based on stretch
        const stretchRatio = dist / bond.restLength;
        let r=100, g=252, b=241; // cyan-ish
        if (stretchRatio > 1.2) {
          r=255; g=100; b=100; // red-ish when stretched
        }
        
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        
        // Dynamic thickness
        ctx.lineWidth = Math.max(1, 4 - (stretchRatio - 1) * 5);
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.5)`;
        
        // Glow
        ctx.shadowBlur = 10;
        ctx.shadowColor = `rgba(${r}, ${g}, ${b}, 0.8)`;
        ctx.stroke();
      }

      // Draw Tool UI (Heat/Cool area)
      if (isMouseDown.current && (activeTool === 'heat' || activeTool === 'cool')) {
        ctx.beginPath();
        ctx.arc(mousePos.current.x, mousePos.current.y, 60, 0, Math.PI * 2);
        ctx.fillStyle = activeTool === 'heat' ? 'rgba(255, 50, 50, 0.1)' : 'rgba(50, 150, 255, 0.1)';
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = activeTool === 'heat' ? 'rgba(255, 50, 50, 0.5)' : 'rgba(50, 150, 255, 0.5)';
        ctx.stroke();
        ctx.shadowBlur = 0; // reset
      }

      // Draw Atoms
      for (let atom of engine.atoms) {
        ctx.beginPath();
        ctx.arc(atom.x, atom.y, atom.element.radius, 0, Math.PI * 2);
        
        ctx.fillStyle = atom.element.color;
        
        // Core highlight
        ctx.shadowBlur = 15;
        ctx.shadowColor = atom.element.color;
        
        ctx.fill();
        
        // Optional: draw small circle for valence capacity indicator?
        // Keep it clean for now.
      }
      
      // Reset composite operation
      ctx.globalCompositeOperation = 'source-over';
      ctx.shadowBlur = 0;

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [activeTool]); // Need to add activeTool to deps so the render loop uses the latest tool if we rely on it inside render. Wait, actually activeTool change needs to be reflected inside render.

  // Event Handlers
  const handlePointerDown = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    isMouseDown.current = true;
    mousePos.current = { x, y };

    if (activeTool === 'spawn') {
      engineRef.current.addAtom(new Atom(activeElement, x, y));
    } else if (activeTool === 'drag') {
      // Find closest atom
      let closest = null;
      let minDistSq = 400; // max click radius (20px)
      for (let atom of engineRef.current.atoms) {
        const dx = atom.x - x;
        const dy = atom.y - y;
        const distSq = dx * dx + dy * dy;
        if (distSq < minDistSq) {
          minDistSq = distSq;
          closest = atom;
        }
      }
      draggedAtom.current = closest;
    }
  };

  const handlePointerMove = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    mousePos.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  };

  const handlePointerUp = () => {
    isMouseDown.current = false;
    draggedAtom.current = null;
  };

  return (
    <div className="canvas-container" ref={containerRef}>
      <canvas 
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
      />
      <div className="stats-overlay">
        <p>FPS: {stats.fps}</p>
        <p>Atoms: {stats.atoms}</p>
        <p>Bonds: {stats.bonds}</p>
      </div>
    </div>
  );
};

export default SimulationCanvas;
