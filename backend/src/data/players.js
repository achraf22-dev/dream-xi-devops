// Joueurs marquants des années 2010, chacun dans le club auquel on l'associe le plus.
// Notes et prix (en millions d'euros) sont propres à Dream XI.
// Format : [nom, postes (le principal en premier), note, prix]
const CLUBS = {
  'FC Barcelone': {
    league: 'Liga',
    players: [
      ['Lionel Messi', 'RW CF CAM ST', 98, 250],
      ['Neymar', 'LW CAM CF RW', 95, 170],
      ['Luis Suárez', 'ST CF', 95, 165],
      ['Andrés Iniesta', 'CM CAM LW', 94, 145],
      ['Xavi', 'CM CDM CAM', 94, 140],
      ['Sergio Busquets', 'CDM CM CB', 91, 90],
      ['Dani Alves', 'RB RM RW', 91, 88],
      ['Gerard Piqué', 'CB', 90, 75],
      ['David Villa', 'ST LW CF', 90, 78],
      ['Carles Puyol', 'CB RB LB', 89, 60],
      ['Marc-André ter Stegen', 'GK', 89, 61],
      ['Jordi Alba', 'LB LM', 88, 55],
      ['Ivan Rakitić', 'CM CAM CDM', 87, 48],
      ['Javier Mascherano', 'CDM CB', 87, 46],
      ['Víctor Valdés', 'GK', 86, 33],
      ['Éric Abidal', 'LB CB', 85, 28],
      ['Pedro', 'RW LW', 84, 25],
      ['Sergi Roberto', 'RB CM CDM RM', 82, 16],
    ],
  },
  'Real Madrid': {
    league: 'Liga',
    players: [
      ['Cristiano Ronaldo', 'LW ST RW CF', 97, 230],
      ['Luka Modrić', 'CM CAM CDM', 94, 142],
      ['Sergio Ramos', 'CB RB', 94, 130],
      ['Karim Benzema', 'ST CF', 92, 115],
      ['Toni Kroos', 'CM CDM CAM', 92, 112],
      ['Gareth Bale', 'RW LW ST RM LM', 91, 108],
      ['Marcelo', 'LB LM LW', 91, 92],
      ['Casemiro', 'CDM CM CB', 90, 79],
      ['Iker Casillas', 'GK', 90, 74],
      ['Raphaël Varane', 'CB RB', 89, 65],
      ['Xabi Alonso', 'CDM CM', 89, 62],
      ['Pepe', 'CB CDM', 88, 52],
      ['Keylor Navas', 'GK', 88, 50],
      ['Dani Carvajal', 'RB RM', 87, 45],
      ['James Rodríguez', 'CAM RW LW CM', 86, 39],
      ['Isco', 'CAM CM LW RW', 86, 38],
      ['Sami Khedira', 'CM CDM', 84, 24],
      ['Nacho', 'CB LB RB', 83, 18],
      ['Lucas Vázquez', 'RW RB RM', 82, 16],
      ['Fábio Coentrão', 'LB LM', 82, 15],
      ['Álvaro Arbeloa', 'RB LB CB', 82, 15],
    ],
  },
  'Atlético Madrid': {
    league: 'Liga',
    players: [
      ['Antoine Griezmann', 'CF ST LW CAM RW', 92, 112],
      ['Jan Oblak', 'GK', 91, 88],
      ['Diego Godín', 'CB', 91, 86],
      ['Radamel Falcao', 'ST CF', 90, 78],
      ['Diego Costa', 'ST CF', 87, 47],
      ['Koke', 'CM LM RM CAM CDM', 87, 46],
      ['Filipe Luís', 'LB LM', 86, 34],
      ['Miranda', 'CB', 86, 33],
      ['Arda Turan', 'LM LW CAM RM CM', 85, 29],
      ['Saúl Ñíguez', 'CM CDM LM CAM', 85, 28],
      ['Juanfran', 'RB RM RW', 84, 22],
      ['Gabi', 'CM CDM', 84, 21],
    ],
  },
  'Séville FC': {
    league: 'Liga',
    players: [
      ['Jesús Navas', 'RW RB RM', 84, 23],
      ['Éver Banega', 'CM CAM CDM', 84, 22],
    ],
  },
  'Athletic Bilbao': {
    league: 'Liga',
    players: [['Aritz Aduriz', 'ST CF', 84, 21]],
  },
  'Paris Saint-Germain': {
    league: 'Ligue 1',
    players: [
      ['Zlatan Ibrahimović', 'ST CF', 93, 125],
      ['Thiago Silva', 'CB', 92, 96],
      ['Edinson Cavani', 'ST CF LW RW', 90, 79],
      ['Ángel Di María', 'RW LW CM CAM RM LM', 89, 70],
      ['Marco Verratti', 'CM CDM', 88, 56],
      ['Marquinhos', 'CB RB CDM', 87, 47],
      ['Blaise Matuidi', 'CM CDM LM', 86, 36],
      ['Ezequiel Lavezzi', 'LW RW ST CF', 84, 25],
      ['Javier Pastore', 'CAM LW CM', 84, 24],
      ['Maxwell', 'LB LM', 82, 15],
    ],
  },
  'Olympique de Marseille': {
    league: 'Ligue 1',
    players: [
      ['Dimitri Payet', 'CAM LW RW LM', 85, 28],
      ['Steve Mandanda', 'GK', 83, 18],
    ],
  },
  'Olympique Lyonnais': {
    league: 'Ligue 1',
    players: [['Alexandre Lacazette', 'ST CF RW', 85, 29]],
  },
  'Bayern Munich': {
    league: 'Bundesliga',
    players: [
      ['Robert Lewandowski', 'ST CF', 94, 150],
      ['Manuel Neuer', 'GK', 94, 120],
      ['Arjen Robben', 'RW RM LW', 92, 118],
      ['Franck Ribéry', 'LW LM RW CAM', 92, 116],
      ['Philipp Lahm', 'RB LB CDM CM', 92, 94],
      ['Thomas Müller', 'CAM RW CF ST RM', 90, 80],
      ['Bastian Schweinsteiger', 'CM CDM CAM', 90, 76],
      ['David Alaba', 'LB CB CM LM CDM', 89, 66],
      ['Jérôme Boateng', 'CB RB', 89, 64],
      ['Thiago Alcântara', 'CM CDM CAM', 88, 56],
      ['Joshua Kimmich', 'RB CDM CM', 88, 54],
      ['Javi Martínez', 'CDM CB CM', 86, 34],
    ],
  },
  'Borussia Dortmund': {
    league: 'Bundesliga',
    players: [
      ['Marco Reus', 'LW CAM RW CF ST LM', 89, 70],
      ['Pierre-Emerick Aubameyang', 'ST LW RW', 88, 58],
      ['Mats Hummels', 'CB', 88, 53],
      ['Mario Götze', 'CAM CF CM LW RW', 86, 38],
      ['Łukasz Piszczek', 'RB RM CB', 84, 22],
      ['Shinji Kagawa', 'CAM LW CM', 83, 19],
      ['Roman Weidenfeller', 'GK', 83, 18],
      ['Jakub Błaszczykowski', 'RM RW RB', 82, 15],
      ['Neven Subotić', 'CB', 82, 15],
    ],
  },
  'Schalke 04': {
    league: 'Bundesliga',
    players: [['Klaas-Jan Huntelaar', 'ST CF', 84, 21]],
  },
  'Bayer Leverkusen': {
    league: 'Bundesliga',
    players: [['Stefan Kießling', 'ST', 83, 18]],
  },
  'Manchester City': {
    league: 'Premier League',
    players: [
      ['Sergio Agüero', 'ST CF', 93, 128],
      ['Kevin De Bruyne', 'CM CAM RM RW', 92, 120],
      ['David Silva', 'CAM CM LW RW', 91, 95],
      ['Yaya Touré', 'CM CDM CAM CB', 91, 90],
      ['Vincent Kompany', 'CB', 90, 72],
      ['Raheem Sterling', 'LW RW ST CF', 88, 58],
      ['Fernandinho', 'CDM CM CB RB', 87, 45],
      ['Kyle Walker', 'RB CB', 86, 36],
      ['Pablo Zabaleta', 'RB LB', 84, 22],
      ['Joe Hart', 'GK', 83, 18],
    ],
  },
  'Manchester United': {
    league: 'Premier League',
    players: [
      ['Wayne Rooney', 'ST CF CAM CM LW', 91, 98],
      ['David de Gea', 'GK', 91, 90],
      ['Nemanja Vidić', 'CB', 89, 60],
      ['Patrice Evra', 'LB LM', 87, 46],
      ['Rio Ferdinand', 'CB', 87, 45],
      ['Nani', 'RW LW RM LM', 85, 30],
      ['Ryan Giggs', 'LM CM LW', 85, 27],
      ['Michael Carrick', 'CDM CM CB', 84, 22],
      ['Antonio Valencia', 'RM RB RW', 83, 19],
      ['Javier Hernández', 'ST CF', 83, 18],
    ],
  },
  Chelsea: {
    league: 'Premier League',
    players: [
      ['Eden Hazard', 'LW CAM RW CF', 92, 122],
      ['N\'Golo Kanté', 'CDM CM', 90, 80],
      ['Didier Drogba', 'ST CF', 90, 78],
      ['Frank Lampard', 'CM CAM CDM', 89, 61],
      ['Thibaut Courtois', 'GK', 89, 60],
      ['John Terry', 'CB', 89, 59],
      ['Petr Čech', 'GK', 89, 58],
      ['Cesc Fàbregas', 'CM CAM CDM CF', 88, 55],
      ['Ashley Cole', 'LB LM', 88, 50],
      ['David Luiz', 'CB CDM', 86, 35],
      ['César Azpilicueta', 'RB CB LB', 86, 35],
      ['Willian', 'RW LW CAM RM', 85, 29],
      ['Branislav Ivanović', 'RB CB', 85, 27],
      ['Oscar', 'CAM CM RW', 84, 23],
      ['John Obi Mikel', 'CDM CM', 82, 15],
    ],
  },
  Liverpool: {
    league: 'Premier League',
    players: [
      ['Mohamed Salah', 'RW ST LW CF', 92, 121],
      ['Virgil van Dijk', 'CB', 92, 98],
      ['Sadio Mané', 'LW RW ST', 90, 80],
      ['Steven Gerrard', 'CM CAM CDM', 90, 77],
      ['Alisson Becker', 'GK', 90, 75],
      ['Philippe Coutinho', 'LW CAM CM RW', 88, 58],
      ['Roberto Firmino', 'CF ST CAM LW', 88, 57],
      ['Trent Alexander-Arnold', 'RB CM RM', 87, 46],
      ['Andrew Robertson', 'LB LM', 87, 45],
      ['Jordan Henderson', 'CM CDM', 85, 26],
      ['Daniel Sturridge', 'ST RW LW CF', 84, 24],
      ['James Milner', 'CM LB RB RM LM', 83, 18],
      ['Martin Škrtel', 'CB', 82, 15],
    ],
  },
  Arsenal: {
    league: 'Premier League',
    players: [
      ['Robin van Persie', 'ST CF', 90, 79],
      ['Alexis Sánchez', 'LW RW ST CF', 89, 70],
      ['Mesut Özil', 'CAM RW LW', 89, 64],
      ['Santi Cazorla', 'CAM CM LW CDM', 87, 46],
      ['Aaron Ramsey', 'CM CAM RM', 85, 28],
      ['Laurent Koscielny', 'CB', 85, 27],
      ['Olivier Giroud', 'ST', 84, 24],
      ['Bacary Sagna', 'RB CB', 84, 21],
      ['Per Mertesacker', 'CB', 83, 18],
    ],
  },
  Tottenham: {
    league: 'Premier League',
    players: [
      ['Harry Kane', 'ST CF CAM', 90, 80],
      ['Son Heung-min', 'LW RW ST CF LM', 88, 58],
      ['Christian Eriksen', 'CAM CM LW', 88, 57],
      ['Hugo Lloris', 'GK', 88, 49],
      ['Toby Alderweireld', 'CB RB', 87, 46],
      ['Jan Vertonghen', 'CB LB', 87, 45],
      ['Mousa Dembélé', 'CM CDM CAM', 85, 28],
    ],
  },
  'Leicester City': {
    league: 'Premier League',
    players: [
      ['Riyad Mahrez', 'RW LW CAM RM', 88, 56],
      ['Jamie Vardy', 'ST CF LW', 87, 46],
      ['Kasper Schmeichel', 'GK', 84, 21],
      ['Wes Morgan', 'CB', 82, 15],
    ],
  },
  Everton: {
    league: 'Premier League',
    players: [['Leighton Baines', 'LB LM', 84, 21]],
  },
  'Juventus Turin': {
    league: 'Serie A',
    players: [
      ['Gianluigi Buffon', 'GK', 92, 90],
      ['Giorgio Chiellini', 'CB LB', 91, 86],
      ['Andrea Pirlo', 'CM CDM CAM', 90, 78],
      ['Paul Pogba', 'CM CAM CDM LM', 89, 70],
      ['Carlos Tevez', 'ST CF CAM LW', 89, 69],
      ['Arturo Vidal', 'CM CDM CAM', 89, 67],
      ['Leonardo Bonucci', 'CB', 89, 62],
      ['Paulo Dybala', 'CF CAM RW ST', 88, 58],
      ['Andrea Barzagli', 'CB RB', 87, 45],
      ['Mario Mandžukić', 'ST LW LM', 86, 35],
      ['Claudio Marchisio', 'CM CDM CAM', 86, 33],
      ['Stephan Lichtsteiner', 'RB RM', 83, 18],
      ['Kwadwo Asamoah', 'LM LB CM', 82, 15],
    ],
  },
  'Inter Milan': {
    league: 'Serie A',
    players: [
      ['Wesley Sneijder', 'CAM CM LW', 89, 65],
      ['Maicon', 'RB RM', 88, 50],
      ['Diego Milito', 'ST CF', 87, 46],
      ['Júlio César', 'GK', 87, 45],
      ['Samir Handanović', 'GK', 87, 45],
      ['Mauro Icardi', 'ST', 86, 37],
      ['Lúcio', 'CB', 86, 32],
      ['Javier Zanetti', 'RB CM LB CDM RM', 86, 32],
      ['Esteban Cambiasso', 'CDM CM', 85, 26],
    ],
  },
  Naples: {
    league: 'Serie A',
    players: [
      ['Kalidou Koulibaly', 'CB', 89, 63],
      ['Gonzalo Higuaín', 'ST CF', 88, 58],
      ['Marek Hamšík', 'CM CAM LM LW', 88, 55],
      ['Dries Mertens', 'CF ST LW RW', 87, 47],
      ['Lorenzo Insigne', 'LW LM CAM CF', 86, 38],
      ['José Callejón', 'RW RM ST', 84, 22],
    ],
  },
  'AS Rome': {
    league: 'Serie A',
    players: [
      ['Francesco Totti', 'CF CAM ST LW', 88, 52],
      ['Radja Nainggolan', 'CM CAM CDM', 86, 35],
      ['Edin Džeko', 'ST CF', 86, 34],
      ['Daniele De Rossi', 'CDM CB CM', 86, 32],
    ],
  },
  Udinese: {
    league: 'Serie A',
    players: [['Antonio Di Natale', 'ST CF LW', 86, 32]],
  },
  'Lazio Rome': {
    league: 'Serie A',
    players: [['Miroslav Klose', 'ST CF', 85, 26]],
  },
  'FC Porto': {
    league: 'Liga Portugal',
    players: [
      ['Hulk', 'RW ST CF LW', 87, 46],
      ['João Moutinho', 'CM CDM CAM', 85, 26],
    ],
  },
  'Ajax Amsterdam': {
    league: 'Eredivisie',
    players: [
      ['Hakim Ziyech', 'CAM RW CM LW', 86, 36],
      ['Dušan Tadić', 'LW CF CAM ST', 85, 27],
    ],
  },
};

// Identifiant stable, sans accent : « Luka Modrić » devient « luka-modric »
export function slugify(name) {
  return name
    .replaceAll('ł', 'l')
    .replaceAll('Ł', 'L')
    .normalize('NFD')
    .replaceAll(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replaceAll("'", '')
    .replaceAll(/[^a-z0-9]+/g, ' ')
    .trim()
    .replaceAll(' ', '-');
}

export const clubs = Object.entries(CLUBS).map(([name, { league }]) => ({ name, league }));

export const players = Object.entries(CLUBS).flatMap(([club, { players: squad }]) =>
  squad.map(([name, positions, rating, price]) => ({
    slug: slugify(name),
    name,
    club,
    positions: positions.split(' '),
    rating,
    price,
  })),
);
