import type { ShotItem, ShotPackage } from '../types/shotPackage';
import {
  STUDIO_SCHEMA_VERSION,
  type FilmmakingDimension,
  type FindingCorrection,
  type TechnicalFinding,
  type UnifiedShotAnalysis,
  type VideoAnalysisPackage,
  type VideoScene,
} from '../types/studioEcosystem';
import { extractShotAudioBreakdown, getShotStatus } from './shotLogic';

interface DimensionDetectionRule {
  dimension: FilmmakingDimension;
  learningRefId: string;
  techniqueName: string;
  description: string;
  explanation: string;
  whyUsed: string;
  emotionalEffect: string;
  pattern: RegExp;
  searchFields: Array<'framing' | 'motion' | 'lighting' | 'cut' | 'observation' | 'prompt' | 'style'>;
  defaultClassification: 'observed' | 'inferred';
  baseConfidence: number;
  aiRecreationPrompt: string;
}

const UNIFIED_DETECTION_RULES: DimensionDetectionRule[] = [
  // ==================== 1. CINEMATOGRAPHY ====================
  {
    dimension: 'cinematography',
    learningRefId: 'cine-size-ecu',
    techniqueName: 'Extreme Close-Up (ECU)',
    description: 'Tightly isolates a micro-detail such as eyes, fingers, clock digits, or a small clue.',
    explanation: 'Fills almost the entire frame with a single detail to eliminate background distraction.',
    whyUsed: 'Draws instant visual focus to a decisive plot clue or emotional micro-reaction.',
    emotionalEffect: 'Heightened tension, intimacy, or sudden realization.',
    pattern: /\b(extreme close-up|ecu|macro)\b/i,
    searchFields: ['framing', 'prompt'],
    defaultClassification: 'observed',
    baseConfidence: 0.92,
    aiRecreationPrompt: 'Extreme close-up macro framing filling the frame with tactile surface texture and shallow focus.',
  },
  {
    dimension: 'cinematography',
    learningRefId: 'cine-size-cu',
    techniqueName: 'Close-Up (CU)',
    description: 'Frames head and shoulders or a single key object tightly.',
    explanation: 'Prioritizes facial performance and emotional readability over surrounding geography.',
    whyUsed: 'Lets viewers feel internal thoughts and reactions without dialogue.',
    emotionalEffect: 'Empathy, vulnerability, or confrontation.',
    pattern: /\b(?<!extreme )(?<!medium )close-up\b|\bcu\b/i,
    searchFields: ['framing', 'prompt'],
    defaultClassification: 'observed',
    baseConfidence: 0.9,
    aiRecreationPrompt: 'Close-up shot framing the subject face clearly with softly separated background bokeh.',
  },
  {
    dimension: 'cinematography',
    learningRefId: 'cine-size-mcu',
    techniqueName: 'Medium Close-Up (MCU)',
    description: 'Frames from chest-up, capturing facial emotion alongside shoulder and hand posture.',
    explanation: 'Balances psychological closeness with physical gesture and wardrobe visibility.',
    whyUsed: 'Ideal workhorse framing for dialogue and grounded character beats.',
    emotionalEffect: 'Conversational warmth and engaged focus.',
    pattern: /\bmedium close-up\b|\bmcu\b/i,
    searchFields: ['framing', 'prompt'],
    defaultClassification: 'observed',
    baseConfidence: 0.9,
    aiRecreationPrompt: 'Medium close-up chest-up framing showing clear facial expression and upper-body gesture.',
  },
  {
    dimension: 'cinematography',
    learningRefId: 'cine-size-ms',
    techniqueName: 'Medium Shot (MS)',
    description: 'Frames the subject roughly from the waist up within their immediate workspace.',
    explanation: 'Shows body language, hand-object interactions, and spatial context simultaneously.',
    whyUsed: 'Keeps physical action and character reactions readable in one frame.',
    emotionalEffect: 'Objective, grounded narrative clarity.',
    pattern: /\bmedium shot\b|\bmedium\s+(side|aisle|mirror|two-shot|dining)/i,
    searchFields: ['framing', 'prompt'],
    defaultClassification: 'observed',
    baseConfidence: 0.88,
    aiRecreationPrompt: 'Medium waist-up shot capturing natural body posture, hand interaction, and surrounding set details.',
  },
  {
    dimension: 'cinematography',
    learningRefId: 'cine-size-ws',
    techniqueName: 'Wide / Establishing Shot (WS)',
    description: 'Shows full characters inside their full architectural or outdoor environment.',
    explanation: 'Maps spatial geography, entrances, exits, and environmental scale.',
    whyUsed: 'Orients the audience at scene changes or emphasizes character isolation.',
    emotionalEffect: 'Scale, atmosphere, or solitude.',
    pattern: /\b(wide|establishing|medium-wide|exterior wide|ews)\b/i,
    searchFields: ['framing', 'prompt'],
    defaultClassification: 'observed',
    baseConfidence: 0.89,
    aiRecreationPrompt: 'Wide establishing shot revealing full room geometry, depth layers, and subject scale.',
  },
  {
    dimension: 'cinematography',
    learningRefId: 'cine-size-pov',
    techniqueName: 'Point-of-View (POV)',
    description: 'Places the lens in the exact optical position of a character or inside an object.',
    explanation: 'Turns the viewer into an active participant seeing what the subject sees.',
    whyUsed: 'Creates immediate immersion during discoveries or reveals.',
    emotionalEffect: 'Subjective immediacy and curiosity.',
    pattern: /\bpov\b|interior locker|point of view/i,
    searchFields: ['framing', 'prompt'],
    defaultClassification: 'observed',
    baseConfidence: 0.87,
    aiRecreationPrompt: 'First-person POV perspective framed directly from the subject or interior object vantage point.',
  },
  {
    dimension: 'cinematography',
    learningRefId: 'cine-size-ots',
    techniqueName: 'Over-the-Shoulder (OTS)',
    description: 'Frames one subject past the blurred foreground shoulder of another.',
    explanation: 'Establishes spatial eye-line connection and conversational geometry.',
    whyUsed: 'Anchors dialogue exchanges and shared discoveries.',
    emotionalEffect: 'Relational proximity and eavesdropping immersion.',
    pattern: /\bover-the-shoulder\b|\bots\b/i,
    searchFields: ['framing', 'prompt'],
    defaultClassification: 'observed',
    baseConfidence: 0.89,
    aiRecreationPrompt: 'Over-the-shoulder framing with soft foreground shoulder framing the facing subject.',
  },
  {
    dimension: 'cinematography',
    learningRefId: 'cine-angle-low',
    techniqueName: 'Low-Angle Perspective',
    description: 'Positions the camera below subject eye-line looking upward.',
    explanation: 'Visually enlarges the subject against ceilings or sky.',
    whyUsed: 'Conveys authority, heroic energy, threat, or heightened comic scale.',
    emotionalEffect: 'Power, awe, or looming momentum.',
    pattern: /\blow[- ]angle\b|\blow-slung\b/i,
    searchFields: ['framing', 'prompt'],
    defaultClassification: 'observed',
    baseConfidence: 0.88,
    aiRecreationPrompt: 'Low-angle camera looking upward at the subject to accentuate scale and vertical architecture.',
  },
  {
    dimension: 'cinematography',
    learningRefId: 'cine-angle-high',
    techniqueName: 'High-Angle / Overhead',
    description: 'Looks downward onto the subject or floor layout.',
    explanation: 'Compresses character stature while revealing spatial patterns below.',
    whyUsed: 'Shows vulnerability, busy floor choreography, or objective surveillance.',
    emotionalEffect: 'Vulnerability, detachment, or architectural overview.',
    pattern: /\bhigh[- ]angle\b|\boverhead\b|\bbird'?s[- ]eye\b/i,
    searchFields: ['framing', 'prompt'],
    defaultClassification: 'observed',
    baseConfidence: 0.88,
    aiRecreationPrompt: 'High-angle downward camera revealing spatial geometry and subject placement below.',
  },
  {
    dimension: 'cinematography',
    learningRefId: 'cine-angle-eye',
    techniqueName: 'Eye-Level Neutral Angle',
    description: 'Aligns camera height directly with the subject’s eye-line.',
    explanation: 'Avoids power distortion so the audience relates on equal human footing.',
    whyUsed: 'Supports honest, empathetic storytelling.',
    emotionalEffect: 'Natural identification and realism.',
    pattern: /\beye-level\b/i,
    searchFields: ['framing', 'prompt'],
    defaultClassification: 'observed',
    baseConfidence: 0.86,
    aiRecreationPrompt: 'Eye-level neutral camera height aligned directly with the character gaze.',
  },
  {
    dimension: 'cinematography',
    learningRefId: 'cine-lens-wide',
    techniqueName: 'Wide-Angle Perspective (Estimated 24–28mm)',
    description: 'Apparent wide field of view with noticeable foreground-to-background perspective depth.',
    explanation: 'Inferred from expanded spatial geometry and environmental breadth; exact lens hardware is not claimed.',
    whyUsed: 'Amplifies speed, physical space, and claustrophobic or grand room lines.',
    emotionalEffect: 'Energetic, expansive, or kinetic immersion.',
    pattern: /\b(24mm|28mm|wide-angle)\b/i,
    searchFields: ['framing', 'prompt'],
    defaultClassification: 'inferred',
    baseConfidence: 0.74,
    aiRecreationPrompt: 'Wide-angle perspective (~24mm–28mm feel) accentuating room depth and foreground lines.',
  },
  {
    dimension: 'cinematography',
    learningRefId: 'cine-lens-normal',
    techniqueName: 'Normal Perspective (Estimated 35–50mm)',
    description: 'Balanced natural perspective with minimal geometric distortion.',
    explanation: 'Inferred from natural facial proportions and realistic spatial compression.',
    whyUsed: 'Keeps audience focused on story performance without calling attention to optics.',
    emotionalEffect: 'Grounded, natural human viewpoint.',
    pattern: /\b(35mm|50mm)\b/i,
    searchFields: ['framing', 'prompt'],
    defaultClassification: 'inferred',
    baseConfidence: 0.76,
    aiRecreationPrompt: 'Natural standard cinema perspective (~35mm–50mm feel) with clean realistic proportions.',
  },
  {
    dimension: 'cinematography',
    learningRefId: 'cine-lens-tele',
    techniqueName: 'Telephoto / Shallow DOF Compression (Estimated 85mm+)',
    description: 'Compressed background planes and soft out-of-focus bokeh separating subject from space.',
    explanation: 'Inferred from strong background separation and flattened spatial depth.',
    whyUsed: 'Isolates emotional reactions or small hero props cleanly.',
    emotionalEffect: 'Intimate, poetic, or voyeuristic focus.',
    pattern: /\b(85mm|100mm|telephoto|shallow depth|bokeh)\b/i,
    searchFields: ['framing', 'prompt'],
    defaultClassification: 'inferred',
    baseConfidence: 0.75,
    aiRecreationPrompt: 'Telephoto compressed perspective (~85mm feel) with creamy shallow depth-of-field bokeh.',
  },

  // ==================== 2. LIGHTING DESIGN ====================
  {
    dimension: 'lighting',
    learningRefId: 'light-practical',
    techniqueName: 'Practical & Motivated Warm Lighting',
    description: 'Visible in-scene fixtures (pendant lamps, desk lamps, warm bulbs) visibly motivate the key light.',
    explanation: 'Light falls directionally from an on-screen or implied practical source (roughly warm tungsten range).',
    whyUsed: 'Grounds the visual world in believable domestic or retro atmosphere.',
    emotionalEffect: 'Warmth, nostalgia, and tactile intimacy.',
    pattern: /\b(practical|pendant|desk lamp|2700k|3000k|2400k|warm amber|lamp|candle)\b/i,
    searchFields: ['prompt', 'observation', 'style'],
    defaultClassification: 'observed',
    baseConfidence: 0.86,
    aiRecreationPrompt: 'Motivated warm practical lighting from visible pendant or desk fixtures with soft natural falloff.',
  },
  {
    dimension: 'lighting',
    learningRefId: 'light-overhead-fluorescent',
    techniqueName: 'Cool Overhead Institutional / Fluorescent Lighting',
    description: 'Top-down cool green-teal or neutral-white overhead strip lighting.',
    explanation: 'Creates slight downward eye-socket shadows and cool specular highlights on wet or metallic surfaces.',
    whyUsed: 'Signals gritty, sterile, basement, or late-night working-class environments.',
    emotionalEffect: 'Fatigue, unease, or gritty realism.',
    pattern: /\b(fluorescent|4800k|overhead tube|basement|corridor|institutional)\b/i,
    searchFields: ['prompt', 'observation', 'style'],
    defaultClassification: 'observed',
    baseConfidence: 0.87,
    aiRecreationPrompt: 'Cool overhead industrial fluorescent strip lighting casting subtle downward shadows across matte tiles.',
  },
  {
    dimension: 'lighting',
    learningRefId: 'light-rim-backlight',
    techniqueName: 'Rim / Backlight Edge Separation',
    description: 'Directional light positioned behind the subject carving a luminous outline along hair and shoulders.',
    explanation: 'Separates foreground silhouettes cleanly from dark night or shadow-heavy backdrops.',
    whyUsed: 'Prevents dark costumes from merging into night backgrounds while adding cinematic polish.',
    emotionalEffect: 'Mystery, sculptural depth, and heightened drama.',
    pattern: /\b(rim light|rim|backlight|moonlight|silhouette|golden rim)\b/i,
    searchFields: ['prompt', 'observation', 'style'],
    defaultClassification: 'observed',
    baseConfidence: 0.84,
    aiRecreationPrompt: 'Crisp directional rim lighting from behind carving a luminous edge along subject shoulders against dark shadows.',
  },
  {
    dimension: 'lighting',
    learningRefId: 'light-volumetric',
    techniqueName: 'Volumetric & Atmospheric Spill Lighting',
    description: 'Visible light beams, bloom, haze, or glowing particles moving through air.',
    explanation: 'Atmospheric particulate scatters light rays, making light itself a tangible visual element.',
    whyUsed: 'Highlights magical reveals, dramatic entrances, or dense night environments.',
    emotionalEffect: 'Wonder, surrealism, or mythic atmosphere.',
    pattern: /\b(volumetric|bloom|god ray|haze|steam|sparkle|golden light|neon|glow)\b/i,
    searchFields: ['prompt', 'observation'],
    defaultClassification: 'observed',
    baseConfidence: 0.85,
    aiRecreationPrompt: 'Atmospheric volumetric light shafts cutting through subtle haze with soft highlight bloom.',
  },
  {
    dimension: 'lighting',
    learningRefId: 'light-low-key',
    techniqueName: 'Low-Key / High-Contrast Shadow Lighting',
    description: 'Dominantly dark frame with selective pools of key light and deep falloff.',
    explanation: 'Uses strong key-to-fill contrast and negative fill to withhold parts of the frame in shadow.',
    whyUsed: 'Builds suspense, secrecy, and visual focus on illuminated subjects.',
    emotionalEffect: 'Tension, secrecy, and dramatic weight.',
    pattern: /\b(low-key|shadow|chiaroscuro|noir|dark alley|dimly lit|night)\b/i,
    searchFields: ['prompt', 'observation', 'style'],
    defaultClassification: 'inferred',
    baseConfidence: 0.78,
    aiRecreationPrompt: 'Low-key chiaroscuro lighting with deep shadow falloff and a tightly controlled directional key pool.',
  },
  {
    dimension: 'lighting',
    learningRefId: 'light-high-key',
    techniqueName: 'High-Key / Bright Even Lighting',
    description: 'Bright overall illumination with lifted shadows and low contrast ratio.',
    explanation: 'Soft fill light minimizes heavy shadows across faces and rooms.',
    whyUsed: 'Fits cheerful, commercial, comedic, or open daytime spaces.',
    emotionalEffect: 'Openness, clarity, and upbeat energy.',
    pattern: /\b(high-key|daylight|sunlight|bright|diner|sunny|morning)\b/i,
    searchFields: ['prompt', 'observation'],
    defaultClassification: 'observed',
    baseConfidence: 0.82,
    aiRecreationPrompt: 'Bright high-key soft diffused daylight illumination with open shadow detail and clean bounce.',
  },

  // ==================== 3. COLOR GRADING ====================
  {
    dimension: 'color_grading',
    learningRefId: 'color-teal-orange',
    techniqueName: 'Teal & Amber / Warm-Cool Complementary Contrast',
    description: 'Cool teal-cyan shadows balanced against warm amber or golden highlights and skin tones.',
    explanation: 'Observable complementary color separation between cool environment tones and warm practicals; exact grading LUT is not claimed.',
    whyUsed: 'Creates immediate visual depth and pops warm human subjects against cool rooms.',
    emotionalEffect: 'Cinematic richness and vivid mood contrast.',
    pattern: /\b(teal|cyan|amber|gold|mustard|orange|warm.*cool|cool.*warm)\b/i,
    searchFields: ['prompt', 'style', 'observation'],
    defaultClassification: 'inferred',
    baseConfidence: 0.8,
    aiRecreationPrompt: 'Cinematic warm-cool color separation with cool desaturated teal shadows and warm amber highlights.',
  },
  {
    dimension: 'color_grading',
    learningRefId: 'color-desaturated',
    techniqueName: 'Desaturated Gritty Palette',
    description: 'Muted saturation across walls, clothing, and midtones with selective accent hues.',
    explanation: 'Restrains overall chroma so mundane spaces feel grounded and vivid moments stand out.',
    whyUsed: 'Establishes gritty realism before an emotional or magical shift.',
    emotionalEffect: 'Melancholy, fatigue, or understated realism.',
    pattern: /\b(desaturated|muted|moss|charcoal|slate|damp|gritty)\b/i,
    searchFields: ['prompt', 'style', 'observation'],
    defaultClassification: 'inferred',
    baseConfidence: 0.78,
    aiRecreationPrompt: 'Restrained desaturated color palette with muted moss and charcoal midtones and controlled contrast.',
  },
  {
    dimension: 'color_grading',
    learningRefId: 'color-neon-vibrant',
    techniqueName: 'High-Saturation / Vibrant Neon Accent Look',
    description: 'Rich magenta, cyan, crimson, or electric gold highlights pushing chroma intensity.',
    explanation: 'Heightens spectral color contrast during energetic, surreal, or nightlife sequences.',
    whyUsed: 'Signals fantasy, excess, excitement, or heightened stylized reality.',
    emotionalEffect: 'Euphoria, spectacle, or sensory overload.',
    pattern: /\b(neon|magenta|crimson|pastel pink|vibrant|electric|saturated|rainbow)\b/i,
    searchFields: ['prompt', 'observation', 'style'],
    defaultClassification: 'observed',
    baseConfidence: 0.84,
    aiRecreationPrompt: 'Richly saturated cinematic color palette with luminous magenta and cyan specular accents.',
  },
  {
    dimension: 'color_grading',
    learningRefId: 'color-warm-cinematic',
    techniqueName: 'Warm Golden / Nostalgic Look',
    description: 'Warm highlight bias across skin tones, lamps, and interior wood/retro surfaces.',
    explanation: 'Shifts overall color balance toward inviting amber and honey tones.',
    whyUsed: 'Evokes comfort, memory, diner nostalgia, or emotional resolution.',
    emotionalEffect: 'Tenderness, nostalgia, and comfort.',
    pattern: /\b(warm|golden|nostalgic|retro|honey|amber|cozy)\b/i,
    searchFields: ['prompt', 'observation', 'style'],
    defaultClassification: 'inferred',
    baseConfidence: 0.77,
    aiRecreationPrompt: 'Warm golden cinematic color balance with gentle highlight roll-off and natural skin tones.',
  },
  {
    dimension: 'color_grading',
    learningRefId: 'color-high-contrast',
    techniqueName: 'Deep Shadow / High-Contrast Grading',
    description: 'Anchored dark blacks paired with crisp specular highlights.',
    explanation: 'Expands tonal range between crushed shadows and bright practical peaks.',
    whyUsed: 'Adds punch and graphic drama to night exteriors and reveals.',
    emotionalEffect: 'Intensity, crispness, and visual gravity.',
    pattern: /\b(high-contrast|deep shadow|crisp contrast|specular|wet reflection|noir)\b/i,
    searchFields: ['prompt', 'style', 'observation'],
    defaultClassification: 'inferred',
    baseConfidence: 0.76,
    aiRecreationPrompt: 'High-contrast tonal curve with deep anchored shadows and crisp luminous highlight roll-off.',
  },

  // ==================== 4. CAMERA MOVEMENT ====================
  {
    dimension: 'camera_movement',
    learningRefId: 'move-static',
    techniqueName: 'Static Lock-Off',
    description: 'Camera stays completely locked on tripod with zero translational drift.',
    explanation: 'Allows subject movement, comedic timing, and environmental details to command attention.',
    whyUsed: 'Delivers crisp visual clarity and clean VFX/continuity stability.',
    emotionalEffect: 'Composure, observation, or deadpan comic timing.',
    pattern: /\b(static|lock-off|locked|stationary|tripod)\b/i,
    searchFields: ['motion', 'prompt'],
    defaultClassification: 'observed',
    baseConfidence: 0.91,
    aiRecreationPrompt: 'Completely static locked-off camera on tripod allowing subject motion to drive the frame.',
  },
  {
    dimension: 'camera_movement',
    learningRefId: 'move-dolly-in',
    techniqueName: 'Dolly In / Slow Push-In',
    description: 'Camera physically glides smoothly forward toward the subject.',
    explanation: 'Alters spatial perspective subtly while narrowing viewer focus onto an emotional beat.',
    whyUsed: 'Intensifies realization, curiosity, or emotional closeness without cutting.',
    emotionalEffect: 'Mounting intrigue and psychological pull.',
    pattern: /\b(push-in|dolly in|slow push|glides forward|creep in)\b/i,
    searchFields: ['motion', 'prompt'],
    defaultClassification: 'observed',
    baseConfidence: 0.9,
    aiRecreationPrompt: 'Smooth slow dolly push-in gliding steadily forward toward the subject with subtle perspective parallax.',
  },
  {
    dimension: 'camera_movement',
    learningRefId: 'move-dolly-out',
    techniqueName: 'Dolly Out / Pull-Out Reveal',
    description: 'Camera smoothly pulls backward away from the subject.',
    explanation: 'Gradually reveals surrounding context or separates the audience from the character.',
    whyUsed: 'Closes an emotional beat or reveals surprising surrounding geography.',
    emotionalEffect: 'Isolation, reflection, or widening perspective.',
    pattern: /\b(pull-out|pull back|dolly out|backward dolly|recedes)\b/i,
    searchFields: ['motion', 'prompt'],
    defaultClassification: 'observed',
    baseConfidence: 0.88,
    aiRecreationPrompt: 'Smooth dolly pull-out moving backward to gradually reveal the surrounding environment.',
  },
  {
    dimension: 'camera_movement',
    learningRefId: 'move-tracking',
    techniqueName: 'Tracking / Follow Shot',
    description: 'Camera travels alongside or behind a moving character or vehicle.',
    explanation: 'Matches subject velocity to keep them anchored in frame through changing space.',
    whyUsed: 'Injects kinetic momentum into chases, walks, and energetic montages.',
    emotionalEffect: 'Urgency, momentum, and shared journey.',
    pattern: /\b(tracking|follow|lateral|trucking|side-track)\b/i,
    searchFields: ['motion', 'prompt'],
    defaultClassification: 'observed',
    baseConfidence: 0.89,
    aiRecreationPrompt: 'Smooth stabilized lateral tracking shot gliding in sync with the moving subject.',
  },
  {
    dimension: 'camera_movement',
    learningRefId: 'move-whip-pan',
    techniqueName: 'Whip Pan / Snap Motion',
    description: 'Rapid horizontal camera swing creating intentional directional motion blur.',
    explanation: 'Connects two spaces explosively or punctuates surprise.',
    whyUsed: 'Creates energetic comic beats or hides cuts in high-tempo montages.',
    emotionalEffect: 'Surprise, adrenaline, and comedic snap.',
    pattern: /\b(whip pan|snap-zoom|whip|rapid pan)\b/i,
    searchFields: ['motion', 'cut', 'prompt'],
    defaultClassification: 'observed',
    baseConfidence: 0.9,
    aiRecreationPrompt: 'High-speed horizontal whip pan with directional motion blur snapping cleanly onto the new subject.',
  },
  {
    dimension: 'camera_movement',
    learningRefId: 'move-pan',
    techniqueName: 'Pan / Horizontal Sweep',
    description: 'Camera pivots horizontally left or right from a fixed axis.',
    explanation: 'Follows lateral action or scans across a room to reveal new elements.',
    whyUsed: 'Links two points of interest within one unbroken shot.',
    emotionalEffect: 'Discovery and spatial connection.',
    pattern: /\b(?<!whip )pan\b|pans (left|right|across)/i,
    searchFields: ['motion', 'prompt'],
    defaultClassification: 'observed',
    baseConfidence: 0.86,
    aiRecreationPrompt: 'Controlled horizontal pan sweeping smoothly across the space to reveal the next story element.',
  },
  {
    dimension: 'camera_movement',
    learningRefId: 'move-tilt',
    techniqueName: 'Tilt / Vertical Sweep',
    description: 'Camera pivots vertically up or down from a fixed position.',
    explanation: 'Reveals height, wardrobe head-to-toe, or sky-to-ground geography.',
    whyUsed: 'Emphasizes vertical scale or connects floor clues to character faces.',
    emotionalEffect: 'Scale, reveal, or anticipation.',
    pattern: /\b(tilt up|tilt down|vertical tilt|tilts)\b/i,
    searchFields: ['motion', 'prompt'],
    defaultClassification: 'observed',
    baseConfidence: 0.86,
    aiRecreationPrompt: 'Smooth vertical camera tilt revealing height and vertical relationship within the scene.',
  },
  {
    dimension: 'camera_movement',
    learningRefId: 'move-handheld',
    techniqueName: 'Handheld / Micro-Shake',
    description: 'Organic handheld camera motion or sudden physical jolt.',
    explanation: 'Introduces tactile imperfection that mirrors human heartbeat or vehicle vibration.',
    whyUsed: 'Heightens immediacy, shock, chaos, or documentary authenticity.',
    emotionalEffect: 'Raw immediacy, instability, or visceral energy.',
    pattern: /\b(handheld|micro-shake|jolt|sway|shaky)\b/i,
    searchFields: ['motion', 'prompt'],
    defaultClassification: 'observed',
    baseConfidence: 0.88,
    aiRecreationPrompt: 'Subtle organic handheld camera sway conveying tactile immediacy and grounded documentary presence.',
  },
  {
    dimension: 'camera_movement',
    learningRefId: 'move-crane',
    techniqueName: 'Crane / Jib / Orbit',
    description: 'Elevated sweeping vertical or curved arc around the subject.',
    explanation: 'Frees the lens in three dimensions for dramatic spatial reveals.',
    whyUsed: 'Marks grand story turns, spectacle, or time-passage flourishes.',
    emotionalEffect: 'Grandeur, elevation, and cinematic sweep.',
    pattern: /\b(crane|jib|orbit|arc|drone|sweeps upward)\b/i,
    searchFields: ['motion', 'prompt'],
    defaultClassification: 'observed',
    baseConfidence: 0.86,
    aiRecreationPrompt: 'Sweeping crane arc gliding smoothly around and above the subject to showcase environment scale.',
  },

  // ==================== 5. EDITING & TRANSITIONS ====================
  {
    dimension: 'editing',
    learningRefId: 'edit-hard-cut',
    techniqueName: 'Hard Cut',
    description: 'Instantaneous frame-to-frame transition directly from one shot to the next.',
    explanation: 'The invisible backbone of continuity editing that preserves rhythmic momentum.',
    whyUsed: 'Maintains clean pacing without distracting transition effects.',
    emotionalEffect: 'Crisp clarity and forward narrative drive.',
    pattern: /\bhard cut\b|\bcut\b/i,
    searchFields: ['cut'],
    defaultClassification: 'observed',
    baseConfidence: 0.94,
    aiRecreationPrompt: 'Clean instantaneous hard cut timed precisely on physical motion or dialogue beat.',
  },
  {
    dimension: 'editing',
    learningRefId: 'edit-match-cut',
    techniqueName: 'Match Cut / Action Match',
    description: 'Connects two distinct shots through matching geometry, silhouette, or continuous action.',
    explanation: 'Bridges separate locations or time jumps seamlessly using visual continuity.',
    whyUsed: 'Creates clever thematic links and fluid spatial transitions.',
    emotionalEffect: 'Elegance, visual wit, and narrative cohesion.',
    pattern: /\bmatch cut\b|\baction match\b|\bgraphic match\b/i,
    searchFields: ['cut', 'observation'],
    defaultClassification: 'observed',
    baseConfidence: 0.9,
    aiRecreationPrompt: 'Seamless match cut linking identical framing geometry and continuous physical motion across shots.',
  },
  {
    dimension: 'editing',
    learningRefId: 'edit-whip-transition',
    techniqueName: 'Whip Transition',
    description: 'Uses high-velocity pan blur to hide the splice between two shots.',
    explanation: 'Matches outgoing and incoming motion blur vectors for an energetic invisible join.',
    whyUsed: 'Accelerates montages, comedy beats, or high-energy reveals.',
    emotionalEffect: 'Kinetic surprise and snap momentum.',
    pattern: /\bwhip\b/i,
    searchFields: ['cut'],
    defaultClassification: 'observed',
    baseConfidence: 0.9,
    aiRecreationPrompt: 'High-energy whip-pan transition blending outgoing and incoming directional motion blur.',
  },
  {
    dimension: 'editing',
    learningRefId: 'edit-dissolve',
    techniqueName: 'Dissolve / Fade Transition',
    description: 'Gradual optical overlap between outgoing and incoming frames (or to/from black).',
    explanation: 'Softens temporal transitions and signals elapsed time or tonal shift.',
    whyUsed: 'Marks dreamlike moments, time lapses, or emotional closure.',
    emotionalEffect: 'Reflection, passage of time, or dreamlike softness.',
    pattern: /\b(dissolve|fade in|fade out|crossfade)\b/i,
    searchFields: ['cut'],
    defaultClassification: 'observed',
    baseConfidence: 0.91,
    aiRecreationPrompt: 'Gentle cross-dissolve smoothly blending the outgoing frame into the next scene.',
  },
  {
    dimension: 'editing',
    learningRefId: 'edit-jump-cut',
    techniqueName: 'Jump Cut / Time Compression',
    description: 'Abrupt forward jump within the same camera framing to compress time.',
    explanation: 'Intentionally breaks smooth continuity to accelerate routines or convey urgency.',
    whyUsed: 'Condenses repetitive actions or heightens comedic/anxious energy.',
    emotionalEffect: 'Urgency, comedic snap, or restlessness.',
    pattern: /\b(jump cut|montage|time compression|rapid cut)\b/i,
    searchFields: ['cut', 'observation'],
    defaultClassification: 'observed',
    baseConfidence: 0.85,
    aiRecreationPrompt: 'Snappy rhythmic jump cuts compressing repetitive actions cleanly across consistent framing.',
  },
  {
    dimension: 'editing',
    learningRefId: 'edit-reaction-shot',
    techniqueName: 'Reaction / Insert Cutaway',
    description: 'Cuts away from primary action to a character’s facial reaction or crucial prop insert.',
    explanation: 'Guides audience emotion by showing how a character absorbs what just happened.',
    whyUsed: 'Amplifies stakes, humor, or emotional resonance.',
    emotionalEffect: 'Empathy and narrative punctuation.',
    pattern: /\b(reaction|insert|cutaway|widening eyes|stares)\b/i,
    searchFields: ['observation', 'cut'],
    defaultClassification: 'inferred',
    baseConfidence: 0.78,
    aiRecreationPrompt: 'Tight reaction cutaway capturing immediate facial response right after the preceding action beat.',
  },
  {
    dimension: 'editing',
    learningRefId: 'edit-j-cut',
    techniqueName: 'J-Cut / Audio Lead-In',
    description: 'Incoming scene audio begins slightly before the picture cuts.',
    explanation: 'Pulls viewer curiosity forward smoothly into the next location or speaker.',
    whyUsed: 'Hides abrupt visual cuts and weaves dialogue/ambience naturally.',
    emotionalEffect: 'Fluid immersion and anticipation.',
    pattern: /\bj-cut\b|\baudio lead\b/i,
    searchFields: ['cut', 'observation'],
    defaultClassification: 'observed',
    baseConfidence: 0.86,
    aiRecreationPrompt: 'Pre-lap incoming ambience or dialogue 0.5–1.5 seconds before the visual cut.',
  },
];

