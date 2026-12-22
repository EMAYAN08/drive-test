export type Level = "critical" | "essential" | "caution" | "note";

export type Cat =
  | "watch"
  | "moves"
  | "park"
  | "rules"
  | "signals"
  | "tactics"
  | "gdl"
  | "halifax"
  | "toronto"
  | "day";

export type Visual =
  | "hill"
  | "parallel"
  | "roundabout"
  | "lines"
  | "lights"
  | "hands"
  | "bus"
  | "distances"
  | "seconds"
  | "merge"
  | "parktypes"
  | "angle"
  | "stall"
  | "parkban"
  | "parkcmp"
  | "speeds"
  | "blindspot"
  | "row"
  | "allway"
  | "cyclist"
  | "moveover"
  | "highbeam"
  | "threepoint"
  | "winter"
  | "steering"
  | "truck"
  | "markings"
  | "impaired"
  | "cockpit"
  | "streetcar"
  | "hov400"
  | "pxo";

export type Card = {
  id: string;
  title: string;
  level: Level;
  cat: Cat;
  lede: string;
  bullets?: string[];
  visual?: Visual;
  source: "handbook" | "booking" | "local";
};

export type StudyFilterId = Cat | "all" | "saved";

export const studyCategories: { id: StudyFilterId; label: string }[] = [
  { id: "all", label: "All Topics" },
  { id: "saved", label: "Saved" },
  { id: "watch", label: "Examiner" },
  { id: "moves", label: "Moves" },
  { id: "park", label: "Parking" },
  { id: "rules", label: "Rules" },
  { id: "signals", label: "Signals" },
  { id: "tactics", label: "Winter & Tactics" },
  { id: "gdl", label: "Demerits & GDL" },
  { id: "halifax", label: "Halifax" },
  { id: "day", label: "Test Day" },
];

export const levelLabel: Record<Level, string> = {
  critical: "Critical",
  essential: "Essential",
  caution: "Caution",
  note: "Reference",
};

