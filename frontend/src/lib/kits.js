// Couleurs de maillot : [principale, secondaire, motif]
const KITS = {
  'FC Barcelone': ['#1b3f94', '#a5123f', 'stripes'],
  'Real Madrid': ['#f7f7f4', '#c9b6e4', 'plain'],
  'Atlético Madrid': ['#d6232f', '#f5f5f5', 'stripes'],
  'Séville FC': ['#f5f5f5', '#d1202f', 'plain'],
  'Athletic Bilbao': ['#e0262f', '#f7f7f7', 'stripes'],
  'Paris Saint-Germain': ['#12284c', '#d8232f', 'band'],
  'Olympique de Marseille': ['#f6f8fa', '#2faee0', 'plain'],
  'Olympique Lyonnais': ['#f5f5f5', '#1f3f8f', 'band'],
  'Bayern Munich': ['#d3122e', '#f5f5f5', 'plain'],
  'Borussia Dortmund': ['#fbe122', '#161616', 'plain'],
  'Schalke 04': ['#1450a0', '#f5f5f5', 'plain'],
  'Bayer Leverkusen': ['#1a1a1a', '#dc1f26', 'stripes'],
  'Manchester City': ['#7cb8e4', '#f5f5f5', 'plain'],
  'Manchester United': ['#cf1b2b', '#161616', 'plain'],
  Chelsea: ['#1746a6', '#f5f5f5', 'plain'],
  Liverpool: ['#b9101f', '#f1c9a8', 'plain'],
  Arsenal: ['#dc1a28', '#f5f5f5', 'sleeves'],
  Tottenham: ['#f5f6f8', '#15204a', 'plain'],
  'Leicester City': ['#1e4fb0', '#f5f5f5', 'plain'],
  Everton: ['#1d3f9c', '#f5f5f5', 'plain'],
  'Juventus Turin': ['#f5f5f5', '#131313', 'stripes'],
  'Inter Milan': ['#1656a8', '#111111', 'stripes'],
  Naples: ['#33a5dc', '#f5f5f5', 'plain'],
  'AS Rome': ['#8c1d2c', '#e99a2b', 'plain'],
  Udinese: ['#f5f5f5', '#151515', 'halves'],
  'Lazio Rome': ['#9bd2ee', '#f5f5f5', 'plain'],
  'FC Porto': ['#1f55b5', '#f5f5f5', 'stripes'],
  'Ajax Amsterdam': ['#f5f5f5', '#cf1f35', 'band'],
};

export function kitOf(club) {
  const [primary, secondary, pattern] = KITS[club] ?? ['#8a978f', '#f5f5f5', 'plain'];
  return { primary, secondary, pattern };
}