// Cache unified analysis per ShotPackage by ID + lightweight structural fingerprint
interface CachedEntry {
  fingerprint: string;
  pkg: VideoAnalysisPackage;
}
const analysisCache = new Map<string, CachedEntry>();

function buildPackageFingerprint(
  pkg: ShotPackage,
  corrections?: Record<string, FindingCorrection>,
): string {
  const shotSig = pkg.shots
    .map(
      (s) =>
        `${s.shot_number}:${s.start_time}:${s.end_time}:${s.cut_type}:${s.status ?? 'draft'}:${s.framing_and_lens.length}:${s.camera_motion.length}:${s.ai_video_prompt.length}:${s.attached_audio?.length ?? 0}`,
    )
    .join('|');
  const corrSig = corrections
    ? Object.values(corrections)
        .map((c) => `${c.findingId}:${c.approvalStatus}:${c.correctedTechniqueName ?? ''}:${c.userNote ?? ''}`)
        .sort()
        .join('|')
    : '';
  return `${pkg.id}::${pkg.title}::${pkg.shots.length}::${pkg.style_guide.lighting_rig_and_key_direction.length}::${pkg.style_guide.color_palette_and_contrast.length}::${shotSig}::${corrSig}`;
}

function inferScenesFromShots(pkg: ShotPackage): VideoScene[] {
  if (pkg.shots.length === 0) return [];
  const sceneMap = new Map<string, ShotItem[]>();
  const sceneOrder: string[] = [];

  // Group by explicit attributes.scene_id when present, otherwise group contiguous location/time shifts (~6-10 shots per scene block)
  let autoSceneIdx = 1;
  let currentAutoKey = 'SC_01';
  let prevLocationHint = '';

  for (let i = 0; i < pkg.shots.length; i++) {
    const shot = pkg.shots[i];
    let key = shot.attributes?.scene_id?.trim();
    if (!key) {
      const obs = `${shot.observation} ${shot.ai_video_prompt}`.toLowerCase();
      const locHint = obs.includes('diner')
        ? 'diner'
        : obs.includes('alley') || obs.includes('street') || obs.includes('road')
          ? 'street'
          : obs.includes('bus')
            ? 'bus'
            : obs.includes('locker') || obs.includes('basement')
              ? 'basement'
              : obs.includes('store') || obs.includes('shop') || obs.includes('mall')
                ? 'shop'
                : prevLocationHint || 'main_set';

      if (i > 0 && locHint !== prevLocationHint && (sceneMap.get(currentAutoKey)?.length ?? 0) >= 2) {
        autoSceneIdx += 1;
        currentAutoKey = `SC_${String(autoSceneIdx).padStart(2, '0')}`;
      }
      prevLocationHint = locHint;
      key = currentAutoKey;
    }

    if (!sceneMap.has(key)) {
      sceneMap.set(key, []);
      sceneOrder.push(key);
    }
    sceneMap.get(key)!.push(shot);
  }

  return sceneOrder.map((sceneId, idx) => {
    const shots = sceneMap.get(sceneId)!;
    const first = shots[0];
    const last = shots[shots.length - 1];
    const combinedText = shots.map((s) => `${s.observation} ${s.ai_video_prompt}`).join(' ');
    const lower = combinedText.toLowerCase();

    const matchedEnv = pkg.style_guide.environment_set_locks.find((e) =>
      lower.includes(e.name.toLowerCase().split(' ')[0] ?? ''),
    );
    const matchedChars = pkg.style_guide.character_locks
      .filter((c) => lower.includes(c.name.toLowerCase().split(' ')[0] ?? ''))
      .map((c) => c.name);
    const propsSet = new Set<string>();
    for (const s of shots) {
      for (const p of s.attributes?.props ?? []) propsSet.add(p);
    }

    const intExt: VideoScene['interiorExterior'] =
      first.attributes?.location_type === 'Interior'
        ? 'INT'
        : first.attributes?.location_type === 'Exterior'
          ? 'EXT'
          : first.attributes?.location_type === 'Interior / Exterior'
            ? 'INT/EXT'
            : /\b(exterior|street|alley|road|sky|outdoor)\b/i.test(lower)
              ? 'EXT'
              : /\b(interior|room|basement|diner|locker|hallway|kitchen|office)\b/i.test(lower)
                ? 'INT'
                : 'UNKNOWN';

    const timeOfDay =
      first.attributes?.time_of_day ||
      (/\bnight|midnight|moonlight|neon\b/i.test(lower)
        ? 'Night'
        : /\bdaylight|sunny|morning|afternoon\b/i.test(lower)
          ? 'Day'
          : 'Not explicitly specified');

    return {
      sceneId,
      sceneNumber: idx + 1,
      title:
        first.attributes?.scene_title ||
        matchedEnv?.name ||
        `Scene ${idx + 1} (Shots ${first.shot_number}–${last.shot_number})`,
      description: first.observation.slice(0, 180) || `Sequence covering Shots ${first.shot_number}–${last.shot_number}.`,
      startTimecode: first.start_time,
      endTimecode: last.end_time,
      location: matchedEnv?.name ?? (intExt === 'EXT' ? 'Exterior Location' : 'Interior Set'),
      interiorExterior: intExt,
      timeOfDay,
      environment: matchedEnv?.description ?? pkg.style_guide.visual_medium_and_render_look.slice(0, 140),
      charactersPresent: matchedChars,
      props: Array.from(propsSet).slice(0, 10),
      mood: first.attributes?.scene_mood ?? 'Derived from shot visual/audio cues',
      lightingSummary: pkg.style_guide.lighting_rig_and_key_direction.slice(0, 160),
      audioSummary: pkg.style_guide.audio_score_sfx_baseline.slice(0, 160),
      shotNumbers: shots.map((s) => s.shot_number),
    };
  });
}

