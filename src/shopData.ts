// Sample marketplace data. Brands and products are fictional.
export type ShopCat = 'Swim' | 'Bike' | 'Run' | 'Nutrition' | 'Recovery' | 'Tech'

export interface Product {
  id: string
  name: string
  brand: string
  cat: ShopCat
  price: number
  rating: number
  reviews: number
  blurb: string
  sizes?: string[]
  forFocus?: ('tri' | 'run' | 'swim' | 'bike')[]
  tag?: string
}

export const products: Product[] = [
  { id: 'wetsuit', name: 'Current Full-Sleeve Wetsuit', brand: 'Harbor Swim Co.', cat: 'Swim', price: 349, rating: 4.7, reviews: 212, blurb: 'Flexible shoulders and a 5 mm core panel for buoyancy. Legal for every NYC-area race.', sizes: ['S', 'M', 'ML', 'L', 'XL'], forFocus: ['tri', 'swim'], tag: 'Race season pick' },
  { id: 'goggles', name: 'Clearline Open Water Goggles', brand: 'Harbor Swim Co.', cat: 'Swim', price: 34, rating: 4.6, reviews: 540, blurb: 'Wide view and tinted lenses for sighting buoys on bright mornings.', forFocus: ['tri', 'swim'] },
  { id: 'trisuit', name: 'Transition Tri Suit', brand: 'Cadence Works', cat: 'Bike', price: 159, rating: 4.5, reviews: 98, blurb: 'One suit for swim, bike and run. Thin chamois and two rear pockets.', sizes: ['XS', 'S', 'M', 'L', 'XL'], forFocus: ['tri'], tag: 'Best seller' },
  { id: 'helmet', name: 'Aero Road Helmet', brand: 'Cadence Works', cat: 'Bike', price: 189, rating: 4.4, reviews: 77, blurb: 'Vented aero shell with a magnetic buckle you can close at speed in T1.', sizes: ['S/M', 'L/XL'], forFocus: ['tri', 'bike'] },
  { id: 'bottle', name: 'Insulated Bike Bottle 2-pack', brand: 'Cadence Works', cat: 'Bike', price: 24, rating: 4.3, reviews: 310, blurb: 'Keeps drinks cold for two hours on long Saturday rides.', forFocus: ['tri', 'bike'] },
  { id: 'shoes', name: 'Tempo Trainer Running Shoes', brand: 'Stride Lab', cat: 'Run', price: 140, rating: 4.6, reviews: 860, blurb: 'Cushioned daily trainer with quick-pull laces for fast transitions.', sizes: ['7', '8', '9', '10', '11', '12'], forFocus: ['tri', 'run'], tag: 'Staff pick' },
  { id: 'belt', name: 'Race Number Belt', brand: 'Stride Lab', cat: 'Run', price: 15, rating: 4.8, reviews: 1200, blurb: 'Clip your bib once and spin it from back to front between bike and run.', forFocus: ['tri', 'run'] },
  { id: 'gels', name: 'Endurance Gel 24-pack', brand: 'Greenway Fuel', cat: 'Nutrition', price: 48, rating: 4.5, reviews: 430, blurb: '25 g of carbs per gel in four flavors. Two have caffeine.', forFocus: ['tri', 'run', 'bike'] },
  { id: 'electrolyte', name: 'Electrolyte Drink Mix', brand: 'Greenway Fuel', cat: 'Nutrition', price: 29, rating: 4.4, reviews: 260, blurb: 'Low sugar and high sodium for hot summer bricks. 30 servings.' },
  { id: 'roller', name: 'Foam Roller', brand: 'Reset Recovery', cat: 'Recovery', price: 39, rating: 4.7, reviews: 690, blurb: 'Firm, textured roller for calves, quads and IT band.' },
  { id: 'boots', name: 'Compression Recovery Boots', brand: 'Reset Recovery', cat: 'Recovery', price: 499, rating: 4.3, reviews: 54, blurb: 'Five pressure zones and three modes. Packs into a carry bag.' },
  { id: 'hrm', name: 'Chest Heart Rate Strap', brand: 'Pulse Tech', cat: 'Tech', price: 79, rating: 4.5, reviews: 320, blurb: 'Waterproof strap that pairs with every major watch and bike computer.' },
]

export interface Listing {
  id: string
  title: string
  cat: ShopCat
  price: number
  condition: 'Like new' | 'Good' | 'Well loved'
  seller: string // member id or 'me'
  neighborhood: string
  note: string
}

export const seedListings: Listing[] = [
  { id: 'l1', title: 'Road bike, 54 cm, carbon fork', cat: 'Bike', price: 650, condition: 'Good', seller: 'luca', neighborhood: 'West Village', note: 'Two seasons old, just serviced. Pedals included. Happy to meet at the Greenway for a test ride.' },
  { id: 'l2', title: 'Wetsuit, women’s M', cat: 'Swim', price: 120, condition: 'Like new', seller: 'priya', neighborhood: 'Astoria', note: 'Wore it for three races. No tears. Comes with a hanger and bag.' },
  { id: 'l3', title: 'Indoor bike trainer', cat: 'Bike', price: 180, condition: 'Good', seller: 'theo', neighborhood: 'LIC', note: 'Quiet direct-drive trainer. Moving and can’t take it with me.' },
  { id: 'l4', title: 'Race wheels, clincher pair', cat: 'Bike', price: 400, condition: 'Well loved', seller: 'dani', neighborhood: 'Upper West Side', note: 'Fast and still true, with a few scuffs. Tubes included.' },
  { id: 'l5', title: 'Running shoes, size 9, 40 miles', cat: 'Run', price: 60, condition: 'Like new', seller: 'maya', neighborhood: 'Williamsburg', note: 'Wrong size for me. Basically new.' },
]

export const catColors: Record<ShopCat, string> = {
  Swim: '#0EA5E9',
  Bike: '#EAB308',
  Run: '#F43F5E',
  Nutrition: '#16A34A',
  Recovery: '#8B5CF6',
  Tech: '#14161B',
}

// clubs whose members get a partner discount in the shop
export const clubPerks: Record<string, number> = {
  'hudson-703': 15,
  'bridge-runners': 10,
  'queens-ride': 10,
  'brighton-ows': 10,
  'harlem-run': 10,
  'slope-crew': 5,
}
