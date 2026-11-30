// Sample data for the Tandem prototype. Everything here is fictional demo content set in NYC.

export type Sport = 'swim' | 'bike' | 'run' | 'tri' | 'strength'

export interface Member {
  id: string
  name: string
  initials: string
  color: string
  neighborhood: string
}

export const ME_ID = 'me'

export const members: Record<string, Member> = {
  maya: { id: 'maya', name: 'Maya Chen', initials: 'MC', color: '#0EA5A4', neighborhood: 'Williamsburg' },
  jordan: { id: 'jordan', name: 'Jordan Reyes', initials: 'JR', color: '#F97316', neighborhood: 'Harlem' },
  sam: { id: 'sam', name: 'Sam Okafor', initials: 'SO', color: '#6366F1', neighborhood: 'Park Slope' },
  priya: { id: 'priya', name: 'Priya Natarajan', initials: 'PN', color: '#E11D48', neighborhood: 'Astoria' },
  luca: { id: 'luca', name: 'Luca Romano', initials: 'LR', color: '#16A34A', neighborhood: 'West Village' },
  dani: { id: 'dani', name: 'Dani Brooks', initials: 'DB', color: '#CA8A04', neighborhood: 'Upper West Side' },
  theo: { id: 'theo', name: 'Theo Park', initials: 'TP', color: '#0284C7', neighborhood: 'LIC' },
  ana: { id: 'ana', name: 'Ana Souza', initials: 'AS', color: '#9333EA', neighborhood: 'Bed-Stuy' },
}

export interface Session {
  id: string
  title: string
  day: string // e.g. "Today", "Tue"
  time: string
  startsInMin: number // negative = already started (live)
  durationMin: number
  location: string
  pace?: string
  going: string[]
}

export interface Group {
  id: string
  name: string
  kind: 'Run club' | 'Tri training group' | 'Swim group' | 'Ride group' | 'Crew'
  sport: Sport
  neighborhood: string
  size: number
  friendsInside: string[]
  blurb: string
  vibe: string[]
  targetEventId?: string
  sessions: Session[]
  // map position on the stylized NYC map (0-100 coordinate space)
  x: number
  y: number
}