function buildAudioFindingsForShot(
  pkg: ShotPackage,
  shot: ShotItem,
  sceneId: string,
  shotId: string,
  corrections?: Record<string, FindingCorrection>,
): TechnicalFinding[] {
  const breakdown = extractShotAudioBreakdown(shot);
  const findings: TechnicalFinding[] = [];
  const timecode = `${shot.start_time}–${shot.end_time}`;

  const pushAudio = (
    suffix: string,
    learningRefId: string,
    techniqueName: string,
    description: string,
    explanation: string,
    whyUsed: string,
    emotionalEffect: string,
    evidence: string,
    confidenceScore: number,
    classification: 'observed' | 'inferred' | 'unknown',
    aiRecreationPrompt: string,
  ) => {
    const id = `${pkg.id}_${shotId}_audio_${suffix}`;
    const corr = corrections?.[id];
    findings.push({
      id,
      videoId: pkg.id,
      sceneId,
      shotId,
      shotNumber: shot.shot_number,
      dimension: 'audio',
      techniqueName: corr?.correctedTechniqueName?.trim() || techniqueName,
      description,
      explanation,
      whyUsed,
      emotionalEffect,
      timecode,
      evidence,
      confidenceScore,
      classification,
      learningRefId,
      aiRecreationPrompt,
      userCorrection: corr?.userNote,
      approvalStatus: corr?.approvalStatus ?? 'pending',
    });
  };

  if (breakdown.dialogueLines.length > 0) {
    const first = breakdown.dialogueLines[0];
    pushAudio(
      'dialogue',
      'voice-natural-dialogue',
      `Spoken Dialogue (${first.speaker})`,
      `Voice performance by ${first.speaker}: "${first.text.slice(0, 90)}"`,
      `Delivery noted as ${first.delivery ?? 'conversational'} with lead vocal clarity.`,
      'Advances narrative intent and emotional character motivation directly.',
      'Immediate character presence and clarity.',
      `Observed dialogue cue in Shot ${shot.shot_number}: "${first.text.slice(0, 80)}"`,
      0.9,
      'observed',
      breakdown.elevenLabsVoiceTip,
    );
  }

  if (breakdown.sfxCues.length > 0) {
    pushAudio(
      'sfx',
      'sfx-cinematic-impact',
      `Sound Effects & Foley (${breakdown.sfxCues[0]})`,
      `Audible physical/VFX cues: ${breakdown.sfxCues.join(', ')}.`,
      'Tactile sound effects synchronize with on-screen contact points and visual transitions.',
      'Anchors visual physics so animated or filmed movement feels weighty and believable.',
      'Tactile realism and punch.',
      `Detected SFX cues in Shot ${shot.shot_number}: ${breakdown.sfxCues.slice(0, 3).join('; ')}`,
      0.85,
      'observed',
      breakdown.elevenLabsSfxPrompt,
    );
  }

  if (breakdown.ambienceCues.length > 0) {
    pushAudio(
      'ambience',
      'amb-room-tone',
      `Ambience & Room Tone`,
      breakdown.ambienceCues.join('; '),
      'Continuous environmental bed gluing visual cuts together without dead-air gaps.',
      'Establishes location acoustics and spatial immersion beneath foreground audio.',
      'Atmospheric grounding and spatial presence.',
      `Inferred/noted ambience bed: ${breakdown.ambienceCues[0]}`,
      0.78,
      'inferred',
      `${breakdown.ambienceCues[0]}, subtle continuous stereo ambience bed, -22 dB under lead mix.`,
    );
  }

  if (breakdown.musicCues.length > 0) {
    pushAudio(
      'music',
      'score-suspense-thriller',
      `Background Score`,
      breakdown.musicCues.join('; '),
      'Musical underscore guiding emotional tempo and scene pacing.',
      'Shapes audience feeling across montage or emotional reveals.',
      'Pacing momentum and tonal cohesion.',
      `Music cue referenced in Shot ${shot.shot_number}: ${breakdown.musicCues[0]}`,
      0.82,
      'inferred',
      `${breakdown.musicCues[0]}, clean cinema underscore mixed -14 dB beneath dialogue.`,
    );
  }

  return findings;
}

