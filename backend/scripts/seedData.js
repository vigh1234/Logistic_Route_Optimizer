// Approximate positions and road figures, for demonstration only.
const hubs = [
  ["Delhi", "Okhla Freight Terminal", 28.55, 77.27],
  ["Jaipur", "Sitapura Hub", 26.78, 75.83],
  ["Lucknow", "Transport Nagar Hub", 26.78, 80.89],
  ["Ahmedabad", "Sanand Depot", 22.99, 72.38],
  ["Indore", "Pithampur Hub", 22.61, 75.68],
  ["Bhopal", "Mandideep Hub", 23.08, 77.53],
  ["Kolkata", "Dankuni Terminal", 22.68, 88.29],
  ["Nagpur", "Butibori Hub", 20.93, 79.0],
  ["Mumbai", "Bhiwandi Terminal", 19.3, 73.06],
  ["Pune", "Chakan Depot", 18.76, 73.86],
  ["Bhubaneswar", "Mancheswar Hub", 20.32, 85.85],
  ["Hyderabad", "Patancheru Hub", 17.53, 78.26],
  ["Bengaluru", "Nelamangala Terminal", 13.1, 77.39],
  ["Chennai", "Sriperumbudur Hub", 12.97, 79.95],
  ["Kochi", "Kalamassery Depot", 10.05, 76.32]
];

// [from, to, km, minutes, two-way, traffic multiplier, blocked]
const roads = [
  ["Delhi", "Jaipur", 280, 300, true],
  ["Delhi", "Lucknow", 550, 480, true, 1.3],
  ["Delhi", "Bhopal", 780, 780, true],
  ["Jaipur", "Ahmedabad", 675, 660, true],
  ["Jaipur", "Indore", 590, 600, true],
  ["Lucknow", "Kolkata", 990, 1020, true],
  ["Lucknow", "Bhopal", 630, 720, false],
  ["Ahmedabad", "Mumbai", 530, 540, true, 1.5],
  ["Ahmedabad", "Indore", 390, 420, true],
  ["Indore", "Bhopal", 190, 210, true],
  ["Indore", "Mumbai", 585, 630, true],
  ["Bhopal", "Nagpur", 350, 420, true],
  ["Nagpur", "Hyderabad", 500, 510, true],
  ["Nagpur", "Mumbai", 700, 540, true],
  ["Nagpur", "Bhubaneswar", 830, 960, false],
  ["Kolkata", "Nagpur", 1130, 1260, false],
  ["Kolkata", "Bhubaneswar", 440, 480, true],
  ["Mumbai", "Pune", 150, 180, true, 1.8],
  ["Pune", "Hyderabad", 560, 600, true],
  ["Pune", "Bengaluru", 840, 840, true],
  ["Bhubaneswar", "Chennai", 1230, 1200, true],
  ["Bhubaneswar", "Hyderabad", 1040, 1140, false],
  ["Hyderabad", "Bengaluru", 575, 540, true],
  ["Hyderabad", "Chennai", 630, 660, true, 1, true],
  ["Bengaluru", "Chennai", 345, 360, true, 1.2],
  // One-way on purpose: Kochi can be reached but sits on no loop.
  ["Bengaluru", "Kochi", 550, 630, false]
];

const deliveries = [
  ["Delhi", "Chennai", "Automotive parts"],
  ["Mumbai", "Kolkata", "Packaged food"],
  ["Ahmedabad", "Hyderabad", "Textiles"],
  ["Lucknow", "Pune", "Medical supplies"],
  ["Jaipur", "Bengaluru", "Ceramic tiles"],
  ["Kolkata", "Bengaluru", "Tea, 14 pallets"],
  ["Bengaluru", "Delhi", "Electronics"],
  ["Chennai", "Mumbai", "Tyres"],
  ["Hyderabad", "Kochi", "Pharmaceuticals"],
  ["Nagpur", "Jaipur", "Oranges, refrigerated"],
  ["Kochi", "Mumbai", "Spices"],
  ["Pune", "Bhubaneswar", "Machine tools"]
];

const users = [
  ["Asha Admin", "admin@bestroute.example", "admin"],
  ["Dev Dispatcher", "dispatcher@bestroute.example", "dispatcher"],
  ["Vani Viewer", "viewer@bestroute.example", "viewer"]
];

module.exports = { hubs, roads, deliveries, users };