export const cards: Card[] = [
  // ================= EXAMINER & SCORING =================
  {
    id: "autofail",
    title: "Automatic fail triggers",
    level: "critical",
    cat: "watch",
    lede: "You can drive smoothly for 28 minutes and still fail on a single dangerous action. Examiners end or fail tests immediately for these faults.",
    bullets: [
      "Running a red light, amber light you safely could stop for, or rolling through a stop sign.",
      "Speeding in an active 30 km/h school zone or exceeding posted limits consistently.",
      "Failing to yield to a pedestrian in a marked or unmarked crosswalk.",
      "Examiner has to verbally intervene or grab the wheel to prevent a collision.",
      "Mounting a curb during a turn or parking maneuver, or crossing into an oncoming lane.",
      "Failing to stop for a school bus with flashing red lights or ignoring a crossing guard.",
    ],
    source: "handbook",
  },
  {
    id: "score",
    title: "What the examiner scores (9 categories)",
    level: "essential",
    cat: "watch",
    lede: "The 2026 Nova Scotia Driver’s Handbook lists exactly nine evaluated areas. Every point deducted comes from one of these.",
    bullets: [
      "Vehicle control while starting, stopping, steering, turning, and parking.",
      "Observation: mirror checks every 5–8 seconds, visible shoulder checks, scanning ahead.",
      "Response to traffic signs, lane markings, signals, and changing hazards.",
      "Space management and lane positioning (staying centred, leaving buffers).",
      "Safe, smooth lane changes and merges without cutting anyone off.",
      "Following distance (2-second minimum) and safe stopping gap behind vehicles.",
      "Communication: timely signals, brake lights, horn only when needed, eye contact.",
      "Right-of-way judgement at intersections, roundabouts, and driveways.",
      "Speed control matched to both posted signs and road/weather conditions.",
    ],
    source: "handbook",
  },
  {
    id: "mspsl",
    title: "MSPSL & exaggerated head checks",
    level: "critical",
    cat: "watch",
    lede: "Mirrors miss the two wedges beside your rear doors. Before any lateral move, run MSPSL: Mirror → Signal → Position → Shoulder Check → Look & Move.",
    bullets: [
      "Make shoulder checks unmistakable: turn your chin toward your shoulder so the examiner sees your head move.",
      "Check your rear-view mirror every 5–8 seconds, before braking, and after every turn.",
      "Always shoulder-check before leaving a curb, changing lanes, turning across a bike lane, or merging.",
      "Never rely on blind-spot indicator lights or backup cameras as a substitute for turning your head.",
    ],
    visual: "blindspot",
    source: "handbook",
  },
  {
    id: "steering",
    title: "9-and-3 steering & push-pull turns",
    level: "essential",
    cat: "watch",
    lede: "Keep both hands on the wheel at 9 and 3 o’clock. It gives maximum stability and keeps your forearms clear of the steering-wheel airbag.",
    bullets: [
      "Use push-pull (hand-to-hand) steering for gentle curves and lane changes so your arms never cross the airbag.",
      "Use controlled hand-over-hand steering for tight 90° turns and parallel parking, then let the wheel feed smoothly back — never let it spin freely.",
      "Do not palm the wheel with one hand or rest your arm on the windowsill during the test.",
    ],
    visual: "steering",
    source: "handbook",
  },
  {
    id: "fail-stop",
    title: "A stop is a complete stop",
    level: "critical",
    cat: "watch",
    lede: "Stop signs and red lights mean zero wheel movement. Feel the car settle back on its suspension before you look and roll forward.",
    bullets: [
      "Stop behind the painted stop line, or behind the near crosswalk line.",
      "No line and no painted crosswalk: stop back behind the intersecting curb/sidewalk line (leave ~1.5 m clearance — do not nose into the unmarked crosswalk).",
      "If parked cars or bushes block your view, stop legally first, then creep forward slowly for a second stop where you can see.",
    ],
    source: "handbook",
  },
  {
    id: "fail-school",
    title: "School zones: 30 km/h when children are out",
    level: "critical",
    cat: "watch",
    lede: "When entering from a 50 km/h road, if any child is outdoors on the road, sidewalk, or within 30 metres of the road, the limit is 30 km/h — any hour, any day, including weekends.",
    bullets: [
      "A playground or soccer field beside the school after 5 p.m. or on Saturday still counts.",
      "If the road leading into the school area was posted above 50 km/h, the school-area limit is 50 km/h (not 30).",
      "Recognize the fluorescent yellow-green pentagon with two walking children well before you reach it.",
    ],
    source: "handbook",
  },
  {
    id: "fail-people",
    title: "Pedestrians always have priority",
    level: "critical",
    cat: "watch",
    lede: "Every intersection has a crosswalk, whether painted or not. Stop and wait until the pedestrian has cleared your lane — and never pass a vehicle stopped for a crosswalk.",
    bullets: [
      "On a green light, pedestrians already in the crosswalk finish crossing before you turn.",
      "On a right turn, hug the right edge (after checking for cyclists) so nobody squeezes between you and the curb.",
      "A crossing guard’s stop paddle is law; ignoring it triggers demerit points and an instant fail.",
      "Exiting a driveway or lot: come to a full stop BEFORE the sidewalk, yield to pedestrians, then edge out for traffic.",
    ],
    source: "handbook",
  },
  {
    id: "lane-turn",
    title: "Finish in the matching lane",
    level: "essential",
    cat: "watch",
    lede: "Choose the right lane before the intersection and never change lanes inside it. Turn into the nearest matching lane on the new road.",
    bullets: [
      "Left turn: enter the leftmost lane going your direction. Right turn: enter the curb lane.",
      "Dual turn lanes: follow the painted dotted guide line all the way through.",
      "Keep your front wheels straight while waiting to turn left — if rear-ended, you will not be shoved into oncoming cars.",
      "Slow down before the turn; accelerate gently as you straighten out.",
    ],
    source: "handbook",
  },
  {
    id: "quiet",
    title: "Drive calmly; don’t narrate",
    level: "note",
    cat: "watch",
    lede: "Examiners give clear, early instructions and score silently. Don’t make small talk or ask how you’re doing mid-test — save questions for the debrief.",
    bullets: [
      "If you didn’t hear an instruction, calmly ask “Could you repeat that?” rather than guessing.",
      "If you miss a turn safely, keep going legally — the examiner will simply redirect you.",
    ],
    source: "handbook",
  },

  // ================= MOVES & MANEUVERS =================
  {
    id: "round",
    title: "Roundabouts & rotaries (all exits + edge cases)",
    level: "critical",
    cat: "moves",
    lede: "Traffic already circulating inside the roundabout always has right-of-way. Travel counter-clockwise, yield to BOTH lanes on multi-lane circles, never stop inside, and always signal right to exit.",
    bullets: [
      "Slow early to 30–40 km/h and pick your lane from overhead/pavement arrows BEFORE entering — never change lanes inside.",
      "1st exit (right): right lane, signal right on approach. 2nd exit (straight): follow lane arrows, signal right past 1st exit. 3rd exit (left): inner/left lane, signal right past 2nd exit + shoulder-check.",
      "Edge — Missed exit: NEVER brake or swerve across a lane. Calmly loop 360° around the inner lane and exit on the next pass.",
      "Edge — Pedestrians: yield at BOTH entry and exit crosswalks; watch for walkers stepping out as you steer off the circle.",
      "Edge — Emergency vehicle: if already inside the circle, do NOT stop inside — take your exit first, then pull right and stop past the exit.",
    ],
    visual: "roundabout",
    source: "handbook",
  },
  {
    id: "merge",
    title: "100-series highway merges & exits",
    level: "essential",
    cat: "moves",
    lede: "Use the entire acceleration lane to match highway speed (100–110 km/h). Entering a 100 km/h highway at 60 km/h forces traffic to brake and loses major points.",
    bullets: [
      "Check mirrors early on the ramp, pick your target gap, signal, shoulder-check, and blend smoothly without crossing the solid gore stripes.",
      "Highway traffic has priority; never stop at the end of a ramp unless there is genuinely no gap.",
      "Exiting: signal early, move into the deceleration lane at highway speed, and do your braking on the off-ramp — not in the main travel lane.",
    ],
    visual: "merge",
    source: "handbook",
  },
  {
    id: "threepoint",
    title: "3-point turns & U-turn rules",
    level: "essential",
    cat: "moves",
    lede: "When turning around on a narrow residential street, use a crisp, controlled 3-point turn with full 360° scans before every gear change.",
    bullets: [
      "Pull close to the right curb, stop, signal left, check mirrors + left shoulder + oncoming traffic.",
      "Turn steering wheel full left and creep across to the opposite curb; stop before touching it.",
      "Shift to Reverse, look over your right shoulder and rear window, turn wheel full right, and back smoothly to clear the far curb.",
      "Shift to Drive, straighten into the right lane, and cancel your signal.",
      "U-turns are ILLEGAL on hills, curves, wherever you cannot see at least 150 metres in either direction, in school zones, at intersections where prohibited, or wherever a No U-Turn sign is posted.",
    ],
    visual: "threepoint",
    source: "handbook",
  },
  {
    id: "intersections",
    title: "Intersection mastery & passing prohibitions",
    level: "essential",
    cat: "moves",
    lede: "Scan Left → Right → Left before entering every intersection and know where overtaking is strictly prohibited by law.",
    bullets: [
      "Stale green light: a light that has been green for a long time may change — cover the brake and identify your safe point of no return.",
      "One-way street turns: left turn from the far-left lane into the far-left lane; right turn from the curb lane into the curb lane.",
      "Passing is ILLEGAL on hill crests, blind curves, bridges, viaducts, tunnels, within 30 m of a railway crossing, at intersections, or beside a vehicle stopped for a crosswalk.",
      "When being passed: hold a steady speed or ease off slightly and stay right — never accelerate to block the passer.",
    ],
    source: "handbook",
  },
  {
    id: "trucks",
    title: "Large trucks, motorcycles & slow vehicles",
    level: "essential",
    cat: "moves",
    lede: "Transport trucks weigh 30× more than a passenger car, have four massive blind spots (‘No-Zones’), and swing wide on turns. If you cannot see the driver’s face in their side mirror, they cannot see you.",
    bullets: [
      "4 truck No-Zones: directly in front (up to 6 m), directly behind (~60 m on highways), along the left side, and a HUGE blind spot down the entire right side.",
      "Wide right turns (off-tracking): trucks often swing left briefly before turning right — never squeeze between a turning truck and the right curb.",
      "Give trucks ≥60 m following space on highways and never cut back into their front lane until you see their full headlights in your centre mirror.",
      "Motorcycles: entitled to a full lane, stop faster than cars, and vanish behind A-pillars during left turns — check twice before turning or merging.",
      "Slow-moving vehicles (orange triangle emblem, ≤40 km/h): approach slowly from far back and pass only when completely clear.",
    ],
    visual: "truck",
    source: "handbook",
  },
  {
    id: "curb",
    title: "Leaving the curb & backing up",
    level: "essential",
    cat: "moves",
    lede: "Leaving the curb is often the first scored move of the exam. Signal, scan mirrors, shoulder-check your blind spot, and yield to approaching vehicles.",
    bullets: [
      "Backing up: look over your right shoulder through the rear window — cameras and mirrors are secondary aids only.",
      "Keep your seat belt buckled while reversing during the road exam (verify any 2026 TSA wording if briefly shifting torso; staying buckled while turning your shoulders is safest on tests).",
      "Watch your front fender swing during any tight backing maneuver.",
    ],
    source: "handbook",
  },
  {
    id: "lane",
    title: "Lane discipline & passing",
    level: "essential",
    cat: "moves",
    lede: "On multi-lane roads, keep right except to pass, turn left, or clear a merging lane. Signalling shows intent — it never grants right-of-way.",
    bullets: [
      "Before returning to the right lane after passing, wait until you see BOTH headlights of the passed vehicle in your interior rear-view mirror.",
      "Never pass on the right using a gravel shoulder or bicycle lane.",
      "Maintain steady speed during a lane change — don’t abruptly slow down as you drift over.",
    ],
    source: "handbook",
  },

  // ================= PARKING =================
  {
    id: "parallel",
    title: "Parallel parking (step-by-step)",
    level: "critical",
    cat: "park",
    lede: "Under the 2026 Traffic Safety Act, curbside tires must finish within 30 cm of the right curb (aim for 15–30 cm tidy). One calm correction beats hitting the curb.",
    bullets: [
      "Step 1: Signal right, stop parallel ~1 metre beside the lead car with rear bumpers aligned.",
      "Step 2: 360° scan, turn wheel sharp right, reverse slowly to a ~45° angle until your rear window aligns with the rear curb corner.",
      "Step 3: Straighten wheels and reverse straight until your front bumper clears the lead car’s rear bumper.",
      "Step 4: Turn wheel sharp left, swing smoothly parallel to the curb, straighten wheels, centre in the space.",
      "Finish: Parking brake ON first, shift to Park, engine off (if requested), and check mirrors/shoulder before opening the door.",
    ],
    visual: "parallel",
    source: "handbook",
  },
  {
    id: "hill",
    title: "Hill parking: which way wheels turn",
    level: "critical",
    cat: "park",
    lede: "Angle your front wheels so that if the brakes ever fail, the vehicle catches the curb or rolls harmlessly off the roadway — never into traffic.",
    bullets: [
      "Downhill (with OR without a curb): turn front wheels RIGHT (toward the curb/edge).",
      "Uphill WITH a curb: turn front wheels LEFT (away from curb) and let the back of the right front tire rest gently against the curb.",
      "Uphill WITHOUT a curb: turn front wheels RIGHT (off the road onto the shoulder).",
      "Manual transmission: shift into Reverse facing downhill, or 1st gear facing uphill. Always set the parking brake firmly.",
    ],
    visual: "hill",
    source: "handbook",
  },
  {
    id: "park-types",
    title: "Four parks examiners test",
    level: "essential",
    cat: "park",
    lede: "Every park starts with a signal and scan, and ends straight, centred, within 30 cm of the curb, parking brake set, and gear in Park.",
    bullets: [
      "Parallel: right curb, ≤ 30 cm gap, clear of both adjacent vehicles.",
      "Angle (diagonal): approach 1.5 m out, turn smoothly into the stall, back out cautiously watching front swing.",
      "90-degree stall: nose-in or back-in centred squarely between painted lines.",
      "Hill park: front wheels turned properly for slope and curb presence.",
    ],
    visual: "parktypes",
    source: "handbook",
  },
  {
    id: "angle",
    title: "Angle parking",
    level: "essential",
    cat: "park",
    lede: "Common on wide town streets and shopping lots. Approach parallel at least 1.5 metres out so you enter smoothly in one sweep.",
    bullets: [
      "Signal and slow early. Begin turning right as your front bumper reaches the near side of the stall.",
      "Straighten the wheel and stop cleanly centred, short of the curb or line.",
      "Leaving: reverse slowly straight back until your front bumper clears the adjacent cars before turning the wheel — watch the front swing.",
    ],
    visual: "angle",
    source: "handbook",
  },
  {
    id: "stall",
    title: "90-degree stalls (nose-in & back-in)",
    level: "essential",
    cat: "park",
    lede: "Centre the vehicle evenly between both lines with straight wheels and bumpers clear of the back line. Follow the examiner’s exact instruction (“pull in” vs “back in”).",
    bullets: [
      "Nose-in: stay wide in the aisle, start turning as the near stall line aligns with your side mirror, then straighten.",
      "Back-in: pull ~1–2 stalls past, signal, 360° scan, reverse watching both side mirrors and over your shoulder.",
      "If you end up on a painted line, calmly signal, pull out slightly, and straighten rather than leaving it crooked.",
    ],
    visual: "stall",
    source: "handbook",
  },
  {
    id: "parkcmp",
    title: "No Parking vs No Stopping vs Accessible",
    level: "critical",
    cat: "park",
    lede: "They look similar at 50 km/h, but stopping to drop someone off in a No Stopping zone is illegal and an immediate test deduction.",
    bullets: [
      "No Parking (slashed P): you may stop briefly only to load or unload passengers/goods while staying with the vehicle.",
      "No Stopping (slashed red octagon): do NOT stop at all, except to obey traffic controls, a police officer, or avoid a crash.",
      "Accessible stall (blue wheelchair sign): illegal to stop or park without a valid provincial permit displayed on the dash.",
      "Yellow curbs, fire lanes, and signed bus zones are treated as No Stopping.",
    ],
    visual: "parkcmp",
    source: "handbook",
  },
  {
    id: "parkwhere",
    title: "No-stopping distances (even without signs)",
    level: "essential",
    cat: "park",
    lede: "Statutory bans apply everywhere in Nova Scotia whether or not a sign is posted. Memorize these exact distances for the written exam.",
    bullets: [
      "5 metres: from a fire hydrant, crosswalk, or fire-station driveway.",
      "7.5 metres: from an intersection corner.",
      "10 metres: from a stop sign, yield sign, traffic signal, or flashing beacon.",
      "15 metres: from the nearest rail of a railway crossing.",
      "2026 TSA curb limits: cars/trucks ≤30 cm from the curb; motorcycles ≤15 cm from the curb.",
      "Also banned: in front of a community mailbox (unless picking up/delivering mail), on or alongside a median, on sidewalks, in front of driveways, double-parked, or on hill crests/curves with blocked sightlines.",
    ],
    visual: "parkban",
    source: "handbook",
  },

  // ================= RULES & RIGHT OF WAY =================
  {
    id: "row",
    title: "Right-of-way: uncontrolled, T-junctions & left turns",
    level: "critical",
    cat: "rules",
    lede: "When signs aren’t present, right-of-way follows strict predictable rules — never wave another driver across a lane.",
    bullets: [
      "Uncontrolled intersection: slow down and yield to the vehicle arriving from your RIGHT.",
      "T-intersection: vehicles on the terminating road yield to all through-road traffic.",
      "Left turns: yield to all oncoming traffic close enough to be a hazard and all crosswalk pedestrians; keep front wheels straight while waiting.",
      "Exiting a driveway, alley, or parking lot: come to a full stop before the sidewalk and yield to all pedestrians and roadway traffic.",
    ],
    visual: "row",
    source: "handbook",
  },
  {
    id: "allwaystop",
    title: "All-way stops: turn order & tricky edge cases",
    level: "critical",
    cat: "rules",
    lede: "Come to a complete stop behind the white line or crosswalk, scan all four approaches, and move in strict predictable order.",
    bullets: [
      "Sequential arrival: first vehicle to reach a full stop goes first. Rolling stops fail the Class 5 road test.",
      "Simultaneous tie (2 cars): the driver on the left yields to the driver on the RIGHT.",
      "Facing cars arriving together: straight-through and right-turning vehicles go before a left-turning vehicle crossing their path.",
      "Edge — 4-way simultaneous deadlock: make eye contact, inch forward gently to show intent (or hold if another commits first), and clear calmly one by one.",
      "Edge — Pedestrians: a walker in a marked or unmarked crosswalk ALWAYS overrides vehicle turn order.",
      "Edge — Dark traffic lights (power out): treat the entire intersection as an all-way stop.",
    ],
    visual: "allway",
    source: "handbook",
  },
  {
    id: "speeds",
    title: "Nova Scotia speed limits by zone",
    level: "critical",
    cat: "rules",
    lede: "A posted sign is a legal maximum under ideal conditions. When no sign is posted, statutory default limits govern automatically.",
    bullets: [
      "30 km/h: school zone when children are present (if approach was 50 km/h).",
      "40 km/h: posted municipal calm-street zones (e.g., Halifax residential areas — posted, NOT a provincial statutory default).",
      "50 km/h: default urban/business/residential limit, public parks, within 30 m of railway crossings, and school zones when approach was >50 km/h.",
      "60 km/h: maximum when passing stopped emergency/tow vehicles with flashing lights (Move Over law).",
      "80 km/h: default rural highway limit when unposted.",
      "100–110 km/h: 100-series divided highways (posted). Orange work-zone speed signs override normal limits.",
    ],
    visual: "speeds",
    source: "handbook",
  },
  {
    id: "vru",
    title: "2026 TSA Vulnerable Road User (VRU) law",
    level: "critical",
    cat: "rules",
    lede: "Nova Scotia’s 2026 Traffic Safety Act introduces enhanced legal protections for vulnerable road users who have little or no physical protection in a crash.",
    bullets: [
      "Who is protected: pedestrians, road & utility workers, emergency/peace officers, cyclists, e-scooter/skateboard riders, motorcyclists, farm-tractor operators, and stopped recovery/service truck occupants.",
      "Penalties: fines DOUBLE for offences involving a VRU, and courts may suspend a driver’s licence for up to 1 year for careless or dangerous driving affecting a VRU.",
      "Always leave extra space, reduce speed near shoulders or work crews, and yield generously around intersections and driveways.",
    ],
    source: "handbook",
  },
  {
    id: "cyclist",
    title: "Cyclists, dooring offence & e-bikes (2026 TSA)",
    level: "critical",
    cat: "rules",
    lede: "Nova Scotia requires at least 1 full metre of clearance when passing a cyclist — even when they are in an unprotected painted bike lane — and you may cross a solid yellow centre line when oncoming traffic is clear.",
    bullets: [
      "No right-hook: never overtake a cyclist just to turn right across their path. Merge gently behind or yield until clear, and shoulder-check right before turning.",
      "Dooring is a 2026 statutory offence: applies to ANY oncoming traffic on EITHER side of your vehicle — stop, look, open only when safe (use the Dutch Reach!), and never leave a door open longer than necessary.",
      "Crosswalks & sidewalks: cyclists must dismount and walk bikes across crosswalks (unless a disability requires riding). Children under 14 may ride on sidewalks.",
      "E-bikes: minimum rider age is 14 years, maximum assisted speed 32 km/h, and helmets are required.",
    ],
    visual: "cyclist",
    source: "handbook",
  },
  {
    id: "transitbus",
    title: "Yield to transit buses (≤ 60 km/h)",
    level: "critical",
    cat: "rules",
    lede: "In Nova Scotia, when a public transit bus displays its Yield sign and signals left to re-enter traffic on a road posted 60 km/h or less, you MUST yield.",
    bullets: [
      "Slow smoothly and allow the bus to pull back into the travel lane safely.",
      "Do not accelerate to try to sneak past the bus once its left blinker comes on.",
      "This rule is heavily tested on Halifax Transit corridors like Barrington, Quinpool, Portland, and Sackville Drive.",
    ],
    source: "handbook",
  },
  {
    id: "moveover",
    title: "Move Over law (emergency, tow & recovery)",
    level: "critical",
    cat: "rules",
    lede: "When passing any stopped emergency vehicle, recovery/tow truck, or service vehicle displaying flashing red, blue, or amber lights on your side of the road: slow down AND move over.",
    bullets: [
      "2026 TSA update: recovery and tow trucks may now display flashing RED lights (as well as amber) while assisting roadside.",
      "Slow to 60 km/h (or the posted limit if it is already below 60 km/h).",
      "On a multi-lane road, safely change one lane farther away from the stopped vehicle.",
      "Exception: does not apply if the vehicle is on the opposite side of a divided highway with a physical median.",
      "Approaching siren/lights: pull right and stop until passed. Never follow a fire truck within 150 m.",
    ],
    visual: "moveover",
    source: "handbook",
  },
  {
    id: "bus",
    title: "School bus flashing lights",
    level: "critical",
    cat: "rules",
    lede: "Amber flashing lights warn the bus is preparing to stop — slow and prepare to halt. Red flashing lights + extended STOP arm mean STOP in BOTH directions.",
    bullets: [
      "Legal minimum: stop at least 6 metres back — NS handbook defensive recommendation is up to 20 metres (~3 car lengths) so children have full visibility to cross.",
      "Only exception: traffic travelling in the opposite direction on a divided highway separated by a physical median.",
      "Penalties are severe: 6 demerit points (instant Class 7 / 5N suspension) and heavy fines.",
    ],
    visual: "bus",
    source: "handbook",
  },
  {
    id: "lines",
    title: "Yellow divides. White separates.",
    level: "essential",
    cat: "rules",
    lede: "Yellow lines separate opposite-direction traffic. White lines separate lanes moving in the same direction (plus shoulders and bike buffers).",
    bullets: [
      "Broken yellow: passing allowed in both directions when safe.",
      "Solid + broken yellow: pass only if the broken line is on YOUR side.",
      "Double solid yellow: no passing either way (only cross to turn into a driveway or give a cyclist 1 m when completely clear).",
      "Broken white: lane changes permitted. Solid white: stay in your lane (common near intersections, bridges, and gore zones).",
    ],
    visual: "lines",
    source: "handbook",
  },
  {
    id: "twosec",
    title: "The 2-second following rule",
    level: "essential",
    cat: "rules",
    lede: "Watch the vehicle ahead pass a fixed sign or pole, then count “one-thousand-one, one-thousand-two.” If you reach the marker early, you are tailgating.",
    bullets: [
      "Double to 4–6 seconds in rain, snow, fog, dusk, or when towing.",
      "Give motorcycles extra room — they stop faster than passenger cars and their brake lights can be subtle.",
      "Stopped behind a vehicle at a red light: keep enough space to see its rear tires touching the pavement.",
    ],
    visual: "seconds",
    source: "handbook",
  },
  {
    id: "stopdist",
    title: "Total stopping distances",
    level: "essential",
    cat: "rules",
    lede: "Stopping distance = perception/reaction distance + braking distance. Doubling speed quadruples braking distance.",
    bullets: [
      "50 km/h: 63 m total (35 m reaction + 28 m braking).",
      "80 km/h: 140 m total (56 m reaction + 84 m braking).",
      "100 km/h: 205 m total (69 m reaction + 136 m braking).",
      "110 km/h: 246 m total (76 m reaction + 170 m braking). Wet roads ≈ 1.8–2× braking, packed snow ≈ 3×, and black ice up to 10× longer.",
    ],
    visual: "distances",
    source: "handbook",
  },
  {
    id: "rail",
    title: "Railway crossings",
    level: "critical",
    cat: "rules",
    lede: "A Canadian crossbuck (blank white X with red border) marks the actual tracks. Slow to 50 km/h within 30 m if unposted, look both ways, and listen.",
    bullets: [
      "Flashing red lights or lowered gates: stop at least 5 m from the nearest rail; never weave around gates.",
      "Never enter a crossing unless traffic ahead leaves enough space to clear the tracks completely.",
      "After one train passes, verify a second train isn’t approaching on an adjacent track.",
      "If your vehicle stalls on tracks, get everyone out immediately and walk away at a 45° angle toward the oncoming train direction.",
    ],
    source: "handbook",
  },
  {
    id: "highbeam",
    title: "High beams, night & fog lighting",
    level: "essential",
    cat: "rules",
    lede: "Turn on full headlights (not just Daytime Running Lights — DRLs leave your rear tail lights DARK) from 30 minutes after sunset to 30 minutes before sunrise, or whenever visibility drops below 150 m.",
    bullets: [
      "Dim high beams at least 150 metres before an oncoming vehicle.",
      "Dim high beams at least 60 metres when following behind another vehicle.",
      "In dense Atlantic fog or heavy snow, use LOW beams (and fog lights if equipped) — high beams reflect off droplets and blind you.",
    ],
    visual: "highbeam",
    source: "handbook",
  },
  {
    id: "distracted",
    title: "Zero hand-held devices (distracted driving)",
    level: "critical",
    cat: "rules",
    lede: "In Nova Scotia, it is illegal to hold, type, scroll, or view a hand-held phone or screen while driving — even while stopped at a red light or in traffic.",
    bullets: [
      "Penalty: 4 demerit points + steep fines. On a Class 7 learner’s licence, 4 points equals an immediate 6-month suspension.",
      "Set your GPS and music before shifting out of Park. Use Do Not Disturb While Driving.",
      "During the road test, turn your phone completely silent and stow it out of sight.",
    ],
    source: "handbook",
  },
  {
    id: "impaired",
    title: "Impaired driving: alcohol, cannabis, drugs & fatigue",
    level: "critical",
    cat: "rules",
    lede: "Driving impaired by alcohol, cannabis (THC), medications, or extreme fatigue is one of the leading causes of fatal crashes in Nova Scotia. Mandatory Alcohol Screening applies at any lawful traffic stop.",
    bullets: [
      "0.00% BAC & zero drugs: strictly mandatory for ALL Class 7, Class 5N, and Class 5R drivers.",
      "Warn range (0.05%–0.079% BAC): immediate roadside suspension — 7 days (1st), 15 days (2nd), 30 days (3rd+) within 10 years.",
      "Criminal Code (≥0.08% BAC or fail/refuse breath, oral-fluid, or sobriety test): immediate 90-day licence suspension, vehicle seizure, ignition interlock, plus conviction suspension of 1 yr (1st), 3 yrs (2nd), or 10 yrs (3rd+).",
      "Cannabis, prescription sedatives & cold meds impair reaction time — read warning labels. Combining alcohol and cannabis multiplies impairment.",
      "Fatigue: pull off and rest every 150–200 km or every 2 hours; loud music or open windows do not cure drowsiness.",
    ],
    visual: "impaired",
    source: "handbook",
  },
  {
    id: "workzones",
    title: "Work zones, cone tapers & flaggers",
    level: "critical",
    cat: "rules",
    lede: "Temporary orange signs, cones, and traffic control persons protect Vulnerable Road Users — fines DOUBLE in construction zones whether or not workers are standing in the lane.",
    bullets: [
      "Obey orange temporary speed limits and lane markings even if they contradict normal painted lines.",
      "Merge smoothly before the orange cone taper narrows into a buffer zone — never race past stopped cars to cut in at the last cone.",
      "A flagger’s STOP/SLOW paddle legally overrides traffic lights and permanent signs. Make eye contact and wait for their hand signal.",
    ],
    source: "handbook",
  },
  {
    id: "childseats",
    title: "Seat belts & child restraints (2026 TSA · Oct 19)",
    level: "essential",
    cat: "rules",
    lede: "Effective October 19, 2026 under the Traffic Safety Act (replacing the Motor Vehicle Act), the driver is legally responsible for ensuring every passenger under 16 is properly secured.",
    bullets: [
      "Rear-facing infant/convertible seat: mandatory until at least age 2 AND at least 10 kg (22 lb) (or longer if seat limits allow).",
      "Forward-facing 5-point harness seat: from age 2 & 10 kg until at least age 4 AND at least 18 kg (40 lb), using the top tether strap.",
      "Booster seat: mandatory for children age 4 to under 9, weighing at least 18 kg (40 lb), AND under 145 cm (4’9”) tall.",
      "Safety rules: children under 12 are advised to sit in the back seat away from active airbags; no child under 9 or under 18 kg may ride on a motorcycle.",
      "2026 update: taxi and rideshare drivers are NO longer exempt from wearing seat belts.",
    ],
    source: "handbook",
  },

  // ================= SIGNALS =================
  {
    id: "signals",
    title: "Traffic signals & turning on red",
    level: "essential",
    cat: "signals",
    lede: "Traffic lights always run RED top, AMBER middle, GREEN bottom. Green means proceed ONLY after the intersection and crosswalk are clear.",
    bullets: [
      "Amber: stop safely before the line. Only proceed if stopping suddenly would be unsafe — never accelerate to beat a red.",
      "Right on red: legal after a FULL stop, yielding to pedestrians and cross traffic, unless a No Right Turn on Red sign is posted.",
      "Left on red: ILLEGAL everywhere except turning from a one-way street onto another one-way street.",
      "Green arrow: protected movement in that arrow’s direction.",
    ],
    visual: "lights",
    source: "handbook",
  },
  {
    id: "flash",
    title: "NS flashing green & overhead lane controls",
    level: "critical",
    cat: "signals",
    lede: "Nova Scotia’s flashing green is a PROTECTED ADVANCE GREEN: opposing traffic has a RED light, so you may turn left, go straight, or turn right without oncoming cars.",
    bullets: [
      "Watch closely — drivers from British Columbia often mistake NS flashing green for a pedestrian-controlled light. In NS it is an advance phase!",
      "Still check for pedestrians and red-light runners before turning left.",
      "Flashing red: treat identically to a STOP sign. Flashing amber: slow down and proceed with caution.",
      "Overhead Red X: lane is CLOSED to your direction (Macdonald Bridge / Chebucto Rd). Green ↓: lane is OPEN to your direction.",
    ],
    source: "handbook",
  },
  {
    id: "special-markings",
    title: "Specialized markings: two-way turn, HOV & bike box",
    level: "essential",
    cat: "signals",
    lede: "Modern Halifax and Nova Scotia corridors use painted lane controls that override normal habits — read the pavement arrows before entering.",
    bullets: [
      "Two-way left-turn centre lane (solid outer + broken inner yellow lines): shared for LEFT turns only (never through driving or passing). Enter close to your turn and yield to oncoming turners.",
      "White diamond ◇ reserved lane: restricted to public transit buses, HOV carpools, or taxis during posted hours.",
      "Green Bike Box: stop BEHIND the white bar ahead of the green box at red lights so cyclists can position safely in front of turning cars.",
      "Shark’s-teeth yield line: row of white triangles pointing toward you — yield to cross/circulating traffic (common at roundabouts and yield ramps).",
    ],
    visual: "markings",
    source: "handbook",
  },

  // ================= WINTER & CANADIAN TACTICS =================
  {
    id: "sipde",
    title: "SIPDE & Canadian defensive driving",
    level: "essential",
    cat: "tactics",
    lede: "Great Canadian drivers anticipate mistakes before they happen using SIPDE: Search, Identify, Predict, Decide, Execute.",
    bullets: [
      "Aim high: scan 12–15 seconds ahead in the city (1–2 blocks) and to the horizon on highways so stops and lane shifts are smooth.",
      "Keep your eyes moving: sweep ahead → mirrors → gauges → shoulders every few seconds; never stare fixedly at the bumper ahead.",
      "Leave yourself an out: avoid driving side-by-side in another car’s blind spot or beside transport trucks.",
      "Don’t be “polite-dangerous”: follow right-of-way rules instead of waving pedestrians or left-turners across multi-lane traffic.",
    ],
    source: "handbook",
  },
  {
    id: "winter",
    title: "Canadian winter: black ice, ABS & skid recovery",
    level: "critical",
    cat: "tactics",
    lede: "Nova Scotia freeze-thaw cycles create invisible black ice — especially on bridge decks, overpasses, and shaded curves where air chills the pavement from underneath.",
    bullets: [
      "ABS braking: press the brake pedal FIRMLY and HOLD steady (ignore pulsing/noise) while steering around the hazard. Never pump ABS brakes.",
      "Skid recovery: ease off the gas immediately, avoid slamming brakes, look where you want to go, and steer smoothly in that direction.",
      "Clear snow and ice from your entire roof, hood, headlights, tail lights, and every window before driving — flying roof snow is illegal.",
      "Double following space to 4–6+ seconds, brake gently in straight lines before turns, and check 511 Nova Scotia before winter trips.",
    ],
    visual: "winter",
    source: "handbook",
  },
  {
    id: "weather-wildlife",
    title: "Hydroplaning, Atlantic fog & moose/deer",
    level: "caution",
    cat: "tactics",
    lede: "Coastal rain, sudden sea fog, and rural deer/moose crossings are everyday Maritime hazards.",
    bullets: [
      "Hydroplaning: tires ride on a film of standing water. Ease gently off the accelerator and hold the wheel straight until grip returns — do NOT slam the brakes.",
      "Fog: slow down to match visibility, switch to LOW beams (never high beams), and watch the right edge line as a guide.",
      "Deer & moose: most active at dawn and dusk (especially autumn). Scan ditches, slow down, and brake straight in your lane — swerving into oncoming traffic or ditches causes worse crashes.",
      "Remember: deer rarely travel alone. If one crosses, expect a second or third right behind it.",
    ],
    source: "handbook",
  },
  {
    id: "emergencies",
    title: "Driving emergencies & collision legal duties",
    level: "critical",
    cat: "tactics",
    lede: "Knowing how to react in the first 2 seconds of a mechanical failure — and your exact legal duties after a collision — saves lives and protects your licence.",
    bullets: [
      "Tire blowout: grip the wheel firmly, ease off the gas (do NOT slam brakes), steer straight until speed drops, signal, and coast onto the shoulder.",
      "Brake failure: pump the brake pedal rapidly to rebuild pressure, downshift gradually, engage parking brake steadily, warn traffic with hazards/horn, and steer toward a safe escape.",
      "Stuck accelerator: shift to NEUTRAL (do NOT shut ignition off while steering if lockable), brake smoothly, and pull off safely.",
      "Paved shoulder drop-off: keep steering straight, ease off gas, slow down gradually, then steer back smoothly — never yank the wheel left.",
      "Vehicle fire: pull clear of traffic, turn engine off, evacuate everyone immediately, and move at least 30 metres away (do not open the hood).",
      "Collision duties: stop immediately, render reasonable aid, exchange licence/permit/insurance details, and report to police for any injury, death, or damage exceeding the current RMV threshold (verify current dollar figure on novascotia.ca).",
    ],
    source: "handbook",
  },

  // ================= DEMERITS & GDL =================
  {
    id: "class7",
    title: "Class 7 Learner stage & written exams",
    level: "critical",
    cat: "gdl",
    lede: "Minimum age 16, valid 2 years. Passing the knowledge test requires 16/20 (80%) on Road Rules, 16/20 (80%) on Road Signs, plus a vision screening.",
    bullets: [
      "Supervising driver: must hold a valid full Class 5 (not 5N or 5R) in the front passenger seat — NO other passengers allowed in the vehicle.",
      "Zero tolerance: 0.00% blood alcohol and zero cannabis/drugs.",
      "Wait period before Class 5 road test: 12 months (reduced to 9 months with an Approved Driver Education course).",
      "4 or more demerit points triggers an automatic 6-month licence suspension, delaying your road test.",
    ],
    source: "handbook",
  },
  {
    id: "class5n",
    title: "Class 5N (Newly Licensed) & Class 5R (Restricted)",
    level: "essential",
    cat: "gdl",
    lede: "Passing your road test graduates you to Class 5N for at least 2 years, followed by 2 years on Class 5R (Condition 47) before earning Full Class 5.",
    bullets: [
      "5N mandatory course: you MUST complete an Approved Driver Education (or defensive driving) course to exit Class 5N.",
      "5N curfew: no driving midnight–5 a.m. unless accompanied by a full-licensed supervisor (no other passengers) OR holding an official work/school/volunteer exemption letter.",
      "5N passenger rule: only 1 person in the front seat, and only as many in the back as working seat belts.",
      "Both 5N and 5R require 0.00% alcohol/drugs. 6 demerit points on 5N = 6-month suspension + 2-year reset.",
      "Failed road test: wait at least 2 weeks, pay the fee again, and rebook. Pass: upgrade your licence within 12 months.",
    ],
    source: "handbook",
  },
  {
    id: "demerits",
    title: "Nova Scotia demerit points & suspensions",
    level: "caution",
    cat: "gdl",
    lede: "Points stay on your record for 2 years from conviction. New drivers have much lower suspension thresholds than full-licence holders.",
    bullets: [
      "Suspension thresholds: Class 7 = 4 points (6 mo); Class 5N = 6 points (6 mo); Full Class 5 = 10 points (6 mo, warning letter at 4, interview at 6).",
      "6 points: passing a stopped school bus with red lights, stunting (50+ km/h over) or racing (plus 7-day vehicle seizure), careless and imprudent driving.",
      "4 points: speeding 31+ km/h over limit (plus 7-day roadside suspension), hand-held phone/texting, failing to yield to a pedestrian, disobeying a crossing guard, failing to stop at red light or stop sign.",
      "2–3 points: speeding 16–30 km/h over (3 pts), failing to wear a seat belt (2 pts), improper lane change or failing to yield right-of-way (2–3 pts).",
    ],
    source: "handbook",
  },
  {
    id: "newcomer",
    title: "Newcomers: 90-day grace period & licence exchange",
    level: "note",
    cat: "gdl",
    lede: "New residents moving to Nova Scotia may drive on a valid out-of-province or international licence for up to 90 days before switching to a Nova Scotia licence.",
    bullets: [
      "Within 90 days of establishing residency, visit Access Nova Scotia with your current licence, proof of identity/residency, and translation (or IDP) if not in English or French.",
      "Reciprocal jurisdictions (Canadian provinces/territories, US states, UK, Germany, South Korea, etc.) may exchange directly without a road test depending on licence class and experience.",
      "Non-reciprocal licence holders typically complete the knowledge test, vision screen, and Class 5 road test — verify exact country eligibility on novascotia.ca.",
    ],
    source: "booking",
  },

  // ================= HALIFAX & NS LOCAL TACTICS =================
  {
    id: "halifax-traps",
    title: "Halifax traps: Armdale Rotary, RA-5 crosswalks & bridges",
    level: "critical",
    cat: "halifax",
    lede: "Halifax has distinct local infrastructure that catches out-of-province and first-time test takers.",
    bullets: [
      "RA-5 ‘X’ Crosswalks: overhead white plates with a bold black X and flashing yellow lights (Quinpool, Spring Garden, Barrington). Always stop immediately when lit or occupied.",
      "Armdale Rotary (5 legs): choose your entry lane well before arriving (right lane for 1st/2nd exits, left lane for 3rd+ exits), yield to circulating traffic, never stop inside.",
      "Macdonald Bridge & Chebucto Rd reversible lanes: obey the overhead Red X (closed) and Green ↓ (open) gantries — lane direction flips for rush hour.",
      "40 km/h residential zones: many peninsula and suburban side streets are posted 40 km/h — scan every block for signs.",
    ],
    source: "local",
  },
  {
    id: "where",
    title: "Halifax-area road test centres & routes",
    level: "note",
    cat: "halifax",
    lede: "Book via Access Nova Scotia (novascotia.ca). Practise the exact neighbourhood at the time of day your exam is scheduled.",
    bullets: [
      "Halifax (Mount Hope / Bayers Lake area): multi-lane commercial roads, residential hill parking, bus yields, and potential Highway 102 or 111 merges.",
      "Dartmouth (Baker Drive): Portland Street, Woodlawn 30 km/h school zones, Highway 111 merges, Dartmouth Crossing, and multi-lane roundabouts.",
      "Lower Sackville: Sackville Drive, quieter residential loops (Stokil / Pine Hill) for parallel & 3-point turns, active school zones, and Highway 101 merges.",
    ],
    source: "local",
  },

  // ================= TEST DAY =================
  {
    id: "bring",
    title: "Required documents & vehicle check",
    level: "critical",
    cat: "day",
    lede: "Your test ends before the engine starts if a document is missing or a safety bulb is burnt out. Bring the vehicle in clean, roadworthy condition.",
    bullets: [
      "Valid Class 7 Learner’s licence + Driver Education certificate (if completed).",
      "Valid Vehicle Permit (registration), current Insurance pink card, and valid NS Motor Vehicle Inspection (MVI) sticker + certificate.",
      "Booking fee is $52.54 (incl. HST) for a ~30-minute exam; arrive 15 minutes early.",
      "Pre-trip inspection checks: both signals, brake lights, headlights, horn, wipers, parking brake, clean windshield/mirrors, and no critical dash warnings.",
    ],
    source: "booking",
  },
  {
    id: "pretrip",
    title: "Hand signals & pre-trip controls",
    level: "critical",
    cat: "day",
    lede: "Before leaving the lot, examiners ask you to demonstrate your vehicle controls and the three legal Canadian left-arm hand signals.",
    bullets: [
      "Left turn: left arm extended straight out horizontally.",
      "Right turn: left arm extended horizontally, bent 90° UP at the elbow (hand pointing skyward).",
      "Slow or Stop: left arm extended horizontally, bent 90° DOWN at the elbow (palm facing back).",
      "Know where your hazard flashers, defroster, wipers, parking brake, and high-beam toggle are without looking down.",
    ],
    visual: "hands",
    source: "handbook",
  },
  {
    id: "cockpit",
    title: "Cockpit setup, mirrors & dashboard warning lights",
    level: "essential",
    cat: "day",
    lede: "Before putting the car in Drive, adjust your seat, mirrors, and head restraint for full control and airbag safety — and know what dashboard colours mean immediately.",
    bullets: [
      "Airbag distance: sit at least 25 cm (10 inches) between your chest and the steering wheel centre; recline upright.",
      "Head restraint: align the top of the restraint level with the top of your ears (no more than 5–10 cm behind your head) to prevent whiplash.",
      "Low-overlap mirrors: set side mirrors slightly outward so the rear corners just leave view (reduces blind spots — still ALWAYS shoulder-check!).",
      "Dashboard lights: RED = stop safely right away (oil pressure, engine temp, brake system, charging); AMBER/YELLOW = caution / service soon (check engine, ABS, low tire pressure); GREEN/BLUE = status indicator (signals, high beams ON).",
    ],
    visual: "cockpit",
    source: "handbook",
  },
];