export const groups: Group[] = [
  {
    id: 'bridge-runners',
    name: 'Bridge Runners Brooklyn',
    kind: 'Run club',
    sport: 'run',
    neighborhood: 'Williamsburg',
    size: 140,
    friendsInside: ['maya', 'ana'],
    blurb: 'Tuesday and Thursday loops over the Williamsburg Bridge. All paces, no one runs alone.',
    vibe: ['All paces', 'Post-run coffee', 'Social'],
    sessions: [
      { id: 'br-1', title: 'Bridge loop 5 mi', day: 'Today', time: '6:30 PM', startsInMin: -12, durationMin: 60, location: 'McCarren Park track', pace: '8:30–10:30 /mi', going: ['maya', 'ana', 'theo'] },
      { id: 'br-2', title: 'Tempo Thursday', day: 'Thu', time: '6:30 PM', startsInMin: 2880, durationMin: 60, location: 'McCarren Park track', pace: '7:45–9:00 /mi', going: ['maya'] },
    ],
    x: 62, y: 58,
  },
  {
    id: 'hudson-703',
    name: 'Hudson 70.3 Build',
    kind: 'Tri training group',
    sport: 'tri',
    neighborhood: 'West Side',
    size: 18,
    friendsInside: ['luca', 'dani'],
    blurb: 'A 16-week half-Ironman build with a coach-written plan. Weekly brick on Saturday, open water once a month.',
    vibe: ['Half Ironman', 'Coached', 'Small group'],
    targetEventId: 'lake-placid-703',
    sessions: [
      { id: 'hu-1', title: 'Saturday brick: 40 mi ride + 4 mi run', day: 'Sat', time: '7:00 AM', startsInMin: 5400, durationMin: 210, location: 'Hudson River Greenway @ 72nd', pace: 'Zone 2', going: ['luca', 'dani', 'jordan'] },
      { id: 'hu-2', title: 'Masters swim', day: 'Today', time: '7:15 PM', startsInMin: 33, durationMin: 60, location: 'Asphalt Green', going: ['dani'] },
    ],
    x: 35, y: 34,
  },
  {
    id: 'harlem-run',
    name: 'Harlem Hills Run Crew',
    kind: 'Run club',
    sport: 'run',
    neighborhood: 'Harlem',
    size: 92,
    friendsInside: ['jordan'],
    blurb: 'Hill repeats in Central Park’s north end. We meet at the Harlem Meer and finish with stretches.',
    vibe: ['Hills', 'Beginner friendly', 'Morning'],
    sessions: [
      { id: 'hh-1', title: 'Harlem Hill repeats', day: 'Today', time: '6:00 PM', startsInMin: -25, durationMin: 50, location: 'Harlem Meer', pace: 'All paces', going: ['jordan', 'sam'] },
      { id: 'hh-2', title: 'Sunday long run 10 mi', day: 'Sun', time: '8:00 AM', startsInMin: 6840, durationMin: 100, location: 'Harlem Meer', going: ['jordan'] },
    ],
    x: 44, y: 18,
  },
  {
    id: 'brighton-ows',
    name: 'Brighton Open Water',
    kind: 'Swim group',
    sport: 'swim',
    neighborhood: 'Brighton Beach',
    size: 46,
    friendsInside: ['priya'],
    blurb: 'Buoy-to-buoy ocean swims with spotters on the beach. Wetsuits May to October, pool sets in winter.',
    vibe: ['Open water', 'Safety spotters', 'Weekend'],
    sessions: [
      { id: 'bo-1', title: 'Winter pool set: 2,500 yd', day: 'Wed', time: '6:00 AM', startsInMin: 1500, durationMin: 60, location: 'Metropolitan Pool', going: ['priya'] },
    ],
    x: 58, y: 90,
  },
  {
    id: 'queens-ride',
    name: 'Queensboro Ride Co.',
    kind: 'Ride group',
    sport: 'bike',
    neighborhood: 'Astoria',
    size: 64,
    friendsInside: ['priya', 'theo'],
    blurb: 'No-drop rides to Bear Mountain and Saturday laps of Central Park. Regroup at every turn.',
    vibe: ['No-drop', 'Weekend miles', 'Café stop'],
    sessions: [
      { id: 'qr-1', title: 'Central Park laps (3 x 6 mi)', day: 'Sat', time: '6:30 AM', startsInMin: 5370, durationMin: 90, location: 'Engineer’s Gate, E 90th', going: ['theo'] },
    ],
    x: 74, y: 30,
  },
  {
    id: 'slope-crew',
    name: 'Prospect Park 5',
    kind: 'Crew',
    sport: 'tri',
    neighborhood: 'Park Slope',
    size: 5,
    friendsInside: ['sam'],
    blurb: 'A five-person crew training for NYC Tri together. Shared plan, shared chat, shared post-race pizza.',
    vibe: ['Friends', 'Olympic distance', 'Accountability'],
    targetEventId: 'nyc-tri',
    sessions: [
      { id: 'sc-1', title: 'Prospect Park loop 3.35 mi', day: 'Tue', time: '7:00 AM', startsInMin: 720, durationMin: 40, location: 'Grand Army Plaza', going: ['sam'] },
    ],
    x: 54, y: 74,
  },
]

export interface RaceEvent {
  id: string
  name: string
  date: string
  weeksOut: number
  location: string
  type: string
  distances: string
  why: string
  friendsGoing: string[]
  trainingGroupId?: string
  local: boolean
}

