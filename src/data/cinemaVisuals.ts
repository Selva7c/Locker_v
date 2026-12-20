import shotSizesImg from '../assets/images/cinema_shot_sizes_1797742429481.jpg';
import shotsExtraImg from '../assets/images/cinema_shots_extra_1797745408890.jpg';
import anglesMainImg from '../assets/images/cinema_camera_angles_1797742428965.jpg';
import anglesExtraImg from '../assets/images/cinema_angles_extra_1797745407271.jpg';
import movesMainImg from '../assets/images/cinema_camera_movements_1797742429715.jpg';
import movesGridImg from '../assets/images/cinema_moves_grid_1797745410531.jpg';
import lightsMainImg from '../assets/images/cinema_lighting_setups_1797742430808.jpg';
import lightsExtraImg from '../assets/images/cinema_lights_extra_1797745412334.jpg';
import stylesGridImg from '../assets/images/cinema_styles_grid_1797745413287.jpg';
import lensesCutsImg from '../assets/images/cinema_lenses_cuts_1797745411252.jpg';
import lockerStudyImg from '../assets/images/cinema_locker_study_1797742433061.jpg';
import studioDiagramImg from '../assets/images/studio_builder_diagram_1797742431478.jpg';
import lockerCharactersImg from '../assets/images/locker_characters_grid_1797748976378.jpg';
import lockerEnvironmentsImg from '../assets/images/locker_environments_grid_1797748977262.jpg';
import cinemaAudioImg from '../assets/images/cinema_audio_music_grid_1797748978704.jpg';
import systemArchitectureImg from '../assets/images/system_architecture_plate_1797748979702.jpg';
import type { CharacterLock, EnvironmentLock } from '../types/shotPackage';

export type VisualQuadrant = 'tl' | 'tr' | 'bl' | 'br' | 'full';

export type VisualCategory =
  | 'shot_size'
  | 'camera_angle'
  | 'camera_motion'
  | 'lighting'
  | 'lens'
  | 'cut_type'
  | 'cinema_style'
  | 'audio_sound';

export type AudioSubcategory =
  | 'score'
  | 'ambience'
  | 'vfx'
  | 'foley'
  | 'transition'
  | 'dialogue';

export const AUDIO_SUBCATEGORIES: ReadonlyArray<{ id: AudioSubcategory; label: string }> = [
  { id: 'score', label: 'Score & Music' },
  { id: 'ambience', label: 'Ambience' },
  { id: 'vfx', label: 'Magic & Sci-Fi VFX' },
  { id: 'foley', label: 'Foley & Impacts' },
  { id: 'transition', label: 'Transitions & Risers' },
  { id: 'dialogue', label: 'Dialogue & Voices' },
];

export type AudioSamplePreset =
  // Score & Music (5)
  | 'heist_jazz'
  | 'melancholic_piano'
  | 'cyberpunk_synth'
  | 'epic_orchestral'
  | 'suspense_drone'
  // Ambience & Room Tone (4)
  | 'basement_ambience'
  | 'retro_diner'
  | 'rain_alley'
  | 'city_traffic'
  // Magic & Sci-Fi VFX (4)
  | 'wish_chime'
  | 'dissolve_fizz'
  | 'portal_boom'
  | 'glitch_spark'
  // Foley & Physical Impacts (4)
  | 'foley_pack'
  | 'locker_slam'
  | 'car_chase'
  | 'wet_footsteps'
  // Transitions & Risers (4)
  | 'whip_whoosh'
  | 'cinematic_riser'
  | 'heartbeat_thump'
  | 'comic_record_scratch'
  // Dialogue & Voices (3)
  | 'dialogue_sample'
  | 'voice_weary_mentor'
  | 'voice_hushed_whisper';

export interface CinemaVisualEntry {
  id: string;
  category: VisualCategory;
  code: string;
  name: string;
  framingSummary: string;
  beginnerExplain: string;
  promptKeyword: string;
  imageSrc: string;
  quadrant: VisualQuadrant;
  audioPreset?: AudioSamplePreset;
  audioSubcategory?: AudioSubcategory;
  mixDb?: string;
  elevenLabsTip?: string;
}

export const STUDIO_PLATES = {
  shotSizesImg,
  shotsExtraImg,
  anglesMainImg,
  anglesExtraImg,
  movesMainImg,
  movesGridImg,
  lightsMainImg,
  lightsExtraImg,
  stylesGridImg,
  lensesCutsImg,
  lockerStudyImg,
  studioDiagramImg,
  lockerCharactersImg,
  lockerEnvironmentsImg,
  cinemaAudioImg,
  systemArchitectureImg,
};