/**
 * Unified Video Analysis Engine:
 * Builds and caches ONE structured VideoAnalysisPackage per ShotPackage across all 6 filmmaking
 * dimensions. Switching between Cinematography, Audio, Lighting, Color Grading, Camera Movement,
 * Editing, Shot Breakdown, Style Guide, and Stitch Notes consumes this exact cached package.
 */
export function getUnifiedVideoAnalysis(
  pkg: ShotPackage,
  correctionsForVideo?: Record<string, FindingCorrection>,
): VideoAnalysisPackage {
  const fingerprint = buildPackageFingerprint(pkg, correctionsForVideo);
  const cached = analysisCache.get(pkg.id);
  if (cached && cached.fingerprint === fingerprint) {
    return cached.pkg;
  }

  const scenes = inferScenesFromShots(pkg);
  const sceneByShotNumber = new Map<number, VideoScene>();
  for (const sc of scenes) {
    for (const num of sc.shotNumbers) {
      sceneByShotNumber.set(num, sc);
    }
  }

  const allFindings: TechnicalFinding[] = [];
  const findingsByDimension: Record<FilmmakingDimension, TechnicalFinding[]> = {
    cinematography: [],
    audio: [],
    lighting: [],
    color_grading: [],
    camera_movement: [],
    editing: [],
  };

  const propsGlobal = new Set<string>();
  const unifiedShots: UnifiedShotAnalysis[] = pkg.shots.map((shot) => {
    const shotId = `SH_${String(shot.shot_number).padStart(3, '0')}`;
    const scene = sceneByShotNumber.get(shot.shot_number);
    const sceneId = scene?.sceneId ?? 'SC_01';
    const timecode = `${shot.start_time}–${shot.end_time}`;

    for (const p of shot.attributes?.props ?? []) propsGlobal.add(p);

    const shotFindingsByDim: Record<FilmmakingDimension, TechnicalFinding[]> = {
      cinematography: [],
      audio: [],
      lighting: [],
      color_grading: [],
      camera_movement: [],
      editing: [],
    };

    const fieldText = {
      framing: shot.framing_and_lens,
      motion: shot.camera_motion,
      lighting: `${shot.attributes?.lighting?.lighting_type ?? ''} ${shot.attributes?.lighting?.key_source ?? ''} ${shot.ai_video_prompt}`,
      cut: shot.cut_type,
      observation: shot.observation,
      prompt: shot.ai_video_prompt,
      style: `${pkg.style_guide.lighting_rig_and_key_direction} ${pkg.style_guide.color_palette_and_contrast}`,
    };

    for (const rule of UNIFIED_DETECTION_RULES) {
      const combined = rule.searchFields.map((f) => fieldText[f]).join(' ');
      const match = combined.match(rule.pattern);
      if (!match) continue;

      const findingId = `${pkg.id}_${shotId}_${rule.learningRefId}`;
      const corr = correctionsForVideo?.[findingId];
      const snippetSource =
        rule.dimension === 'camera_movement'
          ? shot.camera_motion
          : rule.dimension === 'editing'
            ? shot.cut_type
            : rule.dimension === 'cinematography'
              ? shot.framing_and_lens
              : shot.observation || shot.ai_video_prompt;

      const finding: TechnicalFinding = {
        id: findingId,
        videoId: pkg.id,
        sceneId,
        shotId,
        shotNumber: shot.shot_number,
        dimension: rule.dimension,
        techniqueName: corr?.correctedTechniqueName?.trim() || rule.techniqueName,
        description: rule.description,
        explanation: rule.explanation,
        whyUsed: rule.whyUsed,
        emotionalEffect: rule.emotionalEffect,
        timecode,
        evidence: `Matched "${match[0]}" in Shot ${shot.shot_number} (${snippetSource.slice(0, 120)})`,
        confidenceScore: shot.uncertain_flags.length > 0
          ? Math.max(0.45, Number((rule.baseConfidence - 0.15).toFixed(2)))
          : rule.baseConfidence,
        classification:
          shot.attributes?.evidence_classification === 'unknown'
            ? 'unknown'
            : rule.defaultClassification,
        learningRefId: rule.learningRefId,
        aiRecreationPrompt: rule.aiRecreationPrompt,
        userCorrection: corr?.userNote,
        approvalStatus: corr?.approvalStatus ?? 'pending',
      };

      shotFindingsByDim[rule.dimension].push(finding);
      findingsByDimension[rule.dimension].push(finding);
      allFindings.push(finding);
    }

    // Audio findings for this shot
    const audioFindings = buildAudioFindingsForShot(
      pkg,
      shot,
      sceneId,
      shotId,
      correctionsForVideo,
    );
    for (const af of audioFindings) {
      shotFindingsByDim.audio.push(af);
      findingsByDimension.audio.push(af);
      allFindings.push(af);
    }

    // If a shot had uncertain flags and zero lighting/color findings, mark an honest Unknown finding
    if (shot.uncertain_flags.length > 0 && shotFindingsByDim.lighting.length === 0) {
      const unkId = `${pkg.id}_${shotId}_light_unknown`;
      const corr = correctionsForVideo?.[unkId];
      const unk: TechnicalFinding = {
        id: unkId,
        videoId: pkg.id,
        sceneId,
        shotId,
        shotNumber: shot.shot_number,
        dimension: 'lighting',
        techniqueName: corr?.correctedTechniqueName?.trim() || 'Unverified Lighting Setup',
        description: 'Lighting source cannot be confidently classified from observable frame evidence.',
        explanation: 'Motion blur, occlusion, or rapid cut prevents confident source identification.',
        whyUsed: 'Preserves analytical honesty rather than fabricating unverified lighting gear.',
        emotionalEffect: 'Unspecified',
        timecode,
        evidence: `Uncertain flags: ${shot.uncertain_flags.join('; ')}`,
        confidenceScore: 0.35,
        classification: 'unknown',
        learningRefId: 'light-practical',
        aiRecreationPrompt: 'Match lighting mood of adjacent verified shots cleanly.',
        userCorrection: corr?.userNote,
        approvalStatus: corr?.approvalStatus ?? 'pending',
      };
      shotFindingsByDim.lighting.push(unk);
      findingsByDimension.lighting.push(unk);
      allFindings.push(unk);
    }

    const learningRefIds = Array.from(
      new Set(Object.values(shotFindingsByDim).flat().map((f) => f.learningRefId)),
    );

    const lensMatch = shot.framing_and_lens.match(/\b(\d{2,3}\s*mm|wide-angle|telephoto|macro)\b/i);
    const dofMatch = shot.framing_and_lens.match(/\b(shallow|deep|rack focus|bokeh)\b/i);

    return {
      shotId,
      shotNumber: shot.shot_number,
      sceneId,
      startTimecode: shot.start_time,
      endTimecode: shot.end_time,
      durationS: shot.duration_s,
      description: shot.observation,
      subject: shot.attributes?.subjects?.map((s) => s.name).join(', ') || 'See visual observation',
      action: shot.subject_action_and_physics,
      composition: shot.attributes?.camera?.composition_rule || 'Derived from framing description',
      framing: shot.framing_and_lens,
      shotSize: shotFindingsByDim.cinematography[0]?.techniqueName ?? 'Medium / Standard Framing',
      cameraAngle:
        shotFindingsByDim.cinematography.find((f) => f.learningRefId.includes('angle'))
          ?.techniqueName ?? 'Eye-Level (Inferred)',
      lensEstimate: lensMatch ? `${lensMatch[0]} (estimated)` : 'Not directly observable',
      depthOfField: shot.attributes?.camera?.depth_of_field ?? (dofMatch ? dofMatch[0] : 'Standard'),
      focusCharacteristics: dofMatch ? dofMatch[0] : 'Subject-locked focus',
      cameraMovement: shot.camera_motion,
      lighting:
        shotFindingsByDim.lighting.map((f) => f.techniqueName).join(' · ') ||
        pkg.style_guide.lighting_rig_and_key_direction.slice(0, 120),
      colorGrading:
        shotFindingsByDim.color_grading.map((f) => f.techniqueName).join(' · ') ||
        pkg.style_guide.color_palette_and_contrast.slice(0, 120),
      audio:
        shotFindingsByDim.audio.map((f) => f.techniqueName).join(' · ') ||
        'Ambient room tone / baseline mix',
      editingAndTransitions: shot.cut_type,
      continuityRequirements: shot.high_risk_continuity
        ? `HIGH RISK — ${shot.keyframe_note}`
        : shot.keyframe_note,
      keyframeReference: shot.keyframe_note,
      aiRecreationPrompt: shot.ai_video_prompt,
      negativePrompt: shot.negative_avoid,
      reviewStatus: getShotStatus(shot),
      findingsByDimension: shotFindingsByDim,
      learningRefIds,
    };
  });

  const result: VideoAnalysisPackage = {
    schemaVersion: STUDIO_SCHEMA_VERSION,
    videoId: pkg.id,
    title: pkg.title,
    sourceUrl: pkg.source_url,
    durationS: pkg.total_duration_s,
    runtimeLabel: pkg.total_runtime_label,
    resolution: pkg.project_metadata?.resolution ?? 'Not specified in source metadata',
    aspectRatio: pkg.aspect_ratio,
    frameRate: pkg.project_metadata?.frame_rate ?? null,
    audioAvailable: pkg.project_metadata?.audio_available ?? true,
    overallVisualStyle: pkg.style_guide.visual_medium_and_render_look,
    overallCinematographyStyle:
      findingsByDimension.cinematography.length > 0
        ? `Primary visual grammar across ${pkg.shots.length} shots (${findingsByDimension.cinematography.length} cinematography observations).`
        : 'Standard narrative framing.',
    colorPalette: pkg.style_guide.color_palette_and_contrast,
    lightingCharacteristics: pkg.style_guide.lighting_rig_and_key_direction,
    soundDesignCharacteristics: pkg.style_guide.audio_score_sfx_baseline,
    characters: pkg.style_guide.character_locks.map((c) => ({
      id: c.id,
      name: c.name,
      description: c.description,
      voiceProfile: c.voice_profile,
    })),
    environments: pkg.style_guide.environment_set_locks.map((e) => ({
      id: e.id,
      name: e.name,
      description: e.description,
    })),
    props: Array.from(propsGlobal),
    continuitySummary: pkg.master_stitch_notes.transitions_and_pacing_summary,
    aiModelVersion: 'Unified Analysis Engine (Gemini structured extraction + deterministic 6-dimension parser)',
    analysisDate: pkg.created_at,
    analysisLimitations: [
      'Exact camera body, physical lens serials, lighting fixtures, LUT filenames, and DAW EQ plugins cannot be determined from compressed video frames alone and are never fabricated.',
      'Lens focal lengths and color grading styles are clearly labeled as Inferred when derived from visual perspective or tonal cues.',
    ],
    scenes,
    shots: unifiedShots,
    findings: allFindings,
    findingsByDimension,
    sourcePackageRefId: pkg.id,
  };

  // Bound cache size cleanly
  if (analysisCache.size > 30) {
    const oldestKey = analysisCache.keys().next().value;
    if (oldestKey) analysisCache.delete(oldestKey);
  }
  analysisCache.set(pkg.id, { fingerprint, pkg: result });
  return result;
}

