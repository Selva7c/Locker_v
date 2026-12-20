import type { AudioLayerTrack, AudioMixingLesson, SceneAudioMapping } from '../types/audioLibrary';
import { GENERATED_LAYER_MANIFEST } from './generatedSampleManifest';

export const SCENE_AUDIO_MAPPINGS: SceneAudioMapping[] = [
  {
    id: 'scene-emotional',
    genre: 'Emotional',
    tagline: 'Intimate restraint where silence and delicate texture speak louder than volume',
    summary:
      'Emotional scenes work best when the mix pulls back to let fragile voice inflection, room tone, and sparse acoustic instrumentation breathe.',
    visual: {
      plate: 'score_quad',
      quadrant: 'tr',
      alt: 'Solo grand piano bathed in warm spotlight',
    },
    mixingPhilosophy:
      'Keep dialogue crystal clear (-12 dB), tuck warm piano/strings underneath (-26 dB), and keep gentle room tone audible so emotional pauses never feel sterile.',
    layers: [
      {
        layer: 'Score',
        recommendedNames: ['Emotional Piano Score', 'Melancholic Score', 'Minimalist Score'],
        referenceIds: ['score-emotional-piano', 'score-melancholic', 'score-minimalist'],
        whyItWorks:
          'Sparse piano notes and soft cello harmonics leave wide frequency space for human emotion without melodrama.',
      },
      {
        layer: 'Ambience',
        recommendedNames: ['Interior Home Ambience', 'Rain Ambience'],
        referenceIds: ['amb-interior-home', 'amb-rain'],
        whyItWorks:
          'Soft rain on glass or quiet room hum wraps the scene in reflective solitude.',
      },
      {
        layer: 'Foley',
        recommendedNames: ['Clothing Rustle', 'Paper Rustle', 'Object Pickup'],
        referenceIds: ['foley-clothing-rustle', 'foley-paper-rustle', 'foley-object-pickup'],
        whyItWorks:
          'Close-miked micro-foley like folding a letter or shifting fabric intensifies intimacy.',
      },
      {
        layer: 'Dialogue / Voice',
        recommendedNames: ['Natural Dialogue', 'Breathy Voice', 'Inner Monologue'],
        referenceIds: ['voice-natural-dialogue', 'voice-breathy', 'voice-inner-monologue'],
        whyItWorks:
          'Close, unforced vocal capture preserves subtle pauses, swallows, and trembling breath.',
      },
      {
        layer: 'Transitions / Spatial',
        recommendedNames: ['L-Cut', 'Fade Out', 'Legato'],
        referenceIds: ['trans-l-cut', 'trans-fade-out', 'dyn-legato'],
        whyItWorks:
          'Letting dialogue or piano tail linger over the next shot lets feelings settle naturally.',
      },
    ],
  },
  {
    id: 'scene-suspense',
    genre: 'Suspense',
    tagline: 'Ticking tension, withheld payoff, and hyper-alert spatial detail',
    summary:
      'Great suspense strips away comfort music and replaces it with rhythmic pulses, low drones, and sharply exposed foley that makes viewers lean forward.',
    visual: {
      plate: 'score_quad',
      quadrant: 'br',
      alt: 'Dark modular film synthesizer rack in shadow',
    },
    mixingPhilosophy:
      'Use narrow dynamic restraint followed by sudden silence drops right before a reveal; anchor low frequencies around 45–80 Hz.',
    layers: [
      {
        layer: 'Score',
        recommendedNames: ['Suspense / Thriller Score', 'Dark Cinematic Score'],
        referenceIds: ['score-suspense-thriller', 'score-dark-cinematic'],
        whyItWorks:
          'Muted string ostinatos and tight pulse basses create forward urgency without giving away the twist.',
      },
      {
        layer: 'SFX',
        recommendedNames: ['Riser', 'Tension Swell', 'Clock Ticking'],
        referenceIds: ['sfx-riser', 'sfx-tension-swell', 'horror-clock-ticking'],
        whyItWorks:
          'Upward pitch risers and relentless ticking compress perceived time before an irreversible decision.',
      },
      {
        layer: 'Foley',
        recommendedNames: ['Footsteps (Stone)', 'Door Opening', 'Knocking'],
        referenceIds: ['foley-footsteps-stone', 'foley-door-opening', 'foley-knocking'],
        whyItWorks:
          'Every creak or footstep becomes a plot clue when music stays minimal.',
      },
      {
        layer: 'Transitions / Spatial',
        recommendedNames: ['Silence Drop', 'Sudden Silence', 'Positional Audio'],
        referenceIds: ['trans-silence-drop', 'dyn-sudden-silence', 'spat-positional-audio'],
        whyItWorks:
          'Dropping the entire sound bed to zero for 0.6 seconds creates instant breathless dread.',
      },
    ],
  },
  {
    id: 'scene-horror',
    genre: 'Horror',
    tagline: 'Sub-audible unease, unsettling negative space, and sudden contrast',
    summary:
      'Horror lives in the contrast between eerie quiet and violent transients. Placing tiny unexplained sounds behind the listener exploits primal survival instincts.',
    visual: {
      plate: 'spiritual_horror_quad',
      quadrant: 'bl',
      alt: 'Haunted stone hallway bathed in eerie blue moonlight',
    },
    mixingPhilosophy:
      'Build a creeping sub-bass bed (-28 dB), pan subtle whispers far left/right, and reserve full headroom for a single decisive jump scare.',
    layers: [
      {
        layer: 'Score',
        recommendedNames: ['Horror Score', 'Dissonant Strings'],
        referenceIds: ['score-horror', 'horror-dissonant-strings'],
        whyItWorks:
          'Microtonal string clusters and bowed metal deny musical resolution, keeping nerves frayed.',
      },
      {
        layer: 'SFX',
        recommendedNames: ['Horror Sub-Drone', 'Jump Scare Sting', 'Metallic Scrape'],
        referenceIds: ['horror-sub-drone', 'horror-jump-scare', 'horror-metallic-scrape'],
        whyItWorks:
          'Infrasonic rumbles physically vibrate the chest while harsh metallic transients trigger startle reflexes.',
      },
      {
        layer: 'Ambience',
        recommendedNames: ['Haunted Ambience', 'Spectral Wind', 'Night Insects'],
        referenceIds: ['horror-haunted-ambience', 'horror-spectral-wind', 'amb-night-insects'],
        whyItWorks:
          'Hollow drafts and suddenly stopping insects signal an unnatural presence.',
      },
      {
        layer: 'Dialogue / Voice',
        recommendedNames: ['Ghost Whisper', 'Dark Breathing', 'Whisper'],
        referenceIds: ['horror-ghost-whisper', 'horror-dark-breathing', 'voice-whisper'],
        whyItWorks:
          'Proximity-effect whispers sounding centimeters from the ear invade personal space.',
      },
      {
        layer: 'Transitions / Spatial',
        recommendedNames: ['Binaural 3D Audio', 'Reverse Swell', 'Sudden Silence'],
        referenceIds: ['spat-binaural-3d', 'trans-reverse-swell', 'dyn-sudden-silence'],
        whyItWorks:
          'Reverse swells suck the air out of the room right before an apparition strikes.',
      },
    ],
  },
  {
    id: 'scene-action',
    genre: 'Action',
    tagline: 'Kinetic punch, hyper-clear choreography, and controlled low-end impact',
    summary:
      'Action sound design must feel huge without turning into muddy noise. Carve distinct frequency pockets for impacts, metallic foley, and driving percussion.',
    visual: {
      plate: 'sfx_foley_quad',
      quadrant: 'tl',
      alt: 'Explosive cinematic shockwave with flying embers and stone shards',
    },
    mixingPhilosophy:
      'Sidechain the score slightly on heavy hits so punches, sword clashes, and explosions snap cleanly through the mix.',
    layers: [
      {
        layer: 'Score',
        recommendedNames: ['Action Percussion Score', 'Epic Orchestral Score', 'Electronic Score'],
        referenceIds: ['score-action-percussion', 'score-epic-orchestral', 'score-electronic'],
        whyItWorks:
          'Propulsive taiko drums and brass stabs lock visual cut rhythm into unstoppable momentum.',
      },
      {
        layer: 'SFX',
        recommendedNames: ['Cinematic Impact', 'Boom', 'Whoosh', 'Explosion', 'Glass Shatter'],
        referenceIds: ['sfx-cinematic-impact', 'sfx-boom', 'sfx-whoosh', 'sfx-explosion', 'sfx-glass-shatter'],
        whyItWorks:
          'Pairing fast air whooshes with sub-bass impacts sells speed, mass, and force.',
      },
      {
        layer: 'Foley',
        recommendedNames: ['Running Steps', 'Sword Clash', 'Door Closing'],
        referenceIds: ['foley-running-steps', 'foley-sword-clash', 'foley-door-closing'],
        whyItWorks:
          'Crisp tactile contacts keep fast camera cuts grounded in real physical weight.',
      },
      {
        layer: 'Transitions / Spatial',
        recommendedNames: ['Impact Transition', 'Doppler Effect', 'Low-Frequency Emphasis'],
        referenceIds: ['trans-impact-transition', 'dyn-doppler-effect', 'dyn-low-freq-emphasis'],
        whyItWorks:
          'Doppler pitch drops and directional pans sell vehicles and blades whipping past the lens.',
      },
    ],
  },
  {
    id: 'scene-devotional',
    genre: 'Devotional',
    tagline: 'Sacred acoustic resonance, harmonic stillness, and timeless architectural depth',
    summary:
      'Devotional cinema thrives on authentic acoustic sustain — temple stone reverberation, warm brass bells, tanpura drones, and serene melodic phrasing.',
    visual: {
      plate: 'spiritual_horror_quad',
      quadrant: 'tl',
      alt: 'Ancient granite temple interior glowing with oil lamps and bronze bells',
    },
    mixingPhilosophy:
      'Never over-compress bells or flutes; let natural harmonic tails decay gracefully inside a spacious stone hall reverb.',
    layers: [
      {
        layer: 'Score',
        recommendedNames: ['Devotional Score', 'Indian Classical Score'],
        referenceIds: ['score-devotional', 'score-indian-classical'],
        whyItWorks:
          'Modal ragas, bansuri flute, and steady tanpura roots establish immediate cultural authenticity and peace.',
      },
      {
        layer: 'SFX',
        recommendedNames: ['Temple Bell Resonance', 'Conch (Shankh) Sound', 'Divine Chime'],
        referenceIds: ['spirit-temple-bell', 'spirit-conch-shankh', 'spirit-divine-chime'],
        whyItWorks:
          'Bronze bell overtones and resonant shankh calls sanctify threshold moments and reveals.',
      },
      {
        layer: 'Ambience',
        recommendedNames: ['Temple Ambience', 'Prayer Hall Ambience', 'Dawn Birds'],
        referenceIds: ['amb-temple', 'spirit-prayer-hall', 'amb-dawn-birds'],
        whyItWorks:
          'Soft morning birds outside heavy stone walls establish time of day and sacred serenity.',
      },
      {
        layer: 'Foley',
        recommendedNames: ['Footsteps (Stone)', 'Clothing Rustle', 'Water Pouring'],
        referenceIds: ['foley-footsteps-stone', 'foley-clothing-rustle', 'foley-water-pouring'],
        whyItWorks:
          'Bare footsteps on cool granite and ritual water pouring feel tactile and reverent.',
      },
      {
        layer: 'Transitions / Spatial',
        recommendedNames: ['Spatial Reverb', 'Om / Sacred Drone', 'Fade In'],
        referenceIds: ['spat-spatial-reverb', 'spirit-om-drone', 'trans-fade-in'],
        whyItWorks:
          'Natural stone chamber reflections unify voice, footsteps, and bells into one sacred space.',
      },
    ],
  },
  {
    id: 'scene-historical',
    genre: 'Historical',
    tagline: 'Pre-industrial soundscapes rich in organic materials, wood, stone, and wind',
    summary:
      'Historical films lose immersion the moment modern electrical hums sneak in. Every layer must come from organic instruments, natural weather, and heavy handcrafted materials.',
    visual: {
      plate: 'score_quad',
      quadrant: 'bl',
      alt: 'Traditional classical musicians performing under warm oil lamp glow',
    },
    mixingPhilosophy:
      'Strip modern synthetic sub-bass; emphasize organic wood/metal foley, crowd murmurs, and acoustic folk instrumentation.',
    layers: [
      {
        layer: 'Score',
        recommendedNames: ['Tribal / Folk Score', 'Indian Classical Score', 'Epic Orchestral Score'],
        referenceIds: ['score-tribal-folk', 'score-indian-classical', 'score-epic-orchestral'],
        whyItWorks:
          'Acoustic frame drums, bowed strings, and regional winds transport viewers instantly to another era.',
      },
      {
        layer: 'Foley',
        recommendedNames: ['Footsteps (Soil)', 'Sword Draw', 'Paper Rustle', 'Door Opening'],
        referenceIds: ['foley-footsteps-soil', 'foley-sword-draw', 'foley-paper-rustle', 'foley-door-opening'],
        whyItWorks:
          'Heavy timber doors, parchment scrolls, and dirt paths signal a pre-modern material world.',
      },
      {
        layer: 'Ambience',
        recommendedNames: ['Village Ambience', 'Battlefield Ambience', 'Market Bustle'],
        referenceIds: ['amb-village', 'amb-battlefield', 'amb-market-bustle'],
        whyItWorks:
          'Layered human voices, livestock, wind, and distant forge clangs create living period density.',
      },
      {
        layer: 'Transitions / Spatial',
        recommendedNames: ['Sound Bridge', 'Distant Audio', 'Reverb'],
        referenceIds: ['trans-sound-bridge', 'dyn-distant-audio', 'proc-reverb'],
        whyItWorks:
          'Carrying a ceremonial drum or wind gust across cuts bridges vast time jumps smoothly.',
      },
    ],
  },
  {
    id: 'scene-romantic',
    genre: 'Romantic',
    tagline: 'Warm harmonic bloom, velvet midrange, and delicate conversational intimacy',
    summary:
      'Romantic scenes invite the viewer close with lush harmonic warmth, soft breeze or rain ambience, and tender unhurried crossfades.',
    visual: {
      plate: 'score_quad',
      quadrant: 'tr',
      alt: 'Warm golden piano spotlight in an intimate studio',
    },
    mixingPhilosophy:
      'Roll off harsh highs gently, boost warm low-mids subtly on score strings, and keep voices close and natural.',
    layers: [
      {
        layer: 'Score',
        recommendedNames: ['Romantic Score', 'Emotional Piano Score', 'Divine Flute'],
        referenceIds: ['score-romantic', 'score-emotional-piano', 'spirit-divine-flute'],
        whyItWorks:
          'Legato strings, warm piano, and expressive flute phrases mirror emotional longing and tenderness.',
      },
      {
        layer: 'Ambience',
        recommendedNames: ['Rain Ambience', 'Ocean Waves', 'Dawn Birds'],
        referenceIds: ['amb-rain', 'amb-ocean-waves', 'amb-dawn-birds'],
        whyItWorks:
          'Rhythmic natural textures create a timeless cocoon around the couple.',
      },
      {
        layer: 'Dialogue / Voice',
        recommendedNames: ['Natural Dialogue', 'Whisper', 'Breathy Voice'],
        referenceIds: ['voice-natural-dialogue', 'voice-whisper', 'voice-breathy'],
        whyItWorks:
          'Soft spoken delivery draws the audience emotionally inside the characters’ private space.',
      },
      {
        layer: 'Transitions / Spatial',
        recommendedNames: ['Crossfade', 'Legato', 'Stereo Imaging'],
        referenceIds: ['trans-crossfade', 'dyn-legato', 'spat-stereo'],
        whyItWorks:
          'Silky crossfades and wide stereo strings wrap the frame without jarring rhythmic cuts.',
      },
    ],
  },
  {
    id: 'scene-nature',
    genre: 'Nature',
    tagline: 'Layered ecological storytelling with 360-degree spatial depth and breathing room',
    summary:
      'Nature cinematography shines when real environmental audio takes the lead role, using subtle music only as an occasional emotional halo.',
    visual: {
      plate: 'ambience_quad',
      quadrant: 'tl',
      alt: 'Misty emerald forest canopy with morning sunlight and flowing creek',
    },
    mixingPhilosophy:
      'Let stereo/spatial ambience own the mix (-16 to -12 dB); separate near wildlife details from wide wind and water beds.',
    layers: [
      {
        layer: 'Ambience',
        recommendedNames: ['Forest Ambience', 'River Flow', 'Mountain Wind', 'Ocean Waves'],
        referenceIds: ['amb-forest', 'amb-river-flow', 'amb-mountain-wind', 'amb-ocean-waves'],
        whyItWorks:
          'Combining broad wind/water beds with localized birdsong creates vivid ecological scale.',
      },
      {
        layer: 'Foley',
        recommendedNames: ['Footsteps (Gravel)', 'Water Splash', 'Footsteps (Soil)'],
        referenceIds: ['foley-footsteps-gravel', 'foley-water-splash', 'foley-footsteps-soil'],
        whyItWorks:
          'Crisp foreground crunch and water ripples anchor wide landscapes with human scale.',
      },
      {
        layer: 'Score',
        recommendedNames: ['Ambient Score', 'Inspirational Score', 'Minimalist Score'],
        referenceIds: ['score-ambient', 'score-inspirational', 'score-minimalist'],
        whyItWorks:
          'Airy pads and gentle acoustic swells enhance awe without drowning out wildlife.',
      },
      {
        layer: 'Transitions / Spatial',
        recommendedNames: ['Ambient Field Audio', 'Binaural 3D Audio', 'J-Cut'],
        referenceIds: ['spat-ambient-field', 'spat-binaural-3d', 'trans-j-cut'],
        whyItWorks:
          'Introducing wind or river sound 2 seconds early via a J-Cut pulls viewers effortlessly into the next vista.',
      },
    ],
  },
  {
    id: 'scene-documentary',
    genre: 'Documentary',
    tagline: 'Uncompromising speech intelligibility backed by authentic location texture',
    summary:
      'Documentaries prioritize clear narration and authentic interview voices while using subtle music beds and real location ambience to maintain pace and truthfulness.',
    visual: {
      plate: 'voice_quad',
      quadrant: 'tl',
      alt: 'Broadcast condenser microphone in treated acoustic studio',
    },
    mixingPhilosophy:
      'Keep narration/interviews locked at -12 dB with gentle compression and automatic music ducking (-26 dB underneath speech).',
    layers: [
      {
        layer: 'Dialogue / Voice',
        recommendedNames: ['Narration', 'Voiceover', 'Natural Dialogue'],
        referenceIds: ['voice-narration', 'voice-voiceover', 'voice-natural-dialogue'],
        whyItWorks:
          'Clear, centered mono vocal placement ensures effortless comprehension on any playback device.',
      },
      {
        layer: 'Score',
        recommendedNames: ['Documentary Score', 'Minimalist Score'],
        referenceIds: ['score-documentary', 'score-minimalist'],
        whyItWorks:
          'Steady, unobtrusive plucked pulses propel exposition forward without dictating how viewers must feel.',
      },
      {
        layer: 'Ambience',
        recommendedNames: ['City Traffic', 'Interior Home Ambience', 'Market Bustle'],
        referenceIds: ['amb-city-traffic', 'amb-interior-home', 'amb-market-bustle'],
        whyItWorks:
          'Subtle location room tone keeps interview cuts invisible and authentic.',
      },
      {
        layer: 'Transitions / Spatial',
        recommendedNames: ['Audio Ducking', 'Noise Reduction', 'J-Cut', 'L-Cut'],
        referenceIds: ['proc-ducking', 'proc-noise-reduction', 'trans-j-cut', 'trans-l-cut'],
        whyItWorks:
          'J-cuts and L-cuts weave B-roll smoothly across interview answers while ducking protects speech clarity.',
      },
    ],
  },
];

