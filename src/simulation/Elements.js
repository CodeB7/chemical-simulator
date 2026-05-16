export const ELEMENTS = {
  Hydrogen: {
    symbol: 'H',
    mass: 1.0,
    radius: 6,
    color: '#ff6b6b', // Red-ish
    valence: 1,
    maxBonds: 1,
    electronegativity: 2.2,
    epsilon: 1.0, // Lennard-Jones depth
    sigma: 20.0,  // Lennard-Jones distance
  },
  Carbon: {
    symbol: 'C',
    mass: 12.0,
    radius: 12,
    color: '#4ecdc4', // Cyan
    valence: 4,
    maxBonds: 4,
    electronegativity: 2.55,
    epsilon: 2.5,
    sigma: 30.0,
  },
  Oxygen: {
    symbol: 'O',
    mass: 16.0,
    radius: 10,
    color: '#45b7d1', // Blue
    valence: 6,
    maxBonds: 2, // Needs 2 to complete octet
    electronegativity: 3.44,
    epsilon: 2.0,
    sigma: 28.0,
  },
  Nitrogen: {
    symbol: 'N',
    mass: 14.0,
    radius: 11,
    color: '#9b59b6', // Purple
    valence: 5,
    maxBonds: 3,
    electronegativity: 3.04,
    epsilon: 2.2,
    sigma: 29.0,
  },
  Sodium: {
    symbol: 'Na',
    mass: 23.0,
    radius: 14,
    color: '#f1c40f', // Yellow
    valence: 1,
    maxBonds: 1, // Ionic mostly, but we treat as 1 bond
    electronegativity: 0.93,
    epsilon: 1.5,
    sigma: 35.0,
  },
  Chlorine: {
    symbol: 'Cl',
    mass: 35.5,
    radius: 13,
    color: '#2ecc71', // Green
    valence: 7,
    maxBonds: 1,
    electronegativity: 3.16,
    epsilon: 2.0,
    sigma: 32.0,
  }
};