export const events: RaceEvent[] = [
  {
    id: 'nyc-tri', name: 'NYC Triathlon', date: 'Jul 19, 2027', weeksOut: 33, location: 'Hudson River & Central Park', type: 'Olympic triathlon',
    distances: '0.9 mi swim · 25 mi bike · 6.2 mi run', why: 'Swim with the current down the Hudson and finish in Central Park. The hometown race.',
    friendsGoing: ['sam', 'maya', 'ana'], trainingGroupId: 'slope-crew', local: true,
  },
  {
    id: 'lake-placid-703', name: 'Lake Placid 70.3', date: 'Jun 13, 2027', weeksOut: 28, location: 'Lake Placid, NY', type: 'Half Ironman',
    distances: '1.2 mi swim · 56 mi bike · 13.1 mi run', why: 'A classic first 70.3: calm lake swim, Adirondack climbs, and a 5-hour drive from the city.',
    friendsGoing: ['luca', 'dani'], trainingGroupId: 'hudson-703', local: false,
  },
  {
    id: 'brooklyn-half', name: 'Brooklyn Half', date: 'May 15, 2027', weeksOut: 24, location: 'Brooklyn Museum to Coney Island', type: 'Half marathon',
    distances: '13.1 mi run', why: 'The biggest half in the country. A great early-season test before tri season.',
    friendsGoing: ['maya', 'jordan', 'priya', 'theo'], trainingGroupId: 'bridge-runners', local: true,
  },
  {
    id: 'harlem-5k', name: 'Harlem Holiday 5K', date: 'Dec 13, 2026', weeksOut: 2, location: 'Central Park North', type: '5K run',
    distances: '3.1 mi run', why: 'Low-key and close to home. Run it with your crew and go for a PR.',
    friendsGoing: ['jordan', 'sam'], trainingGroupId: 'harlem-run', local: true,
  },
  {
    id: 'aquabike', name: 'Rockaway Aquabike', date: 'Sep 12, 2027', weeksOut: 41, location: 'Rockaway Beach', type: 'Swim + bike',
    distances: '1 mi swim · 20 mi bike', why: 'An end-of-summer ocean swim followed by a flat, fast ride along the beach.',
    friendsGoing: ['priya'], local: true,
  },
]

export interface Spot {
  id: string
  name: string
  kind: 'Pool' | 'Open water' | 'Track' | 'Loop' | 'Climb'
  detail: string
  x: number
  y: number
}

export const spots: Spot[] = [
  { id: 'asphalt', name: 'Asphalt Green', kind: 'Pool', detail: '50 m pool · lap swim 6–9 AM', x: 52, y: 30 },
  { id: 'metro', name: 'Metropolitan Pool', kind: 'Pool', detail: '25 yd · Brooklyn · lap lanes all day', x: 64, y: 62 },
  { id: 'brighton', name: 'Brighton Beach', kind: 'Open water', detail: 'Ocean swims · lifeguards May to Sep', x: 60, y: 92 },
  { id: 'cp-loop', name: 'Central Park loop', kind: 'Loop', detail: '6.1 mi · car-free · rolling hills', x: 46, y: 26 },
  { id: 'pp-loop', name: 'Prospect Park loop', kind: 'Loop', detail: '3.35 mi · one big hill', x: 56, y: 76 },
  { id: 'icahn', name: 'Icahn Stadium track', kind: 'Track', detail: '400 m · Randall’s Island · open evenings', x: 58, y: 20 },
]

export interface ChatMessage {
  id: string
  from: string
  text: string
  time: string
}

export const chats: Record<string, ChatMessage[]> = {
  'bridge-runners': [
    { id: 'c1', from: 'maya', text: 'At the track! Wearing the orange vest.', time: '6:22 PM' },
    { id: 'c2', from: 'ana', text: 'Running 3 min late, start without me and I’ll catch the 9:30 group.', time: '6:27 PM' },
    { id: 'c3', from: 'theo', text: 'Wind is wild on the bridge tonight, tuck in behind someone 😅', time: '6:41 PM' },
  ],
  'hudson-703': [
    { id: 'c1', from: 'luca', text: 'Saturday brick is on. 40 out and back, then the run from 72nd.', time: '2:10 PM' },
    { id: 'c2', from: 'dani', text: 'Bringing extra gels. Who’s doing the swim tonight?', time: '4:55 PM' },
  ],
  'harlem-run': [
    { id: 'c1', from: 'jordan', text: '8 repeats today. Rep 3 is done, come join for the back half!', time: '6:19 PM' },
  ],
  'slope-crew': [
    { id: 'c1', from: 'sam', text: 'Pizza after Tuesday’s loop? I found a spot on 7th Ave.', time: '11:02 AM' },
  ],
}