export const TEMPLE_LAYERING_TRACKS: AudioLayerTrack[] = [
  {
    id: 'temple-dialogue',
    layerNumber: 1,
    role: 'Dialogue',
    title: 'Sanctum Prayer / Voice Presence',
    description: 'Centered human vocal chant cadence inside the temple hall — always carries top mix priority.',
    defaultVolume: 0.85,
    sampleUrl: GENERATED_LAYER_MANIFEST['temple-dialogue']?.url ?? '/audio/layers/temple-dialogue.wav',
    sampleDurationSec: GENERATED_LAYER_MANIFEST['temple-dialogue']?.durationSec ?? 4.0,
    peaks: GENERATED_LAYER_MANIFEST['temple-dialogue']?.peaks ?? [],
    colorClass: 'text-sky-400',
    mixTargetDb: '-12 dB (Lead)',
  },
  {
    id: 'temple-foley',
    layerNumber: 2,
    role: 'Foley',
    title: 'Stone Footsteps & Cloth Rustle',
    description: 'Bare footsteps walking steadily across cool carved granite slabs with gentle fabric brush.',
    defaultVolume: 0.72,
    sampleUrl: GENERATED_LAYER_MANIFEST['temple-foley']?.url ?? '/audio/layers/temple-foley.wav',
    sampleDurationSec: GENERATED_LAYER_MANIFEST['temple-foley']?.durationSec ?? 4.0,
    peaks: GENERATED_LAYER_MANIFEST['temple-foley']?.peaks ?? [],
    colorClass: 'text-teal-400',
    mixTargetDb: '-18 dB (Tactile)',
  },
  {
    id: 'temple-ambience',
    layerNumber: 3,
    role: 'Ambience',
    title: 'Granite Hall Air & Dawn Birds',
    description: 'Continuous cool stone room tone with soft distant morning birds filtering through the courtyard.',
    defaultVolume: 0.6,
    sampleUrl: GENERATED_LAYER_MANIFEST['temple-ambience']?.url ?? '/audio/layers/temple-ambience.wav',
    sampleDurationSec: GENERATED_LAYER_MANIFEST['temple-ambience']?.durationSec ?? 4.0,
    peaks: GENERATED_LAYER_MANIFEST['temple-ambience']?.peaks ?? [],
    colorClass: 'text-emerald-400',
    mixTargetDb: '-28 dB (Bed)',
  },
  {
    id: 'temple-sfx',
    layerNumber: 4,
    role: 'Sound Effects',
    title: 'Bronze Temple Bell Resonance',
    description: 'Warm ceremonial bronze bell strike with shimmering metallic overtones punctuating the beat.',
    defaultVolume: 0.78,
    sampleUrl: GENERATED_LAYER_MANIFEST['temple-sfx']?.url ?? '/audio/layers/temple-sfx.wav',
    sampleDurationSec: GENERATED_LAYER_MANIFEST['temple-sfx']?.durationSec ?? 4.0,
    peaks: GENERATED_LAYER_MANIFEST['temple-sfx']?.peaks ?? [],
    colorClass: 'text-amber-400',
    mixTargetDb: '-14 dB (Accent)',
  },
  {
    id: 'temple-score',
    layerNumber: 5,
    role: 'Background Score',
    title: 'Tanpura Drone & Bansuri Flute',
    description: 'Subtle devotional tanpura root notes paired with a breathy bamboo flute melody underneath.',
    defaultVolume: 0.55,
    sampleUrl: GENERATED_LAYER_MANIFEST['temple-score']?.url ?? '/audio/layers/temple-score.wav',
    sampleDurationSec: GENERATED_LAYER_MANIFEST['temple-score']?.durationSec ?? 4.0,
    peaks: GENERATED_LAYER_MANIFEST['temple-score']?.peaks ?? [],
    colorClass: 'text-orange-400',
    mixTargetDb: '-24 dB (Support)',
  },
  {
    id: 'temple-spatial',
    layerNumber: 6,
    role: 'Spatial Effects',
    title: 'Ancient Stone Hall Reverb Tail',
    description: 'Diffused 3D acoustic shimmer that places every sound inside the same vast granite architecture.',
    defaultVolume: 0.48,
    sampleUrl: GENERATED_LAYER_MANIFEST['temple-spatial']?.url ?? '/audio/layers/temple-spatial.wav',
    sampleDurationSec: GENERATED_LAYER_MANIFEST['temple-spatial']?.durationSec ?? 4.0,
    peaks: GENERATED_LAYER_MANIFEST['temple-spatial']?.peaks ?? [],
    colorClass: 'text-violet-400',
    mixTargetDb: '-26 dB (Glue)',
  },
];