// ================= 60 AUTHENTIC CANADIAN / NS ROAD SIGNS =================
export type SignGroup = "must" | "mandatory" | "parking" | "warning" | "work" | "guide";

export type SignItem = {
  id: string;
  name: string;
  kind: string;
  meaning: string;
  level: Level;
  group: SignGroup;
};

export const signGroups: { id: SignGroup; title: string; lede: string }[] = [
  {
    id: "must",
    title: "Regulatory Orders",
    lede: "Mandatory laws. Shape and colour communicate the command before you even read the legend.",
  },
  {
    id: "mandatory",
    title: "Green Circle · Mandatory / Permissive",
    lede: "A green ring grants permission or prescribes the required movement direction inside that lane.",
  },
  {
    id: "parking",
    title: "Parking & Stopping",
    lede: "Read the exact symbol before braking — No Stopping prohibits even a 3-second passenger drop-off.",
  },
  {
    id: "warning",
    title: "Warning Diamonds",
    lede: "Yellow diamonds warn of upcoming geometry, crossings, or hazards so you adjust speed early.",
  },
  {
    id: "work",
    title: "Work Zones (Orange)",
    lede: "Temporary orange signs, cones, and flaggers override normal lane lines and posted speed limits.",
  },
  {
    id: "guide",
    title: "Guide & Services",
    lede: "Green highway signs direct routes and exits; blue signs identify hospitals and motorist services.",
  },
];