export interface Comment {
  id: string
  from: string
  text: string
}

export interface Post {
  id: string
  from: string
  minutesAgo: number
  text: string
  sport?: Sport
  stats?: { label: string; value: string }[]
  groupId?: string
  kudos: string[]
  comments: Comment[]
  audience: 'friends' | 'clubs' | 'city'
}

export const seedPosts: Post[] = [
  {
    id: 'p1', from: 'maya', minutesAgo: 34, audience: 'friends', sport: 'run', groupId: 'bridge-runners',
    text: 'First bridge loop since my calf strain and it felt amazing. Thank you to whoever yelled "looking strong" at mile 4 😂',
    stats: [{ label: 'Distance', value: '5.2 mi' }, { label: 'Pace', value: '9:12 /mi' }, { label: 'Elev', value: '210 ft' }],
    kudos: ['ana', 'sam', 'theo'], comments: [{ id: 'k1', from: 'ana', text: 'That was me! Welcome back 🙌' }],
  },
  {
    id: 'p2', from: 'luca', minutesAgo: 180, audience: 'clubs', sport: 'bike', groupId: 'hudson-703',
    text: 'Week 6 of the 70.3 build. Did the River Road out-and-back with Dani, who absolutely dropped me on the climb.',
    stats: [{ label: 'Distance', value: '42.8 mi' }, { label: 'Speed', value: '17.9 mph' }, { label: 'Elev', value: '2,140 ft' }],
    kudos: ['dani', 'jordan'], comments: [{ id: 'k1', from: 'dani', text: 'Next week you lead 😈' }],
  },
  {
    id: 'p3', from: 'priya', minutesAgo: 300, audience: 'friends', sport: 'swim',
    text: 'Pool set done before work. 10 x 100 on 1:50, trying to get my swim ready for NYC Tri. Who else is signing up?',
    stats: [{ label: 'Distance', value: '2,500 yd' }, { label: 'Pace', value: '1:48 /100yd' }],
    kudos: ['maya'], comments: [],
  },
  {
    id: 'p4', from: 'jordan', minutesAgo: 1440, audience: 'city', sport: 'run', groupId: 'harlem-run',
    text: 'Harlem Holiday 5K is in 2 weeks. Our crew is running together in holiday sweaters. Come join us, all paces welcome!',
    kudos: ['sam', 'priya', 'luca', 'theo'], comments: [{ id: 'k1', from: 'sam', text: 'Already got the sweater.' }],
  },
]

export interface Wearable {
  id: string
  name: string
  color: string
  note: string
}

export const wearables: Wearable[] = [
  { id: 'garmin', name: 'Garmin', color: '#111827', note: 'Workouts, HR, power' },
  { id: 'apple', name: 'Apple Watch', color: '#111827', note: 'Workouts, HR, rings' },
  { id: 'strava', name: 'Strava', color: '#FC4C02', note: 'Import past activities' },
  { id: 'whoop', name: 'Whoop', color: '#1F2937', note: 'Recovery and strain' },
  { id: 'fitbit', name: 'Fitbit', color: '#0B8A8F', note: 'Sleep, steps, HR' },
  { id: 'peloton', name: 'Peloton', color: '#DF1C2F', note: 'Indoor rides and runs' },
]

export const funnelSteps = [
  { id: 'connect', label: 'Connect a watch or app', hint: 'So your workouts log themselves' },
  { id: 'workout1', label: 'Finish your first workout', hint: 'Solo or with a group, it counts' },
  { id: 'share', label: 'Share it with your crew', hint: 'Post it to the feed' },
  { id: 'comment', label: 'Cheer on a friend', hint: 'Leave a comment on someone’s post' },
  { id: 'workout2', label: 'Finish your second workout', hint: 'Two in a week is a habit' },
] as const

export type FunnelStepId = (typeof funnelSteps)[number]['id']