export const AUDIO_MIXING_LESSONS: AudioMixingLesson[] = [
  {
    id: 'lesson-fg-bg',
    title: 'Foreground vs Background Audio',
    subtitle: 'Decide what the audience must focus on right now',
    explanation:
      'Every frame has a clear sonic hierarchy. Foreground elements (spoken dialogue, hero foley, key SFX) stay crisp, dry, and centered. Background elements (ambience, distant chatter, score pads) sit quieter and wider so they support without competing.',
    practicalTip: 'If two sounds fight for attention at the same moment, mute one or lower the background layer by 6–10 dB.',
  },
  {
    id: 'lesson-layering',
    title: 'Audio Layering',
    subtitle: 'Why cinema sounds rich instead of flat',
    explanation:
      'Professional film audio is never a single AI clip. A believable scene stacks 4 to 6 complementary layers — ambience for space, foley for touch, SFX for weight, score for emotion, and dialogue for story.',
    practicalTip: 'Toggle individual layers on and off in the Temple console above to hear how empty a scene sounds without ambience or foley.',
  },
  {
    id: 'lesson-perspective',
    title: 'Sound Perspective',
    subtitle: 'Match acoustic distance to camera framing',
    explanation:
      'A Wide Shot needs more room reverb, softer highs, and stronger ambience; an Extreme Close-Up calls for dry, intimate, close-miked sound. Matching audio distance to lens focal length instantly tricks the brain into believing AI footage is real.',
    practicalTip: 'Cut from a wide exterior to a close-up interior? Drop wind volume and tighten reverb immediately on the cut.',
  },
  {
    id: 'lesson-continuity',
    title: 'Audio Continuity',
    subtitle: 'Invisible glue across hard picture cuts',
    explanation:
      'Even when the camera jumps angles 10 times in one room, uninterrupted ambience room tone and continuous score bind the shots into a single seamless reality. Silence gaps between clips expose amateur edits immediately.',
    practicalTip: 'Run one continuous room-tone or ambience track underneath the entire scene before cutting individual shots.',
  },
  {
    id: 'lesson-dialogue-priority',
    title: 'Dialogue Priority',
    subtitle: 'The story fails if the audience misses a word',
    explanation:
      'In narrative cinema, speech sits at the top of the mix (-12 dB average). Carve 1–3 kHz gently out of music beds or use automatic ducking whenever a character speaks so every syllable stays effortless to hear.',
    practicalTip: 'Keep music at -24 dB under dialogue, then let it swell up to -14 dB during wordless emotional pauses.',
  },
  {
    id: 'lesson-mixing',
    title: 'Audio Mixing & Frequency Balance',
    subtitle: 'Give low, mid, and high frequencies their own lane',
    explanation:
      'Mixing is about clarity, not loudness. Sub-bass booms live below 100 Hz, voice clarity lives at 1–4 kHz, and airy ambience/chimes sparkle above 6 kHz. High-passing non-bass tracks prevents muddy buildup.',
    practicalTip: 'Leave -3 dB to -6 dB headroom on your master bus so climactic impacts still hit hard without clipping.',
  },
];