export const signs: SignItem[] = [
  // Orders / Regulatory (22)
  { id: "stop", group: "must", name: "Stop", kind: "Regulatory · Octagon", meaning: "Come to a complete stop at the stop line or crosswalk (back behind the intersecting curb/sidewalk line, ~1.5 m clearance if unmarked). Yield to pedestrians and cross traffic before proceeding.", level: "critical" },
  { id: "allway", group: "must", name: "All-Way Stop", kind: "Regulatory · Octagon + Plaque", meaning: "Every approach must stop. First vehicle stopped goes first; if simultaneous, the driver on the left yields to the driver on the right.", level: "essential" },
  { id: "yield", group: "must", name: "Yield", kind: "Regulatory · Inverted Triangle", meaning: "Slow down and give right-of-way to all traffic and pedestrians in or approaching the intersection. Stop if necessary.", level: "critical" },
  { id: "school", group: "must", name: "School Area", kind: "Regulatory · Pentagon", meaning: "Fluorescent yellow-green pentagon. When children are present within 30 m of the road, limit drops to 30 km/h (if approach was 50) any day, any hour.", level: "critical" },
  { id: "speed30", group: "must", name: "Maximum 30", kind: "Regulatory · Vertical Plate", meaning: "Maximum 30 km/h speed limit — commonly paired with school zones or urban slow zones. Exceeding it in a school zone fails the road test.", level: "critical" },
  { id: "speed", group: "must", name: "Maximum 50", kind: "Regulatory · Vertical Plate", meaning: "Maximum speed under ideal conditions (default urban NS limit). Always slow below the sign in rain, fog, or winter conditions.", level: "essential" },
  { id: "donotenter", group: "must", name: "Do Not Enter", kind: "Regulatory · Square", meaning: "Entry is prohibited — oncoming one-way traffic or exit ramp ahead. Never nose past this sign to turn around.", level: "critical" },
  { id: "wrongway", group: "must", name: "Wrong Way", kind: "Regulatory · Red Rectangle", meaning: "You are driving against one-way traffic. Safely pull over immediately and turn around when clear.", level: "critical" },
  { id: "oneway", group: "must", name: "One Way", kind: "Regulatory · Black Rectangle", meaning: "All lanes travel strictly in the arrow’s direction. Left on red is legal ONLY from one one-way street onto another one-way street.", level: "essential" },
  { id: "noleft", group: "must", name: "No Left Turn", kind: "Regulatory · Prohibition", meaning: "Left turns are prohibited at this intersection. Continue straight and reroute.", level: "essential" },
  { id: "noright", group: "must", name: "No Right Turn", kind: "Regulatory · Prohibition", meaning: "Right turns are prohibited here on both green and red lights.", level: "essential" },
  { id: "norightred", group: "must", name: "No Right Turn on Red", kind: "Regulatory · Prohibition", meaning: "Wait at the stop line until a green light or green right arrow appears — turning right on red is prohibited here.", level: "critical" },
  { id: "nouturn", group: "must", name: "No U-Turn", kind: "Regulatory · Prohibition", meaning: "U-turns are prohibited. Drive around the block instead.", level: "essential" },
  { id: "nopass", group: "must", name: "No Passing", kind: "Regulatory · Prohibition", meaning: "Do not pass vehicles ahead on this stretch of road regardless of visibility.", level: "essential" },
  { id: "keepright", group: "must", name: "Keep Right (RB-25)", kind: "Regulatory · Square", meaning: "Pass strictly to the right of the median, traffic island, or obstruction ahead.", level: "essential" },
  { id: "crossbuck", group: "must", name: "Railway Crossbuck", kind: "Regulatory · Red/White X", meaning: "Authentic Canadian blank red-bordered X marking the tracks. Slow, look both ways, listen, and yield to trains.", level: "critical" },
  { id: "crosswalk", group: "must", name: "Pedestrian Crosswalk", kind: "Regulatory · Square", meaning: "Marked pedestrian crosswalk. Yield and stop for anyone in or about to enter; never pass a vehicle stopped for a crosswalk.", level: "critical" },
  { id: "ra5", group: "must", name: "NS ‘X’ Crosswalk (RA-5)", kind: "Regulatory · Nova Scotia Overhead", meaning: "Signature Nova Scotia overhead crosswalk sign (often with push-button flashing amber beacons). Yield immediately to crossing pedestrians.", level: "critical" },
  { id: "reverselane", group: "must", name: "Overhead Lane Control", kind: "Regulatory · Bridge / Arterial", meaning: "Red X = lane closed to your direction (never enter). Green ↓ = lane open to your direction (Macdonald Bridge, Chebucto Rd).", level: "critical" },
  { id: "busyield", group: "must", name: "Yield to Transit Bus", kind: "Regulatory · Nova Scotia (≤60 km/h)", meaning: "Yield right-of-way when a public transit bus displays its Yield sign and signals left to re-enter traffic on roads posted 60 km/h or less.", level: "critical" },
  { id: "twowayturn", group: "must", name: "Two-Way Left Turn Lane", kind: "Regulatory · Centre Shared Lane", meaning: "Shared centre lane reserved strictly for LEFT turns in both directions. Do not travel through or pass in this lane.", level: "essential" },
  { id: "reservedlane", group: "must", name: "Reserved HOV / Bus Lane", kind: "Regulatory · White Diamond (◇)", meaning: "Lane marked with a white diamond is restricted to buses, HOV carpools, or taxis during posted hours.", level: "essential" },

  // Green Circle Mandatory / Permissive (5)
  { id: "straightonly", group: "mandatory", name: "Straight Through Only", kind: "Mandatory · Green Circle", meaning: "You must proceed straight ahead only; turning left or right is prohibited from this lane.", level: "essential" },
  { id: "leftonly", group: "mandatory", name: "Left Turn Only", kind: "Mandatory · Green Circle", meaning: "Vehicles in this lane must turn left at the intersection ahead.", level: "essential" },
  { id: "rightonly", group: "mandatory", name: "Right Turn Only", kind: "Mandatory · Green Circle", meaning: "Vehicles in this lane must turn right at the intersection ahead.", level: "essential" },
  { id: "straightright", group: "mandatory", name: "Straight or Right Only", kind: "Mandatory · Green Circle", meaning: "You may go straight through or turn right from this lane; left turns are prohibited.", level: "essential" },
  { id: "passpermitted", group: "mandatory", name: "Passing Permitted", kind: "Permissive · Green Circle", meaning: "Passing is permitted here when the road ahead is clear and safe (green circle grants permission).", level: "note" },

  // Parking & Stopping (3)
  { id: "nopark", group: "parking", name: "No Parking", kind: "Regulatory · Slashed P", meaning: "Do not park or leave your vehicle unattended. Brief stopping solely to load/unload passengers is generally permitted unless signed otherwise.", level: "caution" },
  { id: "nostop", group: "parking", name: "No Stopping (RB-55)", kind: "Regulatory · Slashed Octagon", meaning: "Do not stop for any reason — not even 3 seconds to drop off a passenger or check a phone — except to obey traffic controls or avoid a crash.", level: "critical" },
  { id: "accessible", group: "parking", name: "Accessible Parking", kind: "Regulatory · Permit Required", meaning: "Reserved strictly for vehicles displaying an official provincial accessible parking permit. Heavy fine without a permit.", level: "critical" },

  // Warning Diamonds, Plates & Slow Vehicle (25)
  { id: "warnrail", group: "warning", name: "Railway Crossing Ahead", kind: "Warning · Diamond (WA-18)", meaning: "Advance warning of tracks crossing the road ahead. Slow to 50 km/h within 30 m if unposted, look, and listen.", level: "essential" },
  { id: "stopahead", group: "warning", name: "Stop Ahead", kind: "Warning · Diamond", meaning: "A Stop sign is coming up (often around a blind curve or crest). Begin slowing smoothly now.", level: "essential" },
  { id: "yieldahead", group: "warning", name: "Yield Ahead", kind: "Warning · Diamond", meaning: "A Yield sign lies ahead. Prepare to slow down and give way to cross traffic.", level: "essential" },
  { id: "curve", group: "warning", name: "Curve Ahead", kind: "Warning · Diamond", meaning: "Road bends ahead. Reduce speed BEFORE entering the curve, then steer smoothly through.", level: "caution" },
  { id: "winding", group: "warning", name: "Winding Road Ahead", kind: "Warning · Diamond", meaning: "Series of three or more alternating curves ahead. Lower your speed and stay strictly inside your lane.", level: "caution" },
  { id: "advisory40", group: "warning", name: "Advisory Speed (40 km/h)", kind: "Advisory · Yellow Plate", meaning: "Recommended safe speed for an upcoming curve, ramp, or hazard under ideal dry conditions — slow before entering.", level: "caution" },
  { id: "merge", group: "warning", name: "Merging Traffic", kind: "Warning · Diamond", meaning: "Another lane merges with yours ahead. Adjust speed or move left smoothly to share the road safely.", level: "essential" },
  { id: "added", group: "warning", name: "Added Lane", kind: "Warning · Diamond", meaning: "Entering traffic receives its own dedicated lane — no merge required. Stay in your lane.", level: "essential" },
  { id: "laneends", group: "warning", name: "Right Lane Ends", kind: "Warning · Diamond", meaning: "The right travel lane narrows and terminates ahead. Signal, shoulder-check, and merge left early.", level: "essential" },
  { id: "narrowbridge", group: "warning", name: "Narrow Bridge Ahead", kind: "Warning · Diamond (WA-23)", meaning: "Roadway or shoulder narrows across a bridge ahead. Reduce speed, centre in your lane, and watch oncoming wide vehicles.", level: "caution" },
  { id: "twoway", group: "warning", name: "Two-Way Traffic Ahead", kind: "Warning · Diamond", meaning: "You are leaving a one-way or divided roadway and entering two-way traffic. Keep right in your half.", level: "essential" },
  { id: "divided", group: "warning", name: "Divided Highway Begins", kind: "Warning · Diamond (WA-13)", meaning: "A physical centre median starts ahead. Keep right of the divider; left turns across it are blocked.", level: "caution" },
  { id: "dividedends", group: "warning", name: "Divided Highway Ends", kind: "Warning · Diamond (WA-14)", meaning: "Physical median ends ahead and traffic merges onto an undivided two-way road. Keep right and watch oncoming vehicles.", level: "essential" },
  { id: "slip", group: "warning", name: "Slippery When Wet", kind: "Warning · Diamond", meaning: "Pavement loses traction in rain, frost, or slush. Slow down, avoid sudden braking, and double your gap.", level: "caution" },
  { id: "ped", group: "warning", name: "Pedestrian Ahead", kind: "Warning · Diamond", meaning: "Pedestrians cross or walk along this roadway. Cover the brake and scan both shoulders.", level: "critical" },
  { id: "schoolcrosswalk", group: "warning", name: "School Crosswalk", kind: "School · Fluorescent Y-G", meaning: "Marked school crosswalk where children cross regularly. Stop completely and yield; never pass a vehicle stopped here.", level: "critical" },
  { id: "signal", group: "warning", name: "Traffic Signals Ahead", kind: "Warning · Diamond", meaning: "Signalized intersection ahead. Watch stale green lights and be ready to stop smoothly.", level: "note" },
  { id: "roundwarn", group: "warning", name: "Roundabout Ahead (WA-36)", kind: "Warning · Diamond", meaning: "Counter-clockwise roundabout ahead. Slow to 30–40 km/h, choose your entry lane early, and yield to circulating traffic.", level: "essential" },
  { id: "deer", group: "warning", name: "Deer / Wildlife Crossing", kind: "Warning · Diamond", meaning: "High wildlife crossing area, especially dawn and dusk. Scan shoulders; brake straight rather than swerving into oncoming lanes.", level: "caution" },
  { id: "bump", group: "warning", name: "Bump or Dip Ahead", kind: "Warning · Diamond", meaning: "Uneven road surface ahead. Slow down BEFORE hitting the bump so suspension stays settled.", level: "note" },
  { id: "cyclists", group: "warning", name: "Share the Road (Cyclists)", kind: "Warning · Diamond", meaning: "Watch for bicycles on the roadway. Nova Scotia law requires at least 1 metre of clearance when passing.", level: "essential" },
  { id: "playground", group: "warning", name: "Playground Ahead", kind: "Warning · Diamond", meaning: "Children may unexpectedly run into the street near a park or playground. Slow down and cover the brake.", level: "critical" },
  { id: "hill", group: "warning", name: "Steep Hill Ahead", kind: "Warning · Diamond", meaning: "Steep downgrade ahead. Shift to a lower gear to save your brakes and check mirrors for heavy trucks.", level: "caution" },
  { id: "tinter", group: "warning", name: "T-Intersection Ahead", kind: "Warning · Diamond", meaning: "Your road ends ahead at a cross street. Prepare to stop or yield and turn either left or right.", level: "essential" },
  { id: "slowvehicle", group: "warning", name: "Slow-Moving Vehicle", kind: "Warning · Orange/Red Triangle", meaning: "Mounted on rear of farm tractors, road graders, or horse-drawn vehicles moving ≤ 40 km/h. Slow early and pass only when completely clear.", level: "essential" },

  // Work Zones (3)
  { id: "worker", group: "work", name: "Road Work Ahead", kind: "Temporary · Orange Diamond", meaning: "Crew and equipment ahead. Slow down, obey orange cones instead of old lane paint, and expect sudden stops.", level: "critical" },
  { id: "flagger", group: "work", name: "Flagger Ahead", kind: "Temporary · Orange Diamond", meaning: "Traffic control person ahead with STOP/SLOW paddle. Their directions legally override normal signs and signals.", level: "critical" },
  { id: "workspeed", group: "work", name: "Work Zone Maximum 60", kind: "Temporary · Orange Plate", meaning: "Temporary construction speed limit. Fines double in work zones — obey it even when workers aren’t immediately visible.", level: "critical" },

  // Guide & Services (2)
  { id: "guide", group: "guide", name: "Highway Guide Sign", kind: "Guidance · Highway Green", meaning: "Indicates route numbers, destinations, and exit arrows. Read early so you change lanes well before the gore zone.", level: "note" },
  { id: "hospital", group: "guide", name: "Hospital Ahead", kind: "Services · Service Blue", meaning: "Hospital nearby — stay alert for emergency vehicles entering/exiting and pedestrians.", level: "note" },
];

