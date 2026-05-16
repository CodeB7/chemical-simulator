import { SpatialHash } from './SpatialHash';
import { Bond } from './Bond';
import { ELEMENTS } from './Elements';

export class Engine {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.atoms = [];
    this.bonds = [];
    
    // Cell size needs to be larger than max interaction distance (max sigma ~35 * 2.5)
    this.spatialHash = new SpatialHash(100); 
    
    // Config
    this.dt = 0.016; // 60fps fixed timestep
    this.damping = 0.98; // General medium friction
    this.bondFormationDistMultiplier = 1.1; // Distance ratio to form bond
  }
  
  resize(width, height) {
    this.width = width;
    this.height = height;
  }

  addAtom(atom) {
    this.atoms.push(atom);
  }

  clear() {
    this.atoms = [];
    this.bonds = [];
  }
  
  removeAtom(atom) {
    // Break all bonds
    const bondsToRemove = [...atom.bonds];
    for (let b of bondsToRemove) {
      this.breakBond(b);
    }
    const idx = this.atoms.indexOf(atom);
    if (idx !== -1) {
      this.atoms.splice(idx, 1);
    }
  }

  addBond(atomA, atomB) {
    if (!atomA.canBond() || !atomB.canBond()) return;
    
    // Check if they are already bonded
    for (let b of atomA.bonds) {
      if (b.getOther(atomA) === atomB) return;
    }
    
    const bond = new Bond(atomA, atomB);
    this.bonds.push(bond);
    atomA.addBond(bond);
    atomB.addBond(bond);
  }

  breakBond(bond) {
    bond.atomA.removeBond(bond);
    bond.atomB.removeBond(bond);
    const idx = this.bonds.indexOf(bond);
    if (idx !== -1) {
      this.bonds.splice(idx, 1);
    }
  }

  applyHeat(x, y, radius, intensity) {
    for (let atom of this.atoms) {
      const dx = atom.x - x;
      const dy = atom.y - y;
      const distSq = dx * dx + dy * dy;
      if (distSq < radius * radius) {
        // Add random velocity (heat)
        atom.vx += (Math.random() - 0.5) * intensity;
        atom.vy += (Math.random() - 0.5) * intensity;
      }
    }
  }

  applyCool(x, y, radius, amount) {
    for (let atom of this.atoms) {
      const dx = atom.x - x;
      const dy = atom.y - y;
      const distSq = dx * dx + dy * dy;
      if (distSq < radius * radius) {
        // Reduce velocity (cool)
        atom.vx *= (1 - amount);
        atom.vy *= (1 - amount);
      }
    }
  }

  step() {
    this.spatialHash.clear();
    for (let atom of this.atoms) {
      this.spatialHash.insert(atom);
    }

    // 1. Calculate Forces (Lennard-Jones & Bonding)
    for (let atom of this.atoms) {
      // Find neighbors
      // Max interaction distance is ~2.5 sigma. Max sigma is 35. So max dist ~90.
      const interactionRadius = 90; 
      const neighbors = this.spatialHash.getNearby(atom, interactionRadius);

      for (let other of neighbors) {
        // Prevent double counting by only processing if other.id > atom.id
        if (other.id <= atom.id) continue;
        
        const dx = other.x - atom.x;
        const dy = other.y - atom.y;
        const distSq = dx * dx + dy * dy;
        const dist = Math.sqrt(distSq);
        
        if (dist < 0.1) continue; // Avoid singularity

        // Check if bonded
        let isBonded = false;
        for (let b of atom.bonds) {
          if (b.getOther(atom) === other) {
            isBonded = true;
            break;
          }
        }

        if (isBonded) {
          // Handled in bond loop
          continue; 
        }

        // Lennard-Jones Potential (Lorentz-Berthelot mixing rules)
        // epsilon_ij = sqrt(eps_i * eps_j)
        // sigma_ij = (sigma_i + sigma_j) / 2
        
        const eps = Math.sqrt(atom.element.epsilon * other.element.epsilon);
        const sig = (atom.element.sigma + other.element.sigma) / 2;
        
        // Truncate at 2.5 sigma for efficiency
        if (dist > sig * 2.5) continue;
        
        const r6 = Math.pow(sig / dist, 6);
        const r12 = r6 * r6;
        
        // Force magnitude: F = 24 * eps * (2 * r12 - r6) / dist
        // Positive is repulsive (push apart), negative is attractive (pull together)
        const forceMag = 24 * eps * (2 * r12 - r6) / dist;
        
        // Apply force vectors
        const fx = (dx / dist) * forceMag * -1;
        const fy = (dy / dist) * forceMag * -1;
        
        atom.applyForce(fx, fy);
        other.applyForce(-fx, -fy);
        
        // --- Bonding Heuristic ---
        // If they get close enough, and both have valence available, form bond!
        if (atom.canBond() && other.canBond()) {
          const restLength = atom.element.radius + other.element.radius;
          if (dist < restLength * this.bondFormationDistMultiplier) {
            this.addBond(atom, other);
          }
        }
      }
    }

    // 2. Bond Forces (Springs)
    for (let i = this.bonds.length - 1; i >= 0; i--) {
      const bond = this.bonds[i];
      const dx = bond.atomB.x - bond.atomA.x;
      const dy = bond.atomB.y - bond.atomA.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      if (dist < 0.1) continue;
      
      // Check if bond breaks (due to extreme heat/stretching)
      if (dist > bond.maxLength) {
        this.breakBond(bond);
        continue;
      }

      // Hooke's Law: F = -k * (x - x0)
      const forceMag = -bond.k * (dist - bond.restLength);
      
      const fx = (dx / dist) * forceMag;
      const fy = (dy / dist) * forceMag;
      
      // Since it's atomB - atomA, a negative force pulls B towards A.
      bond.atomA.applyForce(-fx, -fy);
      bond.atomB.applyForce(fx, fy);
    }

    // 3. Update Positions & Handle Walls
    for (let atom of this.atoms) {
      atom.update(this.dt, this.damping);
      
      // Boundary collision
      const margin = atom.element.radius;
      if (atom.x < margin) {
        atom.x = margin;
        atom.vx *= -0.8;
      } else if (atom.x > this.width - margin) {
        atom.x = this.width - margin;
        atom.vx *= -0.8;
      }
      
      if (atom.y < margin) {
        atom.y = margin;
        atom.vy *= -0.8;
      } else if (atom.y > this.height - margin) {
        atom.y = this.height - margin;
        atom.vy *= -0.8;
      }
    }
  }
}
