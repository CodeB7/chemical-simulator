let bondIdCounter = 0;

export class Bond {
  constructor(atomA, atomB) {
    this.id = ++bondIdCounter;
    this.atomA = atomA;
    this.atomB = atomB;
    
    // The rest length is the sum of the atomic radii (simplified)
    this.restLength = atomA.element.radius + atomB.element.radius;
    
    // Spring constant - makes it a harmonic oscillator
    // Higher electronegativity difference could mean stronger/stiffer bond
    const enDiff = Math.abs(atomA.element.electronegativity - atomB.element.electronegativity);
    
    // Base stiffness, increased slightly for higher ionic character
    this.k = 200 + enDiff * 50; 
    
    // Maximum stretch before bond breaks (e.g. 1.8x rest length)
    this.maxLength = this.restLength * 1.8;
  }
  
  getOther(atom) {
    return this.atomA === atom ? this.atomB : this.atomA;
  }
}