export const CINEMA_VISUALS: CinemaVisualEntry[] = [
  // ================= SHOT SIZES (10) =================
  {
    id: 'size-ecu',
    category: 'shot_size',
    code: 'ECU',
    name: 'Extreme Close-Up',
    framingSummary: 'Eyes, fingers, watch dial, or tiny clue',
    beginnerExplain:
      'Zooms super tight onto one tiny detail (an eye, ticking clock, or glowing key) to spike suspense.',
    promptKeyword: 'Extreme close-up macro shot, shallow depth of field',
    imageSrc: shotSizesImg,
    quadrant: 'tl',
  },
  {
    id: 'size-cu',
    category: 'shot_size',
    code: 'CU',
    name: 'Close-Up',
    framingSummary: 'Full face or hero object filling the frame',
    beginnerExplain:
      'Fills the screen with a character face so the viewer feels their exact emotion with zero distraction.',
    promptKeyword: 'Close-up portrait framing, 85mm lens, soft background bokeh',
    imageSrc: shotsExtraImg,
    quadrant: 'tl',
  },
  {
    id: 'size-mcu',
    category: 'shot_size',
    code: 'MCU',
    name: 'Medium Close-Up',
    framingSummary: 'Chest and shoulders up',
    beginnerExplain:
      'The classic talking-scene shot—close enough to read facial expressions while still showing shoulders and outfit.',
    promptKeyword: 'Medium close-up from chest up, 50mm cinema lens',
    imageSrc: shotSizesImg,
    quadrant: 'tr',
  },
  {
    id: 'size-ms',
    category: 'shot_size',
    code: 'MS',
    name: 'Medium Shot',
    framingSummary: 'Waist up with hand props',
    beginnerExplain:
      'Shows the person from the waist up so you can see hand gestures, body language, and what they are holding.',
    promptKeyword: 'Medium shot from waist up, eye-level 35mm lens',
    imageSrc: shotsExtraImg,
    quadrant: 'tr',
  },
  {
    id: 'size-mws',
    category: 'shot_size',
    code: 'MWS',
    name: 'Medium Wide / Cowboy Shot',
    framingSummary: 'Knees up inside the scene',
    beginnerExplain:
      'Frames from the knees up so you see both the character posture and the room or street behind them.',
    promptKeyword: 'Medium-wide shot from knees up, balanced environment framing',
    imageSrc: shotsExtraImg,
    quadrant: 'bl',
  },
  {
    id: 'size-ws',
    category: 'shot_size',
    code: 'WS',
    name: 'Wide / Establishing Shot',
    framingSummary: 'Full body + full room geography',
    beginnerExplain:
      'Steps way back to show the entire room or street so the audience instantly knows where the scene takes place.',
    promptKeyword: 'Wide establishing shot, 24mm lens, full room architecture visible',
    imageSrc: shotSizesImg,
    quadrant: 'bl',
  },
  {
    id: 'size-ews',
    category: 'shot_size',
    code: 'EWS',
    name: 'Extreme Wide Shot',
    framingSummary: 'Huge city or landscape, tiny subject',
    beginnerExplain:
      'Makes the character look tiny inside a massive cityscape or landscape to communicate scale or loneliness.',
    promptKeyword: 'Extreme wide epic establishing vista, distant tiny silhouette',
    imageSrc: shotsExtraImg,
    quadrant: 'br',
  },
  {
    id: 'size-pov',
    category: 'shot_size',
    code: 'POV',
    name: 'First-Person POV',
    framingSummary: 'Camera acts as the character eyes',
    beginnerExplain:
      'Puts the camera right where the character eyes are—you see their hands holding a key or opening a door.',
    promptKeyword: 'First-person POV shot looking down at gloved hands, 28mm wide',
    imageSrc: shotSizesImg,
    quadrant: 'br',
  },
  {
    id: 'size-ots',
    category: 'shot_size',
    code: 'OTS',
    name: 'Over-the-Shoulder',
    framingSummary: 'Framed past one person shoulder onto another',
    beginnerExplain:
      'Shoots past the blurred shoulder of one character onto the person they are talking to—great for conversations.',
    promptKeyword: 'Over-the-shoulder shot, blurred foreground shoulder, sharp subject',
    imageSrc: anglesMainImg,
    quadrant: 'br',
  },
  {
    id: 'size-two',
    category: 'shot_size',
    code: '2-SHOT',
    name: 'Two-Shot',
    framingSummary: 'Two characters side-by-side in one frame',
    beginnerExplain:
      'Keeps two people inside the same frame at once to show their relationship, tension, or shared reaction.',
    promptKeyword: 'Balanced cinematic two-shot of two characters talking across table',
    imageSrc: anglesExtraImg,
    quadrant: 'br',
  },

  // ================= CAMERA ANGLES (6) =================
  {
    id: 'angle-eye',
    category: 'camera_angle',
    code: 'EYE',
    name: 'Eye-Level Angle',
    framingSummary: 'Camera sits at natural eye height',
    beginnerExplain:
      'Neutral, friendly, and grounded—places the audience on equal footing with the character.',
    promptKeyword: 'Eye-level neutral camera height, natural perspective',
    imageSrc: anglesMainImg,
    quadrant: 'tr',
  },
  {
    id: 'angle-low',
    category: 'camera_angle',
    code: 'LOW',
    name: 'Low-Angle Shot',
    framingSummary: 'Camera sits low and tilts upward',
    beginnerExplain:
      'Looking up at a character makes them appear heroic, powerful, tall, or intimidating.',
    promptKeyword: 'Dramatic low-angle shot looking up, heroic silhouette',
    imageSrc: anglesMainImg,
    quadrant: 'tl',
  },
  {
    id: 'angle-high',
    category: 'camera_angle',
    code: 'HIGH',
    name: 'High-Angle Shot',
    framingSummary: 'Camera sits above looking down',
    beginnerExplain:
      'Looking down makes a character feel vulnerable, cornered, or reveals a busy floor layout below.',
    promptKeyword: 'High-angle downward shot looking at subject below',
    imageSrc: anglesMainImg,
    quadrant: 'bl',
  },
  {
    id: 'angle-dutch',
    category: 'camera_angle',
    code: 'DUTCH',
    name: 'Dutch / Canted Tilt',
    framingSummary: 'Horizon line tilted diagonally',
    beginnerExplain:
      'Tilts the camera sideways so the walls slant—instantly signals panic, weirdness, or psychological chaos.',
    promptKeyword: 'Dutch canted angle, tilted diagonal horizon, unsettling mood',
    imageSrc: anglesExtraImg,
    quadrant: 'tl',
  },
  {
    id: 'angle-bird',
    category: 'camera_angle',
    code: 'TOP-90°',
    name: "Bird's-Eye / Overhead 90°",
    framingSummary: 'Straight down like a map or drone',
    beginnerExplain:
      'Looks straight down at 90 degrees—turns rooms, alleys, or tables into crisp geometric patterns.',
    promptKeyword: 'Top-down 90-degree overhead bird-eye shot',
    imageSrc: anglesExtraImg,
    quadrant: 'tr',
  },
  {
    id: 'angle-worm',
    category: 'camera_angle',
    code: 'WORM',
    name: "Worm's-Eye Ground Angle",
    framingSummary: 'Camera resting right on the pavement',
    beginnerExplain:
      'Places the lens flat on the ground looking up—makes footsteps, cars, and buildings feel gigantic.',
    promptKeyword: 'Extreme worm-eye ground-level shot looking steeply upward',
    imageSrc: anglesExtraImg,
    quadrant: 'bl',
  },

  // ================= CAMERA MOVEMENTS (7) =================
  {
    id: 'move-static',
    category: 'camera_motion',
    code: 'STATIC',
    name: 'Static Lock-Off',
    framingSummary: 'Tripod locked completely still',
    beginnerExplain:
      'The camera does not move at all. Best choice for AI video when you want clean faces, comedy, or tricky VFX.',
    promptKeyword: 'Static locked-off tripod camera, zero camera shake',
    imageSrc: movesGridImg,
    quadrant: 'tl',
  },
  {
    id: 'move-push',
    category: 'camera_motion',
    code: 'DOLLY IN',
    name: 'Slow Dolly Push-In',
    framingSummary: 'Camera glides smoothly forward on rails',
    beginnerExplain:
      'Smoothly rolls closer toward the character face to build quiet suspense or signal a big realization.',
    promptKeyword: 'Slow smooth dolly push-in forward toward subject',
    imageSrc: movesGridImg,
    quadrant: 'tr',
  },
  {
    id: 'move-track',
    category: 'camera_motion',
    code: 'TRACK',
    name: 'Lateral Tracking Dolly',
    framingSummary: 'Camera glides sideways beside moving action',
    beginnerExplain:
      'Moves sideways at the exact same speed as a running person or car so the viewer feels like they are right beside them.',
    promptKeyword: 'Smooth lateral tracking shot moving parallel alongside subject',
    imageSrc: movesGridImg,
    quadrant: 'bl',
  },
  {
    id: 'move-crane',
    category: 'camera_motion',
    code: 'CRANE',
    name: 'Crane / Jib Vertical Sweep',
    framingSummary: 'Camera rises high into the air',
    beginnerExplain:
      'Lifts smoothly upward on a tall arm to reveal the whole street, room, or grand ending scene.',
    promptKeyword: 'Sweeping upward crane jib shot rising over the scene',
    imageSrc: movesGridImg,
    quadrant: 'br',
  },
  {
    id: 'move-orbit',
    category: 'camera_motion',
    code: 'ORBIT',
    name: '360° Arc / Orbit Rig',
    framingSummary: 'Camera circles smoothly around the hero',
    beginnerExplain:
      'Circles around a standing character while keeping them centered—used for epic reveals and heroic pauses.',
    promptKeyword: 'Smooth 180-degree orbital arc camera movement circling subject',
    imageSrc: movesMainImg,
    quadrant: 'full',
  },
  {
    id: 'move-whip',
    category: 'camera_motion',
    code: 'WHIP',
    name: 'Whip Pan / Snap Motion',
    framingSummary: 'Ultra-fast horizontal swivel with motion blur',
    beginnerExplain:
      'Swings the camera sideways super fast to create kinetic shock, comedy punchlines, or hidden cuts.',
    promptKeyword: 'Energetic fast whip pan with directional motion blur',
    imageSrc: movesGridImg,
    quadrant: 'bl',
  },
  {
    id: 'move-handheld',
    category: 'camera_motion',
    code: 'HANDHELD',
    name: 'Handheld Documentary Sway',
    framingSummary: 'Natural human breathing & micro-shake',
    beginnerExplain:
      'Held on the operator shoulder so tiny natural shakes make the scene feel raw, urgent, and real.',
    promptKeyword: 'Subtle organic handheld camera sway, documentary immediacy',
    imageSrc: stylesGridImg,
    quadrant: 'tr',
  },

  // ================= LIGHTING SETUPS (8) =================
  {
    id: 'light-fluorescent',
    category: 'lighting',
    code: '4800K',
    name: 'Industrial Overhead Fluorescent',
    framingSummary: 'Cool greenish-teal ceiling tubes',
    beginnerExplain:
      'Harsh ceiling tube light (around 4800K)—gives basements, corridors, and offices a moody, gritty feel.',
    promptKeyword: 'Flickering 4800K overhead industrial fluorescent tubes, cool teal cast',
    imageSrc: lightsMainImg,
    quadrant: 'tl',
  },
  {
    id: 'light-practical',
    category: 'lighting',
    code: '2700K',
    name: 'Warm Practical Lamp Key',
    framingSummary: 'Visible glowing amber desk/pendant lamps',
    beginnerExplain:
      'Light comes from a real lamp visible in the room (2700K amber)—feels cozy, nostalgic, and grounded.',
    promptKeyword: 'Warm 2700K practical pendant lamp key light, soft cozy shadows',
    imageSrc: lightsMainImg,
    quadrant: 'tr',
  },
  {
    id: 'light-moon-rim',
    category: 'lighting',
    code: 'RIM',
    name: 'Night Rim & Backlight Silhouette',
    framingSummary: 'Cool bright edge outline in darkness',
    beginnerExplain:
      'Shines a light from behind the subject to trace a crisp glowing rim around their hair and shoulders.',
    promptKeyword: 'Dramatic cool blue moonlight rim backlight, wet specular highlights',
    imageSrc: lightsMainImg,
    quadrant: 'bl',
  },
  {
    id: 'light-neon',
    category: 'lighting',
    code: 'NEON',
    name: 'Dual Neon Cyan / Magenta Spill',
    framingSummary: 'Saturated electric color splashes on skin & wet floors',
    beginnerExplain:
      'Paints two opposite neon colors across the scene—ideal for sci-fi, magic, VIP clubs, and night streets.',
    promptKeyword: 'High-contrast cyan and magenta neon spill reflecting on wet asphalt',
    imageSrc: lightsMainImg,
    quadrant: 'br',
  },
  {
    id: 'light-3point',
    category: 'lighting',
    code: '3-POINT',
    name: 'Classic Three-Point Studio Rig',
    framingSummary: 'Key + soft Fill + crisp Back hair light',
    beginnerExplain:
      'The gold-standard balanced lighting setup: main light on one side, gentle fill on the other, rim behind.',
    promptKeyword: 'Balanced cinematic three-point lighting, soft key, subtle fill and rim',
    imageSrc: lightsExtraImg,
    quadrant: 'tl',
  },
  {
    id: 'light-lowkey',
    category: 'lighting',
    code: 'NOIR',
    name: 'Low-Key Chiaroscuro Shadows',
    framingSummary: 'Deep black shadows + razor-sharp light slices',
    beginnerExplain:
      'Leaves most of the frame in deep shadow with one sharp beam of light—classic thriller and mystery mood.',
    promptKeyword: 'Low-key chiaroscuro lighting, venetian blind shadows, deep contrast',
    imageSrc: lightsExtraImg,
    quadrant: 'tr',
  },
  {
    id: 'light-highkey',
    category: 'lighting',
    code: 'HIGH-KEY',
    name: 'High-Key Bright & Airy',
    framingSummary: 'Clean, bright, soft shadowless light',
    beginnerExplain:
      'Floods the room with bright, clean daylight so shadows nearly disappear—great for comedy and commercials.',
    promptKeyword: 'Bright high-key diffused daylight, clean shadowless studio look',
    imageSrc: lightsExtraImg,
    quadrant: 'bl',
  },
  {
    id: 'light-volumetric',
    category: 'lighting',
    code: 'GOD RAYS',
    name: 'Volumetric Haze & God Rays',
    framingSummary: 'Visible sunbeams slicing through dust or fog',
    beginnerExplain:
      'Light beams become solid visible shafts in misty air—adds instant cinematic depth and magical atmosphere.',
    promptKeyword: 'Volumetric golden god rays slicing through dusty air haze',
    imageSrc: lightsExtraImg,
    quadrant: 'br',
  },

  // ================= LENSES & DEPTH OF FIELD (3) =================
  {
    id: 'lens-wide',
    category: 'lens',
    code: '24MM',
    name: 'Wide-Angle Lens (24mm)',
    framingSummary: 'Stretches space, keeps foreground & background sharp',
    beginnerExplain:
      'Pulls in huge architectural depth and makes chases or rooms feel bigger and faster.',
    promptKeyword: '24mm wide-angle cinema lens, deep depth of field, dynamic perspective',
    imageSrc: lensesCutsImg,
    quadrant: 'tl',
  },
  {
    id: 'lens-standard',
    category: 'lens',
    code: '50MM',
    name: 'Standard Cinema Lens (50mm)',
    framingSummary: 'Matches natural human eye proportions',
    beginnerExplain:
      'Looks just like how our own eyes see the world—zero distortion, flattering faces, natural background blur.',
    promptKeyword: '50mm prime cinema lens, natural human perspective, balanced bokeh',
    imageSrc: lensesCutsImg,
    quadrant: 'tr',
  },
  {
    id: 'lens-tele',
    category: 'lens',
    code: '85MM+',
    name: 'Telephoto / Macro Lens (85mm–100mm)',
    framingSummary: 'Creamy blurred background, razor-sharp subject',
    beginnerExplain:
      'Melts messy backgrounds into soft glowing circles (bokeh) so the viewer eyes snap straight to the hero.',
    promptKeyword: '85mm telephoto prime lens, shallow f/1.4 depth of field, creamy bokeh',
    imageSrc: lensesCutsImg,
    quadrant: 'bl',
  },

  // ================= EDITING & CUT TYPES (4) =================
  {
    id: 'cut-hard',
    category: 'cut_type',
    code: 'HARD CUT',
    name: 'Hard Cut (Standard Edit)',
    framingSummary: 'Instant jump from Shot A to Shot B',
    beginnerExplain:
      'The most common edit in cinema—snaps cleanly from one angle to the next without fades or effects.',
    promptKeyword: 'Clean instantaneous hard cut between action beats',
    imageSrc: lockerStudyImg,
    quadrant: 'full',
  },
  {
    id: 'cut-match',
    category: 'cut_type',
    code: 'MATCH CUT',
    name: 'Graphic Match Cut',
    framingSummary: 'Links two scenes using a matching shape or motion',
    beginnerExplain:
      'Cuts from one circular shape or movement straight into a different scene with the same shape (like a coin to a moon).',
    promptKeyword: 'Seamless graphic match cut bridging matching silhouettes',
    imageSrc: lensesCutsImg,
    quadrant: 'br',
  },
  {
    id: 'cut-whip',
    category: 'cut_type',
    code: 'WHIP CUT',
    name: 'Whip-Pan Transition',
    framingSummary: 'Fast blur hides the cut between two rooms',
    beginnerExplain:
      'Blurs out the end of Shot A and blurs into Shot B at the same speed so two locations feel seamlessly joined.',
    promptKeyword: 'Whip-pan blurred motion transition connecting two locations',
    imageSrc: movesGridImg,
    quadrant: 'bl',
  },
  {
    id: 'cut-dissolve',
    category: 'cut_type',
    code: 'DISSOLVE',
    name: 'Cross-Dissolve / Magic Morph',
    framingSummary: 'Shot A softly fades into Shot B',
    beginnerExplain:
      'Gently blends one shot into the next to show time passing, memories, or magical transformations.',
    promptKeyword: 'Smooth cross-dissolve transition with glowing particle blend',
    imageSrc: lightsExtraImg,
    quadrant: 'br',
  },
  {
    id: 'cut-jcut',
    category: 'cut_type',
    code: 'J-CUT',
    name: 'J-Cut (Audio Leads Picture)',
    framingSummary: 'Next scene sound starts 1–2 seconds before the cut',
    beginnerExplain:
      'You hear the next room sound or voice BEFORE the video cuts—pulls the viewer smoothly into the upcoming shot.',
    promptKeyword: 'J-cut audio lead transition, upcoming scene sound enters before picture cut',
    imageSrc: cinemaAudioImg,
    quadrant: 'tr',
  },
  {
    id: 'cut-lcut',
    category: 'cut_type',
    code: 'L-CUT',
    name: 'L-Cut (Audio Trails Picture)',
    framingSummary: 'Previous voice continues over a reaction shot',
    beginnerExplain:
      'Keeps the speaker voice playing while we cut to the listener face—gold-standard dialogue editing in movies.',
    promptKeyword: 'L-cut reaction shot transition, speaker dialogue continues over listener close-up',
    imageSrc: shotsExtraImg,
    quadrant: 'bl',
  },

  // ================= CINEMATOGRAPHY STYLES (5) =================
  {
    id: 'style-noir',
    category: 'cinema_style',
    code: 'NEO-NOIR',
    name: 'Neo-Noir Detective',
    framingSummary: 'Rain-slicked streets, shadows & glowing streetlights',
    beginnerExplain:
      'Dark moody contrast, wet asphalt reflections, and lone figures under warm sodium lamps.',
    promptKeyword: 'Neo-noir cinematography, rain-slicked street, high-contrast shadows',
    imageSrc: stylesGridImg,
    quadrant: 'tl',
  },
  {
    id: 'style-verite',
    category: 'cinema_style',
    code: 'VERITE',
    name: 'Natural Documentary Verite',
    framingSummary: 'Daylight, candid handheld framing, lived-in realism',
    beginnerExplain:
      'Feels like real unscripted life—soft window daylight, honest faces, and natural film grain.',
    promptKeyword: 'Naturalistic documentary verite style, soft daylight, subtle 35mm grain',
    imageSrc: stylesGridImg,
    quadrant: 'tr',
  },
  {
    id: 'style-cyberpunk',
    category: 'cinema_style',
    code: 'SCI-FI',
    name: 'Sci-Fi Cyberpunk Anamorphic',
    framingSummary: 'Holograms, cyan/magenta glow & wide lens flares',
    beginnerExplain:
      'Futuristic neon skylines, misty depth, reflective glass, and signature horizontal lens flares.',
    promptKeyword: 'Cyberpunk sci-fi anamorphic style, neon holograms, atmospheric mist',
    imageSrc: stylesGridImg,
    quadrant: 'bl',
  },
  {
    id: 'style-indie',
    category: 'cinema_style',
    code: 'INDIE',
    name: 'Golden-Hour Intimate Indie',
    framingSummary: 'Warm sunset glow, 35mm pastel warmth',
    beginnerExplain:
      'Soft golden sunlight, warm nostalgic film colors, and quiet emotional portraits.',
    promptKeyword: 'Warm golden-hour indie cinema look, 35mm Kodak film texture, dreamy bokeh',
    imageSrc: stylesGridImg,
    quadrant: 'br',
  },
  {
    id: 'style-stylized3d',
    category: 'cinema_style',
    code: '3D CGI',
    name: 'Stylized 3D Miniature Cinema',
    framingSummary: 'Tactile shaders, expressive rigs & dramatic room lights',
    beginnerExplain:
      'Combines Pixar-like expressive characters with real cinema lenses, practical lamps, and gritty set textures.',
    promptKeyword: 'Stylized 3D CGI miniature look, tactile shaders, cinematic practical lighting',
    imageSrc: lockerStudyImg,
    quadrant: 'full',
  },

  // ================= AUDIO, SCORE, FOLEY & DIALOGUE (24 PLAYABLE SAMPLES) =================
  // --- SCORE & MUSIC (5) ---
  {
    id: 'audio-heist-jazz',
    category: 'audio_sound',
    audioSubcategory: 'score',
    code: 'SCORE · 118 BPM',
    mixDb: '-14 dB',
    name: 'Heist-Jazz Brass & Upright Bass Groove',
    framingSummary: 'Playful walking bassline, muted brass stabs & brushed snare',
    beginnerExplain:
      'Drives escalation montages, clever schemes, and comedic momentum—gives scenes instant mischievous movie energy.',
    promptKeyword:
      'Playful heist-jazz brass and upright-bass groove (118 BPM), snappy brushed snare percussion',
    imageSrc: cinemaAudioImg,
    quadrant: 'tl',
    audioPreset: 'heist_jazz',
    elevenLabsTip: 'ElevenLabs Music/SFX: "upbeat playful heist jazz upright bass walking groove with muted trumpet stabs, 118 bpm"',
  },
  {
    id: 'audio-melancholic-piano',
    category: 'audio_sound',
    audioSubcategory: 'score',
    code: 'SCORE · 68 BPM',
    mixDb: '-14 dB',
    name: 'Melancholic Solo Piano & Warm Pad',
    framingSummary: 'Sparse emotional felt-piano notes over soft string air',
    beginnerExplain:
      'Slows the entire film down for heartbreak, quiet truths, or bittersweet endings so every tear and glance lands.',
    promptKeyword:
      'Sparse melancholic solo felt piano melody (68 BPM) with gentle warm ambient string pad',
    imageSrc: stylesGridImg,
    quadrant: 'br',
    audioPreset: 'melancholic_piano',
    elevenLabsTip: 'ElevenLabs SFX/Music: "sparse melancholic solo upright piano notes with soft warm room reverb, slow emotional cinema"',
  },
  {
    id: 'audio-cyberpunk-synth',
    category: 'audio_sound',
    audioSubcategory: 'score',
    code: 'SCORE · 112 BPM',
    mixDb: '-12 dB',
    name: 'Cyberpunk Neon Synthwave Pulse',
    framingSummary: 'Driving analog sawtooth arpeggio & deep sub kick',
    beginnerExplain:
      'Injects futuristic adrenaline into night rides, VIP clubs, AI showcases, and glowing sci-fi montages.',
    promptKeyword:
      'Driving cyberpunk analog synthwave arpeggio (112 BPM), deep punchy sub-bass pulse, neon nocturnal energy',
    imageSrc: stylesGridImg,
    quadrant: 'bl',
    audioPreset: 'cyberpunk_synth',
    elevenLabsTip: 'ElevenLabs SFX/Music: "pulsing cyberpunk analog synth bass arpeggio, dark neon futuristic drive, 112 bpm"',
  },
  {
    id: 'audio-epic-orchestral',
    category: 'audio_sound',
    audioSubcategory: 'score',
    code: 'SCORE · 84 BPM',
    mixDb: '-12 dB',
    name: 'Epic Orchestral Brass & String Swell',
    framingSummary: 'Rising low horns, sweeping strings & timpani climax',
    beginnerExplain:
      'Elevates wide crane reveals, hero awakenings, and grand finale shots into big-screen theatrical spectacle.',
    promptKeyword:
      'Sweeping cinematic orchestral swell with warm French horns, soaring strings, and deep timpani finish',
    imageSrc: lockerEnvironmentsImg,
    quadrant: 'br',
    audioPreset: 'epic_orchestral',
    elevenLabsTip: 'ElevenLabs SFX/Music: "cinematic orchestral brass and string crescendo ending in deep timpani drum hit"',
  },
  {
    id: 'audio-suspense-drone',
    category: 'audio_sound',
    audioSubcategory: 'score',
    code: 'SCORE · 96 BPM',
    mixDb: '-16 dB',
    name: 'Thriller Sub-Bass Drone & Ticking Clock',
    framingSummary: 'Low dissonant hum paired with sharp countdown ticks',
    beginnerExplain:
      'Locks the audience on edge whenever a secret rule, ticking timer (09:00:00), or hidden threat approaches.',
    promptKeyword:
      'Tense low thriller sub-bass drone layered with crisp rhythmic ticking clock countdown',
    imageSrc: lightsExtraImg,
    quadrant: 'tr',
    audioPreset: 'suspense_drone',
    elevenLabsTip: 'ElevenLabs SFX: "dark suspenseful low sub-bass drone with steady crisp mechanical clock ticks"',
  },

  // --- AMBIENCE & ROOM TONE (4) ---
  {
    id: 'audio-ambient-basement',
    category: 'audio_sound',
    audioSubcategory: 'ambience',
    code: 'AMBIENCE · 60HZ',
    mixDb: '-22 dB',
    name: 'Quiet Basement Hum & Dripping Pipes',
    framingSummary: 'Low 60Hz fluorescent buzz + sparse echoing water drips',
    beginnerExplain:
      'Fills silence so a damp basement or corridor feels real and tense instead of dead empty—never skip room tone!',
    promptKeyword:
      'Quiet 60Hz overhead fluorescent hum, damp basement room tone, echoing dripping pipes',
    imageSrc: cinemaAudioImg,
    quadrant: 'tr',
    audioPreset: 'basement_ambience',
    elevenLabsTip: 'ElevenLabs SFX: "quiet basement fluorescent tube hum with slow echoing water pipe drips, seamless loop"',
  },
  {
    id: 'audio-retro-diner',
    category: 'audio_sound',
    audioSubcategory: 'ambience',
    code: 'AMBIENCE · DINER',
    mixDb: '-18 dB',
    name: 'Retro Diner Chatter & Cup Clinks',
    framingSummary: 'Warm muffled background voices, coffee pours & silverware',
    beginnerExplain:
      'Makes restaurants and cafes feel alive and lived-in while keeping foreground character dialogue super clear.',
    promptKeyword:
      'Warm retro diner ambience with soft muffled patron chatter, subtle coffee cup and cutlery clinks',
    imageSrc: lockerEnvironmentsImg,
    quadrant: 'bl',
    audioPreset: 'retro_diner',
    elevenLabsTip: 'ElevenLabs SFX: "cozy retro diner interior room tone, soft muffled background chatter and occasional ceramic cup clinks"',
  },
  {
    id: 'audio-rain-alley',
    category: 'audio_sound',
    audioSubcategory: 'ambience',
    code: 'AMBIENCE · RAIN',
    mixDb: '-20 dB',
    name: 'Midnight Rain & Wet Alley Thunder',
    framingSummary: 'Steady rainfall on pavement with distant low rumble',
    beginnerExplain:
      'Pairs naturally with wet specular reflections and cool blue moonlight rim lights for instant noir atmosphere.',
    promptKeyword:
      'Steady midnight rain pattering on wet brick alley pavement with soft distant rolling thunder',
    imageSrc: lockerEnvironmentsImg,
    quadrant: 'tr',
    audioPreset: 'rain_alley',
    elevenLabsTip: 'ElevenLabs SFX: "steady night rain falling on wet city asphalt alley with gentle distant thunder rumble"',
  },
  {
    id: 'audio-city-traffic',
    category: 'audio_sound',
    audioSubcategory: 'ambience',
    code: 'AMBIENCE · CITY',
    mixDb: '-22 dB',
    name: 'Night City Wind & Passing Traffic Bed',
    framingSummary: 'Low distant urban wash with soft passing vehicle air',
    beginnerExplain:
      'Grounds exterior street and bus-stop scenes so outdoor dialogue never sounds like it was recorded in a closet.',
    promptKeyword:
      'Subtle late-night city street ambience, distant highway hum, gentle cool breeze and passing car wash',
    imageSrc: stylesGridImg,
    quadrant: 'tl',
    audioPreset: 'city_traffic',
    elevenLabsTip: 'ElevenLabs SFX: "quiet midnight city street ambience with distant traffic hum and one passing car whoosh"',
  },

  // --- MAGIC & SCI-FI VFX (4) ---
  {
    id: 'audio-wish-chime',
    category: 'audio_sound',
    audioSubcategory: 'vfx',
    code: 'MAGIC SFX',
    mixDb: '-4 dB',
    name: 'Crystalline Wish Chime + Low Whoosh',
    framingSummary: 'Shimmering high bell arpeggio layered with deep sub-bass swell',
    beginnerExplain:
      'Combines a bright sparkle on top with a heavy chest-thumping whoosh underneath so magic feels both wondrous and powerful.',
    promptKeyword:
      'High-pitched crystalline magical chime layered with deep cinematic low sub-bass whoosh',
    imageSrc: cinemaAudioImg,
    quadrant: 'bl',
    audioPreset: 'wish_chime',
    elevenLabsTip: 'ElevenLabs SFX: "high crystalline sparkle chime arpeggio layered with deep warm cinematic whoosh"',
  },
  {
    id: 'audio-dissolve-fizz',
    category: 'audio_sound',
    audioSubcategory: 'vfx',
    code: 'VFX · FIZZ',
    mixDb: '-6 dB',
    name: 'Crackling 9-Hour Dissolve Fizz',
    framingSummary: 'Sparkling high-frequency crackle fading into airy dust shimmer',
    beginnerExplain:
      'Tells the audience instantly that a magical object, clone, or costume is disintegrating into glowing golden particles.',
    promptKeyword:
      'Crisp crackling spark fizz dissolving into airy shimmering golden dust particles',
    imageSrc: lightsExtraImg,
    quadrant: 'br',
    audioPreset: 'dissolve_fizz',
    elevenLabsTip: 'ElevenLabs SFX: "magical crackling static fizz dissolving softly into shimmering sand dust particles"',
  },
  {
    id: 'audio-portal-boom',
    category: 'audio_sound',
    audioSubcategory: 'vfx',
    code: 'VFX · BOOM',
    mixDb: '-2 dB',
    name: 'White-Out Energy Eruption & Bass Boom',
    framingSummary: 'Rapid energy charge culminating in a massive sub-bass drop',
    beginnerExplain:
      'Sells blinding light eruptions, supernatural portals, or dramatic title-card flash cuts with cinema-theater impact.',
    promptKeyword:
      'Escalating magical energy charge erupting into a thunderous low sub-bass cinema boom',
    imageSrc: lightsMainImg,
    quadrant: 'br',
    audioPreset: 'portal_boom',
    elevenLabsTip: 'ElevenLabs SFX: "supernatural golden energy build up exploding into massive deep cinematic sub-bass boom"',
  },
  {
    id: 'audio-glitch-spark',
    category: 'audio_sound',
    audioSubcategory: 'vfx',
    code: 'VFX · ZAP',
    mixDb: '-5 dB',
    name: 'Electric Phone Snap & Glitch Spark',
    framingSummary: 'Sharp plastic snap followed by erratic electric crackle',
    beginnerExplain:
      'Highlights broken gadgets, faulty fluorescent tubes, neon sign flickers, or sci-fi hologram glitches.',
    promptKeyword:
      'Sharp snapping plastic sound followed by crisp short-circuit electric spark and digital glitch',
    imageSrc: shotSizesImg,
    quadrant: 'tl',
    audioPreset: 'glitch_spark',
    elevenLabsTip: 'ElevenLabs SFX: "sharp headphone jack snap with crackling electrical short circuit sparks, close mic"',
  },

  // --- FOLEY & PHYSICAL IMPACTS (4) ---
  {
    id: 'audio-foley-impacts',
    category: 'audio_sound',
    audioSubcategory: 'foley',
    code: 'FOLEY · DISHES',
    mixDb: '-6 dB',
    name: 'Ceramic Dish Clatter & Kitchen Foley',
    framingSummary: 'Rattling plates, pouring liquid & crisp kitchen textures',
    beginnerExplain:
      'Every physical prop touch (plates, mugs, chairs) needs a crisp real-world sound effect to sell weight and physics.',
    promptKeyword:
      'Punchy synchronized kitchen foley: rattling ceramic plate stack clatter and crisp dish impacts',
    imageSrc: cinemaAudioImg,
    quadrant: 'br',
    audioPreset: 'foley_pack',
    elevenLabsTip: 'ElevenLabs SFX: "rattling stack of ceramic restaurant plates clattering heavily in a busy kitchen, close mic"',
  },
  {
    id: 'audio-locker-slam',
    category: 'audio_sound',
    audioSubcategory: 'foley',
    code: 'FOLEY · METAL',
    mixDb: '-4 dB',
    name: 'Heavy Metal Locker Latch & Door Slam',
    framingSummary: 'Crisp metal latch click + hollow steel door bang & ring',
    beginnerExplain:
      'Anchors locker reveals and tense hallway doors with unmistakable metallic weight and echoing steel resonance.',
    promptKeyword:
      'Crisp metal locker latch click followed by heavy hollow steel locker door slam with brief metallic ring',
    imageSrc: lockerEnvironmentsImg,
    quadrant: 'tl',
    audioPreset: 'locker_slam',
    elevenLabsTip: 'ElevenLabs SFX: "metallic school locker latch click followed by loud hollow steel door slam with subtle echo"',
  },
  {
    id: 'audio-car-chase',
    category: 'audio_sound',
    audioSubcategory: 'foley',
    code: 'FOLEY · CHASE',
    mixDb: '-4 dB',
    name: 'Tire Screech, Engine Rev & Distant Siren',
    framingSummary: 'Aggressive throttle growl, rubber skid & night police wail',
    beginnerExplain:
      'Transforms quick exterior car shots into high-stakes action sequences even with a 3-second AI clip.',
    promptKeyword:
      'Roaring sports car engine rev, sharp rubber tire screech on wet asphalt, and distant police siren wail',
    imageSrc: movesMainImg,
    quadrant: 'bl',
    audioPreset: 'car_chase',
    elevenLabsTip: 'ElevenLabs SFX: "sports car engine revving hard with screeching tires on asphalt and distant night police siren"',
  },
  {
    id: 'audio-wet-footsteps',
    category: 'audio_sound',
    audioSubcategory: 'foley',
    code: 'FOLEY · STEPS',
    mixDb: '-8 dB',
    name: 'Wet Tile Footsteps & Corridor Echo',
    framingSummary: 'Rhythmic damp heel strikes with soft puddle splash',
    beginnerExplain:
      'Lets viewers hear someone approaching down a dark hallway before they even step into the frame.',
    promptKeyword:
      'Measured footsteps walking across damp basement tile floor with subtle wet splash and corridor reverb',
    imageSrc: anglesExtraImg,
    quadrant: 'br',
    audioPreset: 'wet_footsteps',
    elevenLabsTip: 'ElevenLabs SFX: "slow heavy footsteps walking on wet concrete corridor tiles with subtle cavernous echo"',
  },

  // --- TRANSITIONS, RISERS & STINGERS (4) ---
  {
    id: 'audio-whip-whoosh',
    category: 'audio_sound',
    audioSubcategory: 'transition',
    code: 'TRANSITION',
    mixDb: '-5 dB',
    name: 'Fast Whip-Pan Air Cut Whoosh',
    framingSummary: 'Tight swish-swipe air burst synced to whip cuts',
    beginnerExplain:
      'Hides jump cuts and accelerates montage transitions so fast edits feel silky and intentional instead of jarring.',
    promptKeyword:
      'Fast tight cinematic air whoosh swipe synced to rapid whip-pan camera transition',
    imageSrc: movesGridImg,
    quadrant: 'bl',
    audioPreset: 'whip_whoosh',
    elevenLabsTip: 'ElevenLabs SFX: "short crisp fast cinematic camera whip pan air whoosh swipe, clean studio recording"',
  },
  {
    id: 'audio-cinematic-riser',
    category: 'audio_sound',
    audioSubcategory: 'transition',
    code: 'RISER · SLAM',
    mixDb: '-3 dB',
    name: 'Trailer Tension Riser into Slam Hit',
    framingSummary: '2-second pitch climb, breath of silence, then heavy impact',
    beginnerExplain:
      'The classic trailer trick—builds excitement straight into a beat of silence before slamming onto your hero reveal.',
    promptKeyword:
      'Intense rising cinematic pitch tension sweep cutting briefly to silence then a massive percussive slam hit',
    imageSrc: lensesCutsImg,
    quadrant: 'br',
    audioPreset: 'cinematic_riser',
    elevenLabsTip: 'ElevenLabs SFX: "cinematic electronic trailer riser building tension for 2 seconds into sudden heavy bass slam"',
  },
  {
    id: 'audio-heartbeat-thump',
    category: 'audio_sound',
    audioSubcategory: 'transition',
    code: 'STINGER · PULSE',
    mixDb: '-6 dB',
    name: 'Slow Dramatic Heartbeat Pulse',
    framingSummary: 'Deep muffled lub-dub thump for extreme close-ups',
    beginnerExplain:
      'Pairs with Extreme Close-Ups of wide eyes or ticking clocks to pull the audience right inside the character panic.',
    promptKeyword:
      'Deep muffled cinematic heartbeat lub-dub pulse slowing down beneath tense close-up silence',
    imageSrc: shotsExtraImg,
    quadrant: 'tl',
    audioPreset: 'heartbeat_thump',
    elevenLabsTip: 'ElevenLabs SFX: "deep slow cinematic heartbeat thump lub-dub, low muffled bass pressure"',
  },
  {
    id: 'audio-comic-scratch',
    category: 'audio_sound',
    audioSubcategory: 'transition',
    code: 'COMEDY · STOP',
    mixDb: '-5 dB',
    name: 'Comedic Record Scratch & Freeze Beat',
    framingSummary: 'Upbeat groove cut short by vinyl needle zip',
    beginnerExplain:
      'Instantly lands a visual gag, awkward realization, or sudden tuxedo-dissolve punchline with zero dialogue needed.',
    promptKeyword:
      'Sudden comedic vinyl record scratch stop cutting music into dead awkward silence',
    imageSrc: lockerCharactersImg,
    quadrant: 'bl',
    audioPreset: 'comic_record_scratch',
    elevenLabsTip: 'ElevenLabs SFX: "classic sharp comedic vinyl record needle scratch stop, crisp dry studio sound"',
  },

  // --- DIALOGUE & ELEVENLABS VOICE PRESETS (3) ---
  {
    id: 'audio-dialogue-elevenlabs',
    category: 'audio_sound',
    audioSubcategory: 'dialogue',
    code: 'VOICE · TENOR',
    mixDb: '0 dB',
    name: 'Protagonist Dialogue (Expressive Tenor)',
    framingSummary: 'Close-mic young lead voice with bright comedic pacing',
    beginnerExplain:
      'Great for energetic leads—paste the ElevenLabs stability recipe below so your hero sounds natural and reactive.',
    promptKeyword:
      'Crisp studio close-mic young male lead dialogue, bright expressive vocal pacing, clean lip-sync clarity',
    imageSrc: lockerCharactersImg,
    quadrant: 'tl',
    audioPreset: 'dialogue_sample',
    elevenLabsTip: 'ElevenLabs Voice: Young Tenor · Stability 45%, Similarity 80%, Style 35% (energetic expressive delivery).',
  },
  {
    id: 'audio-voice-mentor',
    category: 'audio_sound',
    audioSubcategory: 'dialogue',
    code: 'VOICE · BARITONE',
    mixDb: '0 dB',
    name: 'Weary Elderly Mentor / Watchman Voice',
    framingSummary: 'Low gravelly baritone with deliberate pauses & warmth',
    beginnerExplain:
      'Higher voice stability and slower pace give older mentors, narrators, and night watchmen gravitas and wisdom.',
    promptKeyword:
      'Weary elderly male gravelly baritone voice, slow deliberate deadpan cadence, warm quiet close-mic room tone',
    imageSrc: lockerCharactersImg,
    quadrant: 'tr',
    audioPreset: 'voice_weary_mentor',
    elevenLabsTip: 'ElevenLabs Voice: Deep Gravelly Baritone · Stability 68%, Similarity 82%, Style 20% (slow calm cadence).',
  },
  {
    id: 'audio-voice-whisper',
    category: 'audio_sound',
    audioSubcategory: 'dialogue',
    code: 'VOICE · WHISPER',
    mixDb: '-2 dB',
    name: 'Hushed Thriller Whisper & Cliffhanger',
    framingSummary: 'Intimate close-mic breathy whisper for dramatic twists',
    beginnerExplain:
      'Lowers volume right before a loud bass boom so final lines like "I want... Everything" hit ten times harder.',
    promptKeyword:
      'Intimate close-mic hushed female whisper with sharp ambition, crisp breath detail, zero background noise',
    imageSrc: lockerCharactersImg,
    quadrant: 'br',
    audioPreset: 'voice_hushed_whisper',
    elevenLabsTip: 'ElevenLabs Voice: Close-Mic Mezzo Whisper · Stability 35%, Similarity 78%, Style 45% (breathy dramatic intensity).',
  },
];

