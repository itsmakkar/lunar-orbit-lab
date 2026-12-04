import { PhaseId } from '../utils/lunarMath';

export interface MoonPhaseInfo {
  id: PhaseId;
  name: string;
  shortName: string;
  canonicalAngle: number;
  dayRange: string;
  directionLabel: 'Growing brighter (Waxing)' | 'Peak illumination' | 'Shrinking darker (Waning)' | 'Dark side facing Earth';
  shapeCueNorth: string;
  shapeCueSouth: string;
  kidSummary: string;
  kidAnalogy: string;
  kidParentTip: string;
  adultSummary: string;
  adultMechanics: string;
  funFact: string;
}

export const MOON_PHASES: MoonPhaseInfo[] = [
  {
    id: 'new-moon',
    name: 'New Moon',
    shortName: 'New',
    canonicalAngle: 0,
    dayRange: 'Day 0',
    directionLabel: 'Dark side facing Earth',
    shapeCueNorth: 'Hidden in the daytime sky near the Sun',
    shapeCueSouth: 'Hidden in the daytime sky near the Sun',
    kidSummary:
      'The Moon is sitting right between Earth and the Sun. Sunlight hits the far side of the Moon, so the side facing us is completely dark!',
    kidAnalogy:
      'Imagine holding a soccer ball up toward a bright lamp in a dark room—the side facing your eyes is in shadow even though the back of the ball is glowing.',
    kidParentTip:
      'Ask your child: "Is the Moon really gone, or is the sunlight just on its back?" Then point to the Space View to show the golden half is still shining!',
    adultSummary:
      'At 0° solar elongation (conjunction), the Moon lies nearly along the Earth–Sun line. Its sunlit hemisphere faces entirely away from Earth.',
    adultMechanics:
      'Because the Moon’s orbit is inclined 5.14° to the ecliptic, it usually passes north or south of the Sun; only exact node alignment produces a solar eclipse.',
    funFact: 'New Moon is the absolute best night of the month for stargazing because there is zero moonlight glare.',
  },
  {
    id: 'waxing-crescent',
    name: 'Waxing Crescent',
    shortName: 'Wax. Crescent',
    canonicalAngle: 45,
    dayRange: 'Days 1–6',
    directionLabel: 'Growing brighter (Waxing)',
    shapeCueNorth: 'Thin curved sliver lit on the right',
    shapeCueSouth: 'Thin curved sliver lit on the left',
    kidSummary:
      'The Moon has moved a little way around Earth, so we can peek at a tiny curved slice of its sunlit side! "Waxing" means growing bigger each night.',
    kidAnalogy:
      'Think of a fingernail clipping or a glowing banana smile! Look closely at the dark part too—Earth bounces sunlight back onto it, creating a faint glow called Earthshine.',
    kidParentTip:
      'Memory trick for kids: "Wax on!"—just like adding layers of candle wax, a waxing moon adds a little more light every evening.',
    adultSummary:
      'Between 0° and 90° elongation, Earth observers view less than half of the illuminated lunar hemisphere, producing a growing crescent.',
    adultMechanics:
      'During thin crescents, Earth appears nearly "Full" from the Moon’s surface, reflecting enough sunlight back to softly illuminate the Moon’s dark side (the Da Vinci glow).',
    funFact: 'Leonardo da Vinci was the first person to explain the soft glow on the dark side of a crescent Moon over 500 years ago!',
  },
  {
    id: 'first-quarter',
    name: 'First Quarter',
    shortName: 'First Quarter',
    canonicalAngle: 90,
    dayRange: 'Day 7.4',
    directionLabel: 'Growing brighter (Waxing)',
    shapeCueNorth: 'Right half brightly lit (D shape)',
    shapeCueSouth: 'Left half brightly lit (backwards D)',
    kidSummary:
      'Wait—why is it called a "Quarter" when it looks like a HALF Moon? Because the Moon has traveled one quarter (1/4) of the way around its full lap of Earth!',
    kidAnalogy:
      'Picture cutting a round cookie cleanly down the middle. From Earth, you see half of the sunlit side and half of the dark side at the exact same time.',
    kidParentTip:
      'Great daytime sky activity! Go outside around 4:00 PM during First Quarter—the Moon is already high in the blue afternoon sky!',
    adultSummary:
      'At 90° eastern quadrature, the Earth–Moon–Sun angle forms a right triangle, bisecting the visible lunar disc cleanly along the central meridian.',
    adultMechanics:
      'Sunlight strikes lunar craters along the terminator at a steep grazing angle, casting dramatic shadows that make First Quarter ideal for telescope viewing.',
    funFact: 'You can spot craters and lunar mountains best at First Quarter because sideways sunlight casts long, sharp shadows across the surface.',
  },
  {
    id: 'waxing-gibbous',
    name: 'Waxing Gibbous',
    shortName: 'Wax. Gibbous',
    canonicalAngle: 135,
    dayRange: 'Days 8–13',
    directionLabel: 'Growing brighter (Waxing)',
    shapeCueNorth: 'Mostly lit on the right, bulging outward',
    shapeCueSouth: 'Mostly lit on the left, bulging outward',
    kidSummary:
      'More than half of the Moon is shining now! "Gibbous" is an old Latin word meaning humped or bulging—like the back of a humpback whale.',
    kidAnalogy:
      'Imagine a beach ball that is almost fully blown up—just one tiny shadowed slice is left on the edge as the Moon races toward Full Moon.',
    kidParentTip:
      'Watch the sightline in the Space View: notice how Earth’s blue viewing zone now covers almost the whole golden sunlit half of the Moon!',
    adultSummary:
      'Between 90° and 180° elongation, illumination climbs from 50% toward 100%, creating a convex terminator bowing outward.',
    adultMechanics:
      'The Moon rises in the mid-afternoon and reaches culmination before midnight, making it one of the most frequently spotted phases during evening walks.',
    funFact: 'Apollo astronauts landed on the Moon during the Waxing Crescent to First Quarter window so craters had clear shadows without blinding overhead glare.',
  },
  {
    id: 'full-moon',
    name: 'Full Moon',
    shortName: 'Full',
    canonicalAngle: 180,
    dayRange: 'Day 14.8',
    directionLabel: 'Peak illumination',
    shapeCueNorth: 'Complete bright circle (100% lit)',
    shapeCueSouth: 'Complete bright circle (100% lit)',
    kidSummary:
      'Earth is now sitting between the Sun and the Moon, so the entire half of the Moon facing us is bathed in direct sunlight—a complete glowing circle!',
    kidAnalogy:
      'Stand with a flashlight behind your shoulder shining straight onto a ball in front of you: the whole face you see lights up brightly!',
    kidParentTip:
      'Kids often ask: "Why doesn’t Earth block the sunlight here?" Explain that the Moon’s path tilts slightly up or down like a tilted hula hoop—when it DOES line up, we get a red Lunar Eclipse!',
    adultSummary:
      'At 180° elongation (opposition), the Moon’s sunlit hemisphere aligns directly with the hemisphere facing Earth, reaching peak brightness.',
    adultMechanics:
      'Due to the opposition surge (coherent backscatter in lunar regolith), a Full Moon is actually ~10× brighter than a First or Third Quarter Moon, even though only twice as much area is lit.',
    funFact: 'A Full Moon always rises right around sunset and sets right around sunrise—it stays in the sky all night long.',
  },
  {
    id: 'waning-gibbous',
    name: 'Waning Gibbous',
    shortName: 'Wan. Gibbous',
    canonicalAngle: 225,
    dayRange: 'Days 16–21',
    directionLabel: 'Shrinking darker (Waning)',
    shapeCueNorth: 'Mostly lit on the left, slowly shrinking',
    shapeCueSouth: 'Mostly lit on the right, slowly shrinking',
    kidSummary:
      'Now the Moon starts its journey back toward the Sun. "Waning" means shrinking—every night, a small slice slips back into shadow.',
    kidAnalogy:
      'Think of "waning" like "waving goodbye" to the light a little bit at a time as the Moon circles around the back half of its orbit.',
    kidParentTip:
      'Compare Waxing Gibbous and Waning Gibbous in the visualiser: notice how the sunlit side switches from one side to the other!',
    adultSummary:
      'Past 180° opposition, the Moon’s western elongation decreases from 180° toward 90°. The sunlit portion shrinks from the trailing limb.',
    adultMechanics:
      'Moonrise delays by roughly 50 minutes each evening because the Moon advances ~12.2° eastward in its orbit every 24 hours.',
    funFact: 'The Moon rises about 50 minutes later every single night because Earth has to spin a little extra to catch up with the moving Moon.',
  },
  {
    id: 'third-quarter',
    name: 'Third Quarter',
    shortName: 'Third Quarter',
    canonicalAngle: 270,
    dayRange: 'Day 22.1',
    directionLabel: 'Shrinking darker (Waning)',
    shapeCueNorth: 'Left half brightly lit (backwards D)',
    shapeCueSouth: 'Right half brightly lit (D shape)',
    kidSummary:
      'Three-quarters of the Moon’s monthly trip is done! We see the opposite half lit up compared to First Quarter, and you can often spot it in the morning sky on the way to school.',
    kidAnalogy:
      'If First Quarter was the right half of a glowing cookie, Third Quarter is the left half—we’re simply looking at the sunlit ball from the opposite angle!',
    kidParentTip:
      'Challenge your child to spot the Third Quarter Moon at 8:00 AM on a clear morning—it proves the Moon is up during the day too!',
    adultSummary:
      'At 270° orbital longitude (western quadrature), Earth sits at a 90° angle again, exposing the opposite half of the sunlit lunar hemisphere.',
    adultMechanics:
      'During Third Quarter, Earth is actually moving roughly toward the Moon’s current position in our own orbit around the Sun—the Moon is "leading" Earth’s orbital path!',
    funFact: 'Also called "Last Quarter", this phase rises around midnight and sits high overhead right as the Sun comes up.',
  },
  {
    id: 'waning-crescent',
    name: 'Waning Crescent',
    shortName: 'Wan. Crescent',
    canonicalAngle: 315,
    dayRange: 'Days 23–28',
    directionLabel: 'Shrinking darker (Waning)',
    shapeCueNorth: 'Thin curved sliver lit on the left',
    shapeCueSouth: 'Thin curved sliver lit on the right',
    kidSummary:
      'Only a whisper-thin glowing sliver remains before the Moon finishes its 29.5-day trip and starts all over again at New Moon!',
    kidAnalogy:
      'Like the very last glowing smile of the Moon before it ducks back in front of the Sun to start a brand-new cycle.',
    kidParentTip:
      'Look at the Space View: drag the Moon the last tiny bit back to 0° and watch the crescent fade into a New Moon!',
    adultSummary:
      'Approaching 360° (0° conjunction), only a thin sliver along the sunward limb remains visible from Earth in the pre-dawn eastern sky.',
    adultMechanics:
      'The complete cycle from New Moon to New Moon takes 29.53 days (synodic month)—2.2 days longer than the 27.32-day sidereal orbit because Earth also orbits the Sun.',
    funFact: 'The English word "month" literally comes from the Old English word for "Moon", based on this 29.5-day cycle!',
  },
];