// ================= QUICK REFERENCE & TEST-DAY DATA =================
export type KeyNumber = {
  value: string;
  label: string;
  detail: string;
  tone: "blue" | "critical" | "caution" | "emerald";
};

export const keyNumbers: KeyNumber[] = [
  { value: "30 km/h", label: "School Zone", detail: "Kids within 30 m on 50 km/h road, any day/hour", tone: "critical" },
  { value: "50 / 80", label: "Default Limits", detail: "50 km/h urban · 80 km/h rural highway unposted", tone: "blue" },
  { value: "60 km/h", label: "Move Over & Transit", detail: "Slow to 60 for flashing emergency/tow; yield to city bus ≤60", tone: "caution" },
  { value: "≤ 30 / 15 cm", label: "Curb Park Gap", detail: "2026 TSA: cars/trucks ≤30 cm · motorcycles ≤15 cm", tone: "emerald" },
  { value: "1.0 m", label: "Cyclist Clearance", detail: "Even in unprotected bike lane (may cross yellow if clear)", tone: "blue" },
  { value: "1.5 m", label: "Unmarked Crosswalk", detail: "Stop behind curb/sidewalk (~1.5 m back if unmarked)", tone: "caution" },
  { value: "5 / 7.5 / 10 / 15 m", label: "No-Stop Zones", detail: "5 hydrant/crosswalk · 7.5 corner · 10 sign · 15 rail", tone: "critical" },
  { value: "150 / 60 m", label: "Dim High Beams", detail: "150 m oncoming traffic · 60 m following behind", tone: "blue" },
  { value: "6 m (20 m rec.)", label: "School Bus Stop", detail: "Legal min 6 m · NS defensive guide up to 20 m (~3 cars)", tone: "critical" },
  { value: "60 m", label: "Truck Hwy Gap", detail: "Minimum following gap behind large commercial trucks", tone: "caution" },
  { value: "150 m", label: "Fire Truck / Scene", detail: "Never follow fire truck or park within 150 m of scene", tone: "critical" },
  { value: "2 sec / 4–6 sec", label: "Following Gap", detail: "2s dry pavement · 4–6s+ rain, fog, snow, or winter", tone: "emerald" },
  { value: "16 / 20 (80%)", label: "Written Pass Mark", detail: "Required on BOTH Rules AND Signs independently", tone: "blue" },
  { value: "0.00% / 0.05%", label: "BAC Thresholds", detail: "0.00% GDL (7/5N/5R) · 0.05% warn · 0.08% Criminal", tone: "critical" },
  { value: "25 cm / 10 in", label: "Airbag Clearance", detail: "Min chest-to-steering-wheel gap; head rest at ear top", tone: "emerald" },
  { value: "90 days", label: "Newcomer Exchange", detail: "Grace period for out-of-province licences in NS", tone: "blue" },
];

