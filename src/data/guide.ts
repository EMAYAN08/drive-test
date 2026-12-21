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
  | "steering";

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
      "No line and no painted crosswalk: stop within 1.5 metres of the intersecting curb so pedestrians have an unmarked crosswalk.",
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
      "U-turns are ILLEGAL on hills, curves, within 150 metres of limited visibility, in school zones, or wherever a No U-Turn sign is posted.",
    ],
    visual: "threepoint",
    source: "handbook",
  },
  {
    id: "curb",
    title: "Leaving the curb & backing up",
    level: "essential",
    cat: "moves",
    lede: "Leaving the curb is often the first scored move of the exam. Signal, scan mirrors, shoulder-check your blind spot, and yield to approaching vehicles.",
    bullets: [
      "Backing up: look over your shoulder through the rear window — cameras are only a secondary aid.",
      "The handbook permits unbuckling your seat belt briefly to turn your torso while reversing; re-buckle immediately before driving forward.",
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
      "Also banned: on sidewalks, in front of driveways, double-parked, on hill crests/curves with blocked sightlines, or over 30 cm from the curb.",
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
      "40 km/h: designated Halifax residential calm-street zones (posted).",
      "50 km/h: default urban/business/residential limit, public parks, within 30 m of railway crossings, and school zones when approach was >50 km/h.",
      "60 km/h: maximum when passing stopped emergency/tow vehicles with flashing lights (Move Over law).",
      "80 km/h: default rural highway limit when unposted.",
      "100–110 km/h: 100-series divided highways (posted). Orange work-zone speed signs override normal limits.",
    ],
    visual: "speeds",
    source: "handbook",
  },
  {
    id: "cyclist",
    title: "Cyclists: 1-metre law & Dutch Reach",
    level: "critical",
    cat: "rules",
    lede: "Nova Scotia law requires at least 1 full metre of clearance when passing a cyclist — and you are legally allowed to cross a solid yellow centre line to do so safely.",
    bullets: [
      "If oncoming traffic prevents a 1-metre gap, slow down behind the cyclist and wait until it is clear.",
      "Never squeeze past a cyclist at an intersection or cut across a painted bike lane without a right shoulder check.",
      "Use the Dutch Reach: open your car door with your FAR hand so your body naturally pivots to check the rear blind spot for approaching bikes.",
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
    title: "Move Over law (emergency & tow vehicles)",
    level: "critical",
    cat: "rules",
    lede: "When passing any stopped emergency vehicle, tow truck, or service vehicle with flashing red, blue, or amber lights on your side of the road: slow down AND move over.",
    bullets: [
      "Slow to 60 km/h (or the posted limit if it is already below 60 km/h).",
      "On a multi-lane road, safely change one lane farther away from the stopped vehicle.",
      "Exception: does not apply if the vehicle is on the opposite side of a divided highway with a median.",
      "When an emergency vehicle is approaching with lights/siren: pull to the right edge and stop until it passes. Never follow a fire truck within 150 m.",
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
      "Stop at least 6 metres back so children can cross safely.",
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
      "110 km/h: 246 m total (76 m reaction + 170 m braking). Wet or icy roads multiply braking distance 2× to 10×.",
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
    id: "childseats",
    title: "Seat belts & child car seats (2026 TSA)",
    level: "essential",
    cat: "rules",
    lede: "The driver is legally responsible for ensuring every passenger under 16 is properly buckled or secured in an approved restraint.",
    bullets: [
      "Rear-facing infant/convertible seat: required until at least age 2 (and until the child exceeds the seat’s weight/height limits).",
      "Forward-facing harnessed seat: once outgrown rear-facing, using the top tether strap.",
      "Booster seat: required until age 9 OR 145 cm (4’9”) tall — whichever comes first.",
      "Never place a rear-facing seat in front of an active front-passenger airbag.",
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
];

// ================= 48 AUTHENTIC CANADIAN / NS ROAD SIGNS =================
export type SignGroup = "must" | "parking" | "warning" | "work" | "guide";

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
  // Orders / Regulatory (19)
  { id: "stop", group: "must", name: "Stop", kind: "Regulatory · Octagon", meaning: "Come to a complete stop at the stop line or crosswalk (within 1.5 m if unmarked). Yield to pedestrians and cross traffic before proceeding.", level: "critical" },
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

  // Parking & Stopping (3)
  { id: "nopark", group: "parking", name: "No Parking", kind: "Regulatory · Slashed P", meaning: "Do not park or leave your vehicle unattended. Brief stopping solely to load/unload passengers is generally permitted unless signed otherwise.", level: "caution" },
  { id: "nostop", group: "parking", name: "No Stopping (RB-55)", kind: "Regulatory · Slashed Octagon", meaning: "Do not stop for any reason — not even 3 seconds to drop off a passenger or check a phone — except to obey traffic controls or avoid a crash.", level: "critical" },
  { id: "accessible", group: "parking", name: "Accessible Parking", kind: "Regulatory · Permit Required", meaning: "Reserved strictly for vehicles displaying an official provincial accessible parking permit. Heavy fine without a permit.", level: "critical" },

  // Warning Diamonds & Slow Vehicle (21)
  { id: "warnrail", group: "warning", name: "Railway Crossing Ahead", kind: "Warning · Diamond (WA-18)", meaning: "Advance warning of tracks crossing the road ahead. Slow to 50 km/h within 30 m if unposted, look, and listen.", level: "essential" },
  { id: "stopahead", group: "warning", name: "Stop Ahead", kind: "Warning · Diamond", meaning: "A Stop sign is coming up (often around a blind curve or crest). Begin slowing smoothly now.", level: "essential" },
  { id: "yieldahead", group: "warning", name: "Yield Ahead", kind: "Warning · Diamond", meaning: "A Yield sign lies ahead. Prepare to slow down and give way to cross traffic.", level: "essential" },
  { id: "curve", group: "warning", name: "Curve Ahead", kind: "Warning · Diamond", meaning: "Road bends ahead. Reduce speed BEFORE entering the curve, then steer smoothly through.", level: "caution" },
  { id: "winding", group: "warning", name: "Winding Road Ahead", kind: "Warning · Diamond", meaning: "Series of three or more alternating curves ahead. Lower your speed and stay strictly inside your lane.", level: "caution" },
  { id: "merge", group: "warning", name: "Merging Traffic", kind: "Warning · Diamond", meaning: "Another lane merges with yours ahead. Adjust speed or move left smoothly to share the road safely.", level: "essential" },
  { id: "added", group: "warning", name: "Added Lane", kind: "Warning · Diamond", meaning: "Entering traffic receives its own dedicated lane — no merge required. Stay in your lane.", level: "essential" },
  { id: "laneends", group: "warning", name: "Right Lane Ends", kind: "Warning · Diamond", meaning: "The right travel lane narrows and terminates ahead. Signal, shoulder-check, and merge left early.", level: "essential" },
  { id: "twoway", group: "warning", name: "Two-Way Traffic Ahead", kind: "Warning · Diamond", meaning: "You are leaving a one-way or divided roadway and entering two-way traffic. Keep right in your half.", level: "essential" },
  { id: "divided", group: "warning", name: "Divided Highway Begins", kind: "Warning · Diamond", meaning: "A physical centre median starts ahead. Keep right of the divider; left turns across it are blocked.", level: "caution" },
  { id: "slip", group: "warning", name: "Slippery When Wet", kind: "Warning · Diamond", meaning: "Pavement loses traction in rain, frost, or slush. Slow down, avoid sudden braking, and double your gap.", level: "caution" },
  { id: "ped", group: "warning", name: "Pedestrian Ahead", kind: "Warning · Diamond", meaning: "Pedestrians cross or walk along this roadway. Cover the brake and scan both shoulders.", level: "critical" },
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
  { value: "≤ 30 cm", label: "Curb Park Gap", detail: "2026 TSA maximum distance from right curb", tone: "emerald" },
  { value: "1.0 m", label: "Cyclist Clearance", detail: "Minimum passing gap (may cross yellow line when safe)", tone: "blue" },
  { value: "1.5 m", label: "Unmarked Crosswalk", detail: "Stop within 1.5 m back if no stop line or paint", tone: "caution" },
  { value: "5 / 7.5 / 10 / 15 m", label: "No-Stop Zones", detail: "5 hydrant/crosswalk · 7.5 corner · 10 sign · 15 rail", tone: "critical" },
  { value: "150 / 60 m", label: "Dim High Beams", detail: "150 m oncoming traffic · 60 m following behind", tone: "blue" },
  { value: "150 m", label: "Fire Truck / Scene", detail: "Never follow fire truck or park within 150 m of scene", tone: "critical" },
  { value: "2 sec / 4–6 sec", label: "Following Gap", detail: "2s dry pavement · 4–6s+ rain, fog, snow, or winter", tone: "emerald" },
  { value: "16 / 20 (80%)", label: "Written Pass Mark", detail: "Required on BOTH Rules (20 Qs) and Signs (20 Qs)", tone: "blue" },
  { value: "0.00%", label: "GDL Alcohol / Drugs", detail: "Zero tolerance through Class 7, 5N, and 5R stages", tone: "critical" },
];

export type DemeritRow = {
  offence: string;
  points: number;
  note: string;
};

export const demeritRows: DemeritRow[] = [
  { offence: "Passing a stopped school bus with flashing red lights", points: 6, note: "Instant Class 7 & 5N suspension" },
  { offence: "Stunting (50+ km/h over limit) or Racing", points: 6, note: "7-day vehicle seizure + instant GDL suspension" },
  { offence: "Careless and imprudent driving", points: 6, note: "Instant Class 7 & 5N suspension" },
  { offence: "Speeding 31+ km/h over posted limit", points: 4, note: "7-day roadside suspension + instant Class 7 suspension" },
  { offence: "Using a hand-held cell phone / texting while driving", points: 4, note: "Instant Class 7 suspension (even at red light)" },
  { offence: "Failing to yield to pedestrian in crosswalk / crossing guard", points: 4, note: "Instant Class 7 suspension" },
  { offence: "Running a red light or failing to stop at a stop sign", points: 4, note: "Automatic road test fail" },
  { offence: "Failing to Move Over for flashing emergency/tow vehicle", points: 4, note: "Slow to 60 km/h + change lane" },
  { offence: "Speeding 16–30 km/h over posted limit", points: 3, note: "Higher fine in work/school zones" },
  { offence: "Failing to yield right-of-way / Following too closely", points: 3, note: "Major examiner scoring fault" },
  { offence: "Speeding 1–15 km/h over / Improper lane change", points: 2, note: "Stay strictly at or under posted ceiling" },
  { offence: "Seat belt / child restraint violation", points: 2, note: "Driver responsible for passengers under 16" },
];

export const gdlThresholds = [
  { stage: "Class 7 (Learner)", warn: "Any offence", suspend: "4 points", duration: "6 months (delays road test)" },
  { stage: "Class 5N (Newly Licensed)", warn: "3 points", suspend: "6 points", duration: "6 months + 2-yr 5N reset" },
  { stage: "Full Class 5", warn: "4 pts letter · 6 pts interview", suspend: "10 points", duration: "6 months suspension" },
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

export const testCentres = [
  {
    name: "Halifax — Mount Hope / Bayers Lake",
    roads: "Commercial multi-lane arterials, Dunbrack / Lacewood / Bayers corridors, Hwy 102 & 111",
    watchFor: "40 km/h side-street drops, frequent Halifax Transit bus yields, steep residential hill parks, and brisk 100-series merges.",
  },
  {
    name: "Dartmouth — Baker Drive",
    roads: "Portland Street, Woodlawn Rd, Highway 111, Dartmouth Crossing",
    watchFor: "Active Woodlawn 30 km/h school zones, multi-lane roundabouts near Dartmouth Crossing, and busy right-turn merges onto Hwy 111.",
  },
  {
    name: "Lower Sackville",
    roads: "Sackville Drive, Stokil Dr, Pine Hill Dr, Highway 101",
    watchFor: "Quieter residential loops ideal for 3-point & parallel parks, sudden 30 km/h school zones, and Hwy 101 acceleration ramps.",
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