export const PHASE_MAP: Record<PhaseId, MoonPhaseInfo> = MOON_PHASES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<PhaseId, MoonPhaseInfo>
);

export interface LunarLandmark {
  name: string;
  kidName: string;
  /** Normalized coordinates on the Moon disc: u in [-1, 1] (right +), v in [-1, 1] (up +) */
  u: number;
  v: number;
  note: string;
}

export const LUNAR_LANDMARKS: LunarLandmark[] = [
  {
    name: 'Mare Tranquillitatis',
    kidName: 'Sea of Tranquility',
    u: 0.34,
    v: 0.14,
    note: 'Apollo 11 landed right here in 1969!',
  },
  {
    name: 'Mare Imbrium',
    kidName: 'Sea of Rains',
    u: -0.24,
    v: 0.44,
    note: 'One of the largest ancient lava plains on the Moon.',
  },
  {
    name: 'Tycho Crater',
    kidName: 'Tycho Crater',
    u: -0.11,
    v: -0.66,
    note: 'A young impact crater with bright splash rays stretching 1,500 km!',
  },
  {
    name: 'Oceanus Procellarum',
    kidName: 'Ocean of Storms',
    u: -0.58,
    v: 0.08,
    note: 'The biggest dark basalt plain on the Moon—not real water, cooled lava!',
  },
];