export type ChildRestraintStage = {
  stage: string;
  criteria: string;
  detail: string;
};

export const childRestraintStages: ChildRestraintStage[] = [
  {
    stage: "Rear-Facing",
    criteria: "Until ≥2 yrs AND ≥10 kg (22 lb)",
    detail: "Keep rear-facing longer if the seat allows. Never in front of an active airbag.",
  },
  {
    stage: "Forward-Facing 5-Pt",
    criteria: "From 2 yrs & 10 kg until ≥4 yrs & ≥18 kg (40 lb)",
    detail: "Use the top tether strap until at least age 4 AND 18 kg.",
  },
  {
    stage: "Booster Seat",
    criteria: "Age 4 to <9 · ≥18 kg · <145 cm (4’9”)",
    detail: "Positions lap/shoulder belt safely across hips and chest. Under 12 best in back seat.",
  },
];

export type BacRow = {
  range: string;
  label: string;
  consequence: string;
  tone: "caution" | "critical";
};

export const bacLadder: BacRow[] = [
  {
    range: "0.00%",
    label: "GDL Zero Tolerance",
    consequence: "All Class 7, 5N & 5R drivers: zero alcohol & zero drugs.",
    tone: "caution",
  },
  {
    range: "0.05–0.079%",
    label: "Warn Range Suspension",
    consequence: "Roadside licence suspension: 7 days (1st) · 15 days (2nd) · 30 days (3rd+) in 10 yrs.",
    tone: "caution",
  },
  {
    range: "≥ 0.08% / Refuse",
    label: "Criminal Code Offence",
    consequence: "90-day roadside + vehicle seizure + interlock + 1/3/10 yr conviction suspension.",
    tone: "critical",
  },
];