export const VISUAL_BY_ID: Record<string, CinemaVisualEntry> = Object.fromEntries(
  CINEMA_VISUALS.map((entry) => [entry.id, entry]),
);

export function getVisualsByCategory(category: VisualCategory): CinemaVisualEntry[] {
  return CINEMA_VISUALS.filter((entry) => entry.category === category);
}

export interface ResolvedStudioVisual {
  src: string;
  quadrant: VisualQuadrant;
  isCustomUpload: boolean;
  caption: string;
}

const CHAR_FALLBACK_QUADRANTS: VisualQuadrant[] = ['tl', 'tr', 'bl', 'br'];

export function resolveCharacterVisual(
  char: CharacterLock,
  index: number,
): ResolvedStudioVisual {
  if (char.image_url && char.image_url.trim()) {
    return {
      src: char.image_url.trim(),
      quadrant: char.image_quadrant ?? 'full',
      isCustomUpload: true,
      caption: char.name,
    };
  }
  const idLower = char.id.toLowerCase();
  const nameLower = char.name.toLowerCase();
  if (idLower === 'char-joon' || (nameLower.includes('joon') && !nameLower.includes('clone'))) {
    return {
      src: lockerCharactersImg,
      quadrant: 'tl',
      isCustomUpload: false,
      caption: 'Joon · Taped glasses & maroon apron',
    };
  }
  if (idLower === 'char-guard' || nameLower.includes('guard') || nameLower.includes('watchman')) {
    return {
      src: lockerCharactersImg,
      quadrant: 'tr',
      isCustomUpload: false,
      caption: 'Old Guard · Cap, olive jacket & thermos',
    };
  }
  if (idLower === 'char-clones' || nameLower.includes('clone')) {
    return {
      src: lockerCharactersImg,
      quadrant: 'bl',
      isCustomUpload: false,
      caption: 'Joon Clones · Tracksuit, tux & golden dissolve',
    };
  }
  if (idLower === 'char-women' || nameLower.includes('female') || nameLower.includes('cashier')) {
    return {
      src: lockerCharactersImg,
      quadrant: 'br',
      isCustomUpload: false,
      caption: 'Supporting Cast · Diner & final worker',
    };
  }
  return {
    src: lockerCharactersImg,
    quadrant: CHAR_FALLBACK_QUADRANTS[index % 4],
    isCustomUpload: false,
    caption: `${char.name} · Reference visual`,
  };
}