export interface QuizQuestion {
  id: string;
  type: 'drag-orbit' | 'multiple-choice';
  promptKid: string;
  promptAdult: string;
  targetPhaseId?: PhaseId;
  targetAngle?: number;
  toleranceDeg?: number;
  /** For multiple-choice questions that display an orbit angle */
  setupAngle?: number;
  options?: { id: string; label: string }[];
  correctOptionId?: string;
  explanationKid: string;
  explanationAdult: string;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1-full',
    type: 'drag-orbit',
    promptKid: 'Drag the Moon around Earth until someone on Earth sees a bright FULL MOON!',
    promptAdult: 'Position the Moon at opposition (180° elongation) to produce a Full Moon.',
    targetPhaseId: 'full-moon',
    targetAngle: 180,
    toleranceDeg: 16,
    explanationKid:
      'Spot on! When the Moon sits directly across from the Sun, the entire sunlit side faces Earth.',
    explanationAdult:
      'Correct. At 180° elongation, the sunlit hemisphere and Earth-facing hemisphere completely coincide.',
  },
  {
    id: 'q2-first-quarter',
    type: 'drag-orbit',
    promptKid: 'Move the Moon to make a FIRST QUARTER Moon (one quarter of the way around Earth, right half lit in the Northern Hemisphere)!',
    promptAdult: 'Move the Moon to 90° eastern quadrature (First Quarter).',
    targetPhaseId: 'first-quarter',
    targetAngle: 90,
    toleranceDeg: 16,
    explanationKid:
      'Awesome! At the top of the orbit, we see half of the lit side and half of the dark side—a quarter of the way through the month.',
    explanationAdult:
      'Correct. At 90° elongation, the Earth–Moon–Sun angle is 90°, illuminating 50% of the visible disc.',
  },
  {
    id: 'q3-myth',
    type: 'multiple-choice',
    promptKid: 'Big Mystery Check: What actually causes the dark part of a Crescent or Half Moon?',
    promptAdult: 'What physically produces the unilluminated portion of the Moon during its monthly phases?',
    setupAngle: 45,
    options: [
      { id: 'earth-shadow', label: 'Earth’s shadow falling onto the Moon' },
      { id: 'own-night', label: 'The Moon’s own nighttime side facing away from the Sun' },
      { id: 'clouds', label: 'Space clouds blocking part of the Moon' },
      { id: 'spinning-fast', label: 'The Moon turning its lights off every few days' },
    ],
    correctOptionId: 'own-night',
    explanationKid:
      'Yes! Half of the Moon is ALWAYS in its own nighttime shadow (just like Earth has night). Earth’s shadow only hits the Moon during a rare Lunar Eclipse!',
    explanationAdult:
      'Correct. Lunar phases are caused solely by viewing geometry of the Moon’s sunward hemisphere; Earth’s umbra only intersects the Moon during lunar eclipses.',
  },
  {
    id: 'q4-waxing-gibbous',
    type: 'drag-orbit',
    promptKid: 'Can you drag the Moon to make a WAXING GIBBOUS (more than half lit, getting closer to Full Moon)?',
    promptAdult: 'Position the Moon in the Waxing Gibbous phase (between 99° and 171° elongation).',
    targetPhaseId: 'waxing-gibbous',
    targetAngle: 135,
    toleranceDeg: 32,
    explanationKid:
      'Nailed it! Between First Quarter and Full Moon, the glowing part bulges past halfway—that’s a Waxing Gibbous!',
    explanationAdult:
      'Correct. Between eastern quadrature (90°) and opposition (180°), illumination increases from 50% toward 100%.',
  },
  {
    id: 'q5-daytime',
    type: 'multiple-choice',
    promptKid: 'You look up at 4:00 PM after school and see a bright Half Moon in the blue sky! Which phase is it most likely?',
    promptAdult: 'A quarter Moon is observed high in the afternoon sky around 4:00 PM local time. Which phase is it?',
    setupAngle: 90,
    options: [
      { id: 'new', label: 'New Moon' },
      { id: 'first-q', label: 'First Quarter' },
      { id: 'full', label: 'Full Moon' },
      { id: 'third-q', label: 'Third Quarter' },
    ],
    correctOptionId: 'first-q',
    explanationKid:
      'Brilliant! First Quarter rises around noon and is high in the sky at sunset—so it’s super easy to spot in the afternoon!',
    explanationAdult:
      'Correct. First Quarter rises around solar noon and transits around 6:00 PM, making it prominent in the afternoon sky.',
  },
  {
    id: 'q6-waning-crescent',
    type: 'drag-orbit',
    promptKid: 'Final Mission: Drag the Moon to a WANING CRESCENT—almost back to New Moon!',
    promptAdult: 'Place the Moon in the Waning Crescent phase (between 279° and 351° elongation).',
    targetPhaseId: 'waning-crescent',
    targetAngle: 315,
    toleranceDeg: 32,
    explanationKid:
      'Mission complete! Just a thin sliver of sunlight peeks around the edge right before the Moon finishes its 29.5-day orbit.',
    explanationAdult:
      'Correct. At 279°–351° elongation, the Moon approaches conjunction with a shrinking crescent visible before dawn.',
  },
];