export type DemeritRow = {
  offence: string;
  points: number;
  note: string;
};

export const demeritRows: DemeritRow[] = [
  { offence: "Passing a stopped school bus with flashing red lights", points: 6, note: "Instant Class 7 & 5N suspension" },
  { offence: "Stunting (50+ km/h over limit) or Racing", points: 6, note: "7-day vehicle seizure + instant GDL suspension" },
  { offence: "Careless and imprudent driving", points: 6, note: "Instant Class 7 & 5N suspension (up to 1 yr VRU)" },
  { offence: "Speeding 31+ km/h over posted limit", points: 4, note: "7-day roadside suspension + instant Class 7 suspension" },
  { offence: "Using a hand-held cell phone / texting while driving", points: 4, note: "Instant Class 7 suspension (even at red light)" },
  { offence: "Failing to yield to pedestrian in crosswalk / crossing guard", points: 4, note: "Instant Class 7 suspension (doubles if VRU)" },
  { offence: "Running a red light or failing to stop at a stop sign", points: 4, note: "Automatic road test fail" },
  { offence: "Failing to Move Over for flashing emergency/tow vehicle", points: 4, note: "Slow to 60 km/h + change lane" },
  { offence: "Speeding 16–30 km/h over posted limit", points: 3, note: "Double fine in work/school zones" },
  { offence: "Failing to yield right-of-way / Following too closely", points: 3, note: "Major examiner scoring fault" },
  { offence: "Speeding 1–15 km/h over / Improper lane change", points: 2, note: "Stay strictly at or under posted ceiling" },
  { offence: "Seat belt / child restraint violation", points: 2, note: "Driver responsible for passengers under 16" },
];

