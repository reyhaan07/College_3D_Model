// Campus data for the guide.
// This is a made-up SAMPLE campus. For the real college, replace these numbers with ones
// measured from the satellite map and the GPS track recorded while filming.
//
// Units are metres. x points east, z points south, and (0, 0) is the campus origin.
window.CAMPUS = {
  // GPS position of the point (0, 0). Set this to the real campus centre.
  origin: { lat: 0, lon: 0 },

  // How far from the origin a visitor may walk (half-width east-west, half-depth north-south)
  bounds: { x: 108, z: 98 },

  // Where the opening view stands, and the route it shows before anyone starts
  start: { x: 0, z: 92, yaw: 0 },
  firstDestination: 'LIB',

  // Walkway junctions and door points
  nodes: {
    G: [0, 96], A1: [0, 72], ATM: [9, 82], PK: [-42, 82], A2: [0, 55], ADM: [-16, 55],
    SP1: [22, 55], SPT: [44, 58], WC: [-22, 32], QS: [0, 20], W3: [-38, 30], E3: [38, 30],
    QW: [-20, 0], QE: [20, 0], SCI: [-41, 0], ENG: [41, 0], QN: [0, -20], LIB: [0, -31],
    NW1: [-24, -30], CAN: [-39, -50], NE1: [24, -30], AUD: [39, -50], W2: [-38, -22],
    E2: [38, -22], H1: [39, -76], HOS: [85, -71]
  },

  // Walkways: pairs of nodes joined by a path
  edges: `G-A1 G-ATM ATM-A1 G-PK PK-A1 A1-A2 A2-ADM A2-SP1 SP1-SPT SP1-E3 E3-ENG A2-QS
          QS-WC WC-W3 W3-SCI QS-QW QS-QE QW-QN QE-QN QW-SCI QE-ENG QN-LIB QN-NW1 QN-NE1
          NW1-CAN NE1-AUD SCI-W2 W2-NW1 W2-CAN ENG-E2 E2-NE1 E2-AUD AUD-H1 H1-HOS`,

  // Walkways drawn 8 m wide instead of 4 m
  wide: ['G-A1', 'A1-A2', 'A2-QS'],

  // Buildings: centre (x, z), width (east-west), depth (north-south), height, colours, and the node at its door
  buildings: [
    { n: 'Admin Block', sub: 'Admission Office', x: -35, z: 55, w: 30, d: 20, h: 12, wall: '#efe3c8', trim: '#c25b3c', door: 'ADM' },
    { n: 'Library', x: 0, z: -48, w: 34, d: 22, h: 16, wall: '#b85a40', trim: '#efe3c8', door: 'LIB' },
    { n: 'Science Block', x: -58, z: 0, w: 26, d: 40, h: 15, wall: '#f1ead8', trim: '#4f7fa8', door: 'SCI' },
    { n: 'Engineering Block A', x: 58, z: 0, w: 26, d: 40, h: 18, wall: '#dcd8d0', trim: '#3f6f9e', door: 'ENG' },
    { n: 'Canteen', x: -55, z: -52, w: 24, d: 18, h: 7, wall: '#f3d9a4', trim: '#c25b3c', door: 'CAN' },
    { n: 'Auditorium', x: 58, z: -55, w: 30, d: 26, h: 14, wall: '#e8e1d3', trim: '#8b3b2e', door: 'AUD' },
    { n: 'Hostel', x: 85, z: -85, w: 24, d: 20, h: 20, wall: '#efe3c8', trim: '#6c8f4e', door: 'HOS' },
    { n: 'Washrooms', x: -22, z: 40, w: 8, d: 6, h: 4, wall: '#e6ecef', trim: '#4f7fa8', door: 'WC', small: 1 },
    { n: 'ATM', x: 14, z: 84, w: 4, d: 3, h: 3.2, wall: '#e9eef3', trim: '#1f6bff', door: 'ATM', small: 1 }
  ],

  // Places in the "Where do you want to go?" list: [name, small line under it, node]
  places: [
    ['Admission Office', 'Admin Block', 'ADM'], ['Library', '', 'LIB'], ['Science Block', '', 'SCI'],
    ['Engineering Block A', '', 'ENG'], ['Auditorium', '', 'AUD'], ['Canteen', '', 'CAN'],
    ['Hostel', '', 'HOS'], ['Sports Ground', '', 'SPT'], ['Washrooms', 'Near the quad', 'WC'],
    ['ATM', 'By the main gate', 'ATM'], ['Parking', '', 'PK'], ['Main Gate', '', 'G']
  ],

  // "Or choose where you are" buttons on the start card: [label, node]
  spots: [['Main Gate', 'G'], ['Parking', 'PK'], ['Library', 'LIB'], ['Hostel', 'HOS']]
};