export function clearUnifiedAnalysisCache(): void {
  analysisCache.clear();
}

export interface GroupedDimensionFinding {
  learningRefId: string;
  techniqueName: string;
  classification: 'observed' | 'inferred' | 'unknown';
  avgConfidence: number;
  count: number;
  percentageOfShots: number;
  description: string;
  whyUsed: string;
  emotionalEffect: string;
  aiRecreationPrompt: string;
  findings: TechnicalFinding[];
}

export function groupFindingsForDimension(
  analysis: VideoAnalysisPackage,
  dimension: FilmmakingDimension,
): GroupedDimensionFinding[] {
  const list = analysis.findingsByDimension[dimension] ?? [];
  const totalShots = Math.max(1, analysis.shots.length);
  const map = new Map<string, TechnicalFinding[]>();

  for (const f of list) {
    const key = `${f.learningRefId}::${f.techniqueName}`;
    const arr = map.get(key) ?? [];
    arr.push(f);
    map.set(key, arr);
  }

  return Array.from(map.values())
    .map((group) => {
      const first = group[0];
      const uniqueShots = new Set(group.map((g) => g.shotNumber));
      const avgConf =
        group.reduce((acc, g) => acc + g.confidenceScore, 0) / Math.max(1, group.length);
      return {
        learningRefId: first.learningRefId,
        techniqueName: first.techniqueName,
        classification: first.classification,
        avgConfidence: Number(avgConf.toFixed(2)),
        count: uniqueShots.size,
        percentageOfShots: Math.round((uniqueShots.size / totalShots) * 100),
        description: first.description,
        whyUsed: first.whyUsed,
        emotionalEffect: first.emotionalEffect,
        aiRecreationPrompt: first.aiRecreationPrompt,
        findings: group,
      };
    })
    .sort((a, b) => b.count - a.count);
}
