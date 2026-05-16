import { ELEMENTS } from './Elements';

let atomIdCounter = 0;

export class Atom {
  constructor(elementName, x, y) {
    this.id = ++atomIdCounter;
    this.elementName = elementName;
    this.element = ELEMENTS[elementName];
    
    // Physics state
    this.x = x;
    this.y = y;
    this.vx = (Math.random() - 0.5) * 0.5; // Small initial velocity
    this.vy = (Math.random() - 0.5) * 0.5;
    this.fx = 0;
    this.fy = 0;
    
    // Chemistry state
    this.bonds = []; // Array of Bond objects
  }
  
  get maxBonds() {
    return this.element.maxBonds;
  }
  
  get currentBondCount() {
    return this.bonds.length;
  }
  
  canBond() {
    return this.currentBondCount < this.maxBonds;
  }

  addBond(bond) {
    if (!this.bonds.includes(bond)) {
      this.bonds.push(bond);
    }
  }

  removeBond(bond) {
    const idx = this.bonds.indexOf(bond);
    if (idx !== -1) {
      this.bonds.splice(idx, 1);
    }
  }
  
  applyForce(fx, fy) {
    this.fx += fx;
    this.fy += fy;
  }
  
  update(dt, damping) {
    // Semi-implicit Euler integration
    const ax = this.fx / this.element.mass;
    const ay = this.fy / this.element.mass;
    
    this.vx += ax * dt;
    this.vy += ay * dt;
    
    // Apply damping (friction with medium)
    this.vx *= damping;
    this.vy *= damping;
    
    // Velocity cap for stability
    const speedSq = this.vx * this.vx + this.vy * this.vy;
    const maxSpeedSq = 400; // max 20px per step
    if (speedSq > maxSpeedSq) {
      const speed = Math.sqrt(speedSq);
      this.vx = (this.vx / speed) * 20;
      this.vy = (this.vy / speed) * 20;
    }
    
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    
    // Reset forces for next frame
    this.fx = 0;
    this.fy = 0;
  }
}