export const gdlThresholds = [
  { stage: "Class 7 (Learner)", warn: "Any offence", suspend: "4 points", duration: "6 months (delays road test)" },
  { stage: "Class 5N (Newly Licensed)", warn: "3 points", suspend: "6 points", duration: "6 months + 2-yr 5N reset" },
  { stage: "Full Class 5", warn: "4 pts letter · 6 pts interview", suspend: "10 points", duration: "6 months suspension" },
];

export type GdlStageInfo = {
  code: string;
  title: string;
  duration: string;
  rules: string[];
  bac: string;
  suspend: string;
};

export const gdlStages: GdlStageInfo[] = [
  {
    code: "Class 7",
    title: "Learner’s Licence",
    duration: "12 mo (9 mo w/ Driver Ed)",
    rules: [
      "Min age 16; pass 16/20 Rules + 16/20 Signs + vision test",
      "Full Class 5 supervisor in front — ZERO other passengers",
    ],
    bac: "0.00%",
    suspend: "4 pts",
  },
  {
    code: "Class 5N",
    title: "Newly Licensed",
    duration: "Min 2 years",
    rules: [
      "No driving midnight–5 a.m. (unless supervisor or exemption)",
      "1 front passenger max; rear limited to working seat belts",
      "Approved Driver Ed or defensive course required to exit",
    ],
    bac: "0.00%",
    suspend: "6 pts",
  },
  {
    code: "Class 5R",
    title: "Restricted (Cond. 47)",
    duration: "Min 2 years",
    rules: [
      "Curfew lifted; full passenger freedom",
      "Must remain clean & drug/alcohol free to graduate",
    ],
    bac: "0.00%",
    suspend: "10 pts",
  },
  {
    code: "Class 5",
    title: "Full Unrestricted",
    duration: "Permanent stage",
    rules: [
      "May supervise Class 7 & 5N drivers after meeting tenure rules",
      "Warning letter at 4 pts · mandatory interview at 6 pts",
    ],
    bac: "< 0.05%*",
    suspend: "10 pts",
  },
];

export const examinerRubric: { title: string; focus: string }[] = [
  { title: "1. Vehicle Control", focus: "Smooth starts, gentle braking, 9-and-3 steering, centred parking." },
  { title: "2. Observation", focus: "Mirror scan every 5–8s, unmistakable shoulder checks, 12–15s look-ahead." },
  { title: "3. Signs & Markings", focus: "Obey school zones, yellow/white lines, RA-5 crosswalks, no-turn plates." },
  { title: "4. Space Management", focus: "Lane centring, ≥1 m cyclist buffer, seeing tires ahead when stopped." },
  { title: "5. Lane Changes & Merges", focus: "MSPSL sequence, matching 100-series highway speed on ramps." },
  { title: "6. Following & Stopping", focus: "2-second minimum gap, full zero-roll stops behind lines." },
  { title: "7. Communication", focus: "Early signals, timely cancellation, brake taps, eye contact." },
  { title: "8. Right-of-Way", focus: "Pedestrians, transit buses ≤60, roundabouts, all-way & uncontrolled rules." },
  { title: "9. Speed Control", focus: "Respect ceilings (30/40/50/80/100) without impeding clear-road flow." },
];

export const autoFailTriggers: { label: string; detail: string }[] = [
  { label: "Examiner Intervention", detail: "Examiner grabs wheel, touches brake, or gives urgent verbal warning to avoid a crash." },
  { label: "Rolling Stop / Red Light", detail: "Failing to reach 0 km/h at a stop sign or running a red / stale amber light." },
  { label: "School Zone Speeding", detail: "Driving over 30 km/h when any child is outdoors within 30 m of a 50-approach school road." },
  { label: "Crosswalk Failure", detail: "Not stopping for a pedestrian in a marked/unmarked crosswalk or passing a stopped car." },
  { label: "Curb Mount / Lane Violation", detail: "Climbing a curb while turning/parking, or drifting into oncoming traffic." },
  { label: "School Bus / Crossing Guard", detail: "Passing flashing red bus lights or disobeying a crossing guard’s STOP paddle." },
];

export type TestCentre = {
  name: string;
  region: string;
  roads: string;
  watchFor: string;
};

export const testCentres: TestCentre[] = [
  {
    name: "Halifax — Mount Hope / Bayers Lake",
    region: "HRM",
    roads: "Commercial multi-lane arterials, Dunbrack / Lacewood / Bayers corridors, Hwy 102 & 111",
    watchFor: "Posted 40 km/h calm-street drops, frequent Halifax Transit bus yields, steep residential hill parks, and brisk 100-series merges.",
  },
  {
    name: "Dartmouth — Baker Drive",
    region: "HRM",
    roads: "Portland Street, Woodlawn Rd, Highway 111, Dartmouth Crossing",
    watchFor: "Active Woodlawn 30 km/h school zones, multi-lane roundabouts near Dartmouth Crossing, and busy right-turn merges onto Hwy 111.",
  },
  {
    name: "Lower Sackville",
    region: "HRM",
    roads: "Sackville Drive, Stokil Dr, Pine Hill Dr, Highway 101",
    watchFor: "Residential loops ideal for 3-point & parallel parks, sudden 30 km/h school zones, and Hwy 101 acceleration ramps.",
  },
  {
    name: "Sydney — Cape Breton",
    region: "Cape Breton",
    roads: "Welton St, Prince St, Grand Lake Rd, Highway 125",
    watchFor: "Multi-lane commercial transitions, roundabouts near Cape Breton University corridor, and rail crossings near port arterials.",
  },
  {
    name: "Truro",
    region: "Central",
    roads: "Willow St, Prince St, Robie St, Highway 102",
    watchFor: "One-way downtown streets, frequent pedestrian crosswalks, rail crossings, and Highway 102 interchange merges.",
  },
  {
    name: "New Minas / Kentville",
    region: "Annapolis Valley",
    roads: "Commercial St, Prospect Rd, Park St, Highway 101",
    watchFor: "Heavy turning traffic on Commercial St, steep residential grades, farm/slow-moving vehicles, and Hwy 101 ramps.",
  },
  {
    name: "Bridgewater",
    region: "South Shore",
    roads: "King St, North St, LaHave St, Highway 103",
    watchFor: "Bridge approaches with narrow sightlines, steep hills off the LaHave River, angle parking downtown, and Hwy 103 merges.",
  },
  {
    name: "Antigonish",
    region: "Northern NS",
    roads: "Main St, Church St, Hawthorne St, Highway 104",
    watchFor: "Heavy student pedestrian foot traffic & RA-5 crosswalks, roundabouts, active school zones, and Trans-Canada Hwy 104 ramps.",
  },
  {
    name: "Stellarton / New Glasgow",
    region: "Northern NS",
    roads: "Foord St, Westville Rd, East River Rd, Highway 104",
    watchFor: "Older hill-street parallel parks, rotary/roundabout geometry, rail tracks, and highway on-ramp acceleration.",
  },
  {
    name: "Yarmouth",
    region: "Southwest NS",
    roads: "Main St, Starrs Rd, Pleasant St, Highway 101 / 103",
    watchFor: "Coastal fog visibility shifts, downtown angle parking, unmarked residential intersections, and terminal ferry traffic.",
  },
];

export type ChecklistCat = "documents" | "vehicle" | "mindset";

export type ChecklistItem = {
  id: string;
  cat: ChecklistCat;
  label: string;
  detail: string;
};

export const checklist: ChecklistItem[] = [
  // Documents
  { id: "licence", cat: "documents", label: "Valid Class 7 Learner’s Licence", detail: "Must be unexpired physical licence in your wallet." },
  { id: "course", cat: "documents", label: "Approved Driver Education Certificate", detail: "Bring original certificate if you took the course for the 9-month early eligibility." },
  { id: "permit", cat: "documents", label: "Vehicle Permit (Registration)", detail: "Current registration matching the test vehicle’s plate." },
  { id: "insure", cat: "documents", label: "Valid Insurance Pink Card", detail: "Unexpired liability coverage for the test vehicle." },
  { id: "inspect", cat: "documents", label: "Valid NS Inspection Sticker & Paperwork", detail: "Windshield MVI sticker unexpired + certificate in glovebox." },
  // Vehicle
  { id: "lights", cat: "vehicle", label: "Signals, Brake Lights & Headlights Tested", detail: "Walk around with a helper — one burnt brake bulb cancels the exam." },
  { id: "controls", cat: "vehicle", label: "Horn, Wipers, Defroster & Parking Brake", detail: "Parking brake must hold firmly on a slope." },
  { id: "glass", cat: "vehicle", label: "Clean Windshield, Mirrors & Clear Dash", detail: "No severe windshield cracks in driver’s view and no critical dash warning lights." },
  { id: "tires", cat: "vehicle", label: "Tires, Fuel & Tidy Cabin", detail: "Clear loose bottles/items off the passenger floor where the examiner sits." },
  // Route & Mindset
  { id: "hands", cat: "mindset", label: "Hand Signals Rehearsed Out Loud", detail: "Left straight, Right 90° up, Stop 90° down — left arm outside window." },
  { id: "route", cat: "mindset", label: "Driven Local School Zones & Highway Ramps", detail: "Practise at the actual time of day your exam is booked." },
  { id: "early", cat: "mindset", label: "Flat Shoes, Phone Off & 15 Min Early", detail: "Wear flat shoes for smooth pedal modulation; arrive 15 min ahead with supervisor." },
];