export function resolveEnvironmentVisual(
  env: EnvironmentLock,
  index: number,
): ResolvedStudioVisual {
  if (env.image_url && env.image_url.trim()) {
    return {
      src: env.image_url.trim(),
      quadrant: env.image_quadrant ?? 'full',
      isCustomUpload: true,
      caption: env.name,
    };
  }
  const idLower = env.id.toLowerCase();
  const nameLower = env.name.toLowerCase();
  if (idLower === 'env-locker-room' || nameLower.includes('locker') || nameLower.includes('basement')) {
    return {
      src: lockerEnvironmentsImg,
      quadrant: 'tl',
      isCustomUpload: false,
      caption: 'Basement Locker Room · 4800K fluorescent',
    };
  }
  if (idLower === 'env-booth-alley' || nameLower.includes('booth') || nameLower.includes('alley')) {
    return {
      src: lockerEnvironmentsImg,
      quadrant: 'tr',
      isCustomUpload: false,
      caption: 'Security Booth & Wet Brick Alley',
    };
  }
  if (idLower === 'env-diner' || nameLower.includes('diner') || nameLower.includes('burger')) {
    return {
      src: lockerEnvironmentsImg,
      quadrant: 'bl',
      isCustomUpload: false,
      caption: 'Retro Diner · 2700K amber pendants',
    };
  }
  if (idLower === 'env-secondary' || nameLower.includes('luxury') || nameLower.includes('vip')) {
    return {
      src: lockerEnvironmentsImg,
      quadrant: 'br',
      isCustomUpload: false,
      caption: 'Luxury Showroom & Neon VIP Lounge',
    };
  }
  return {
    src: lockerEnvironmentsImg,
    quadrant: CHAR_FALLBACK_QUADRANTS[index % 4],
    isCustomUpload: false,
    caption: `${env.name} · Reference set plate`,
  };
}

