import type { AudioCategory } from '../types/audioLibrary';

export const AUDIO_CATEGORIES: AudioCategory[] = [
  {
    id: 'music_score',
    name: 'Music & Cinematic Score',
    shortName: 'Music & Score',
    description:
      'Emotional engine of cinema — orchestral themes, solo piano motifs, Indian classical ragas, dark synth pulses, and minimalist beds.',
    cinematicRole: 'Shapes audience emotion, signals story arcs, and binds montages together.',
    visual: {
      plate: 'score_quad',
      quadrant: 'tl',
      alt: 'Full symphony orchestra in warm golden cinema scoring stage',
    },
    accentClass: 'text-amber-400',
    expectedCount: 16,
  },
  {
    id: 'cinematic_sfx',
    name: 'Cinematic Sound Effects',
    shortName: 'Cinematic SFX',
    description:
      'Larger-than-life impacts, sub-bass drops, risers, whooshes, stingers, glass shatters, explosions, and sci-fi energy bursts.',
    cinematicRole: 'Punctuates reveals, accelerates pace, and adds visceral theatre weight.',
    visual: {
      plate: 'sfx_foley_quad',
      quadrant: 'tl',
      alt: 'Explosive cinematic shockwave with stone debris and embers',
    },
    accentClass: 'text-orange-400',
    expectedCount: 19,
  },
  {
    id: 'foley',
    name: 'Foley & Physical Sounds',
    shortName: 'Foley & Props',
    description:
      'Tactile human-scale realism — footsteps on stone, gravel, wood, and soil, cloth rustle, door creaks, blades, paper, and liquid.',
    cinematicRole: 'Grounds AI-generated footage in believable physical reality and touch.',
    visual: {
      plate: 'sfx_foley_quad',
      quadrant: 'tr',
      alt: 'Weathered boots stepping across wet cobblestones with crisp splash detail',
    },
    accentClass: 'text-teal-400',
    expectedCount: 18,
  },
  {
    id: 'ambience',
    name: 'Environmental Ambience',
    shortName: 'Ambience',
    description:
      'Continuous world beds — misty forests, monsoon rain, ocean surf, desert wind, bustling markets, railway stations, and room tone.',
    cinematicRole: 'Establishes geography, weather, time of day, and invisible scene continuity.',
    visual: {
      plate: 'ambience_quad',
      quadrant: 'tl',
      alt: 'Sunlit ancient forest canopy with misty dawn light and flowing stream',
    },
    accentClass: 'text-emerald-400',
    expectedCount: 18,
  },
  {
    id: 'dialogue_voice',
    name: 'Dialogue & Voice',
    shortName: 'Dialogue & Voice',
    description:
      'Natural dialogue, whispers, voiceover narration, inner monologues, crowd voices, and stylized radio, telephone, and robotic vocal treatments.',
    cinematicRole: 'Carries narrative clarity, character personality, and acoustic perspective.',
    visual: {
      plate: 'voice_quad',
      quadrant: 'tl',
      alt: 'Studio condenser microphone with warm amber acoustic booth lighting',
    },
    accentClass: 'text-sky-400',
    expectedCount: 19,
  },
  {
    id: 'horror_supernatural',
    name: 'Horror & Supernatural',
    shortName: 'Horror & Unseen',
    description:
      'Dread-inducing sub-bass drones, spectral whispers, metallic scrapes, discordant strings, racing heartbeats, and paranormal hums.',
    cinematicRole: 'Triggers primal unease, builds unbearable tension, and pays off shock reveals.',
    visual: {
      plate: 'spiritual_horror_quad',
      quadrant: 'bl',
      alt: 'Moonlit haunted stone corridor shrouded in cold blue mist',
    },
    accentClass: 'text-rose-400',
    expectedCount: 14,
  },
  {
    id: 'spiritual_divine',
    name: 'Spiritual & Divine Audio',
    shortName: 'Spiritual & Divine',
    description:
      'Resonant bronze temple bells, shankh conch calls, Om drones, bamboo bansuri flute, veena strings, sacred chants, and celestial choirs.',
    cinematicRole: 'Evokes reverence, transcendence, heritage architecture, and meditative calm.',
    visual: {
      plate: 'spiritual_horror_quad',
      quadrant: 'tl',
      alt: 'Ancient granite South Indian temple corridor with oil lamps and bronze bells',
    },
    accentClass: 'text-yellow-300',
    expectedCount: 12,
  },
  {
    id: 'audio_transitions',
    name: 'Audio Transitions',
    shortName: 'Transitions',
    description:
      'Editorial sound bridges — J-Cuts, L-Cuts, crossfades, hard cuts, reverse swells, whoosh bridges, silence drops, and echo tail outs.',
    cinematicRole: 'Guides viewer attention smoothly or shockingly across picture edits.',
    visual: {
      plate: 'mixing_spatial_quad',
      quadrant: 'tr',
      alt: 'Digital audio workstation timeline displaying amber and teal crossfade waveforms',
    },
    accentClass: 'text-indigo-400',
    expectedCount: 12,
  },
  {
    id: 'audio_processing',
    name: 'Audio Processing & Effects',
    shortName: 'Processing & FX',
    description:
      'Mixing craft — reverb spaces, rhythmic delay, EQ filtering (LPF/HPF), compression, dialogue ducking, sidechain, saturation, and granular synthesis.',
    cinematicRole: 'Sculpts clarity, depth, tone, and emotional distance inside the final mix.',
    visual: {
      plate: 'mixing_spatial_quad',
      quadrant: 'tl',
      alt: 'Professional cinema audio mixing console with motorized faders and VU meters',
    },
    accentClass: 'text-violet-400',
    expectedCount: 16,
  },
  {
    id: 'audio_dynamics',
    name: 'Audio Dynamics & Techniques',
    shortName: 'Dynamics',
    description:
      'Musical and acoustic motion — crescendo, decrescendo, staccato, legato, ostinato tension, dead silence, muffled walls, and Doppler pass-bys.',
    cinematicRole: 'Creates contrast between whisper-quiet intimacy and thunderous climaxes.',
    visual: {
      plate: 'mixing_spatial_quad',
      quadrant: 'bl',
      alt: 'Luminous golden concentric acoustic sound wave ripples on dark obsidian',
    },
    accentClass: 'text-cyan-400',
    expectedCount: 15,
  },
  {
    id: 'spatial_audio',
    name: 'Spatial Audio',
    shortName: 'Spatial Audio',
    description:
      'Sound placement in 3D space — mono focus, wide stereo imaging, 5.1/7.1 cinema surround, headphone binaural 3D, Dolby Atmos, and moving objects.',
    cinematicRole: 'Wraps the audience inside the physical world of the scene.',
    visual: {
      plate: 'mixing_spatial_quad',
      quadrant: 'br',
      alt: 'Dolby Atmos 360-degree cinema mixing dome with calibrated surround speaker rings',
    },
    accentClass: 'text-fuchsia-400',
    expectedCount: 10,
  },
];
