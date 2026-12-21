import type { ShotPackage } from '../types/shotPackage';
import {
  STUDIO_SCHEMA_VERSION,
  type CharacterProfile,
  type ContinuityReportItem,
  type EnvironmentProfile,
  type FilmProject,
  type OriginalShot,
  type OriginalStyleGuide,
  type ProductionPlan,
  type ProductionStatus,
  type PropProfile,
  type StoryDevelopment,
  type StudioAsset,
  type VideoCorrectionsMap,
} from '../types/studioEcosystem';
import { normalizeShotPackage } from './shotLogic';

const VALID_PROD_STATUS = new Set<ProductionStatus>([
  'planned',
  'in_progress',
  'generated',
  'review_required',
  'approved',
  'rejected',
  'finalised',
]);

function safeProdStatus(val: unknown, fallback: ProductionStatus = 'planned'): ProductionStatus {
  return typeof val === 'string' && VALID_PROD_STATUS.has(val as ProductionStatus)
    ? (val as ProductionStatus)
    : fallback;
}

export function createEmptyStory(title = 'Untitled Original Film'): StoryDevelopment {
  const now = new Date().toISOString();
  return {
    title,
    language: 'en',
    genre: 'Sci-Fi Drama',
    theme: 'Human connection in an automated world',
    logline: '',
    premise: '',
    synopsis: '',
    mainConflict: '',
    characterMotivations: '',
    characterArcs: '',
    narrativeStructure: 'three_act',
    beginning: '',
    middle: '',
    ending: '',
    plotPoints: [],
    climax: '',
    resolution: '',
    scenes: [],
    screenplay: '',
    revisions: [],
    updatedAt: now,
  };
}

export function createEmptyOriginalStyleGuide(): OriginalStyleGuide {
  return {
    visualIdentity: 'Grounded cinematic realism with tactile natural textures and expressive color separation.',
    colorPalette: 'Deep slate shadows (#182232), warm tungsten practicals (#E59A38), cool cyan moonlight highlights (#5CC8E0).',
    lightingLanguage: 'Motivated practical key lights paired with soft ambient bounce and crisp rim separation.',
    cinematographyStyle: 'Intimate handheld observational framing transitioning to locked composed wide shots at emotional turns.',
    cameraLanguage: '35mm normal perspective for grounded scenes; slow dolly push-ins reserved for realizations.',
    audioIdentity: 'Sparse acoustic ambience, tactile close-mic Foley, and restrained emotional cello/piano score.',
    continuityRules: 'Lock character wardrobe, props, eyeline direction (180-degree rule), and light source direction across every cut.',
    genreAndMood: 'Intimate atmospheric drama with quiet suspense.',
    aiGenerationInstructions: 'Keep character identity and wardrobe locked verbatim. Describe physical action and light behavior concretely without buzzwords.',
    updatedAt: new Date().toISOString(),
  };
}

export function createEmptyProductionPlan(): ProductionPlan {
  return {
    overview: 'Original AI-assisted short film production plan.',
    targetReleaseFormat: '16:9 4K Master (24 fps)',
    aspectRatio: '16:9',
    estimatedTotalDurationS: 0,
    scheduleDays: [],
    wardrobeRequirements: '',
    lightingRequirements: '',
    cameraRequirements: '',
    audioRequirements: '',
    vfxRequirements: '',
    requiredAssetsNotes: '',
    notes: '',
    tasks: [],
    updatedAt: new Date().toISOString(),
  };
}

export function createDefaultFilmProject(
  title = 'Midnight Signal (Original Short)',
  linkedReferenceVideoIds: string[] = [],
): FilmProject {
  const now = new Date().toISOString();
  const scene1Id = 'orig_sc_1';
  const scene2Id = 'orig_sc_2';
  const char1Id = 'orig_char_1';
  const env1Id = 'orig_env_1';
  const prop1Id = 'orig_prop_1';

  return {
    id: `proj_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    schemaVersion: STUDIO_SCHEMA_VERSION,
    title,
    loglineSummary:
      'A late-night radio archivist in Chennai discovers an unlogged tape that plays back conversations from twenty minutes in the future.',
    status: 'in_progress',
    linkedReferenceVideoIds,
    story: {
      title,
      language: 'en',
      genre: 'Mystery / Sci-Fi Thriller',
      theme: 'Can knowing the future save someone if listening changes the present?',
      logline:
        'A solitary night-shift audio archivist discovers a reel-to-reel tape broadcasting events twenty minutes before they happen outside her studio window.',
      premise:
        'Inside a monsoon-drenched coastal broadcast station, an archivist restores an unlabeled magnetic reel and hears her own studio doorbell ring before anyone arrives.',
      synopsis:
        'Meera works the graveyard shift digitizing historic Tamil radio reels. When a salt-damaged magnetic reel starts playing live audio from twenty minutes ahead, she must decide whether to warn a stranded commuter outside or keep the timeline intact.',
      mainConflict:
        'Every time Meera acts on a future recording, the tape hiss intensifies and the predicted outcome shifts unpredictably.',
      characterMotivations:
        'Meera wants to undo the guilt of an unanswered phone call from years ago; the stranger outside simply needs shelter from the storm.',
      characterArcs:
        'Meera moves from passive observer behind soundproof glass to decisive participant who steps into the rain.',
      narrativeStructure: 'three_act',
      beginning: 'Act I: Monsoon night shift at the quiet archive booth; Meera threads an unlabeled brass-spooled reel.',
      middle: 'Act II: She hears an exact future crash on the coastal road twenty minutes early and tests the tape’s accuracy.',
      ending: 'Act III: Choosing action over fear, she runs downstairs to flag down the vehicle just as the reel runs out.',
      plotPoints: [
        'Inciting Incident: The reel plays the exact sound of her mug tipping—ten seconds before she bumps it.',
        'Midpoint: A distant siren and screeching brakes echo from the speaker while the street outside is still calm.',
        'All Is Lost: The tape snaps mid-warning.',
        'Climax: Meera leaves the glass booth with a hand lantern to intercept the commuter.',
      ],
      climax: 'Meera steps onto the flooded road with an amber railway lantern, altering the predicted crash.',
      resolution: 'Silence returns to the archive; the erased reel spins smoothly with only monsoon rain outside.',
      scenes: [
        {
          id: scene1Id,
          sceneNumber: 1,
          slugline: 'INT. COASTAL RADIO ARCHIVE BOOTH - NIGHT',
          interiorExterior: 'INT',
          location: 'Coastal Radio Archive Booth',
          timeOfDay: 'Night / Monsoon Rain',
          summary: 'Meera threads an unlabeled corroded magnetic reel while rain streaks the control-room glass.',
          conflict: 'Static bursts reveal a crystal-clear voice warning of an imminent accident outside.',
          emotionalBeat: 'Quiet curiosity shifting to chilled disbelief.',
          characters: ['Meera'],
          props: ['Brass Reel-to-Reel Tape', 'Analog VU Meter Console'],
          estimatedDurationS: 12,
        },
        {
          id: scene2Id,
          sceneNumber: 2,
          slugline: 'EXT. COASTAL ROAD OUTSIDE STATION - NIGHT',
          interiorExterior: 'EXT',
          location: 'Rain-slicked Coastal Road',
          timeOfDay: 'Night / Heavy Rain',
          summary: 'Meera rushes out with an amber lantern as headlights cut through monsoon mist.',
          conflict: 'Visibility is near zero and the vehicle approaches fast.',
          emotionalBeat: 'Urgent determination.',
          characters: ['Meera'],
          props: ['Amber Storm Lantern'],
          estimatedDurationS: 9,
        },
      ],
      screenplay: [
        'FADE IN:',
        '',
        'INT. COASTAL RADIO ARCHIVE BOOTH - NIGHT',
        '',
        'Heavy monsoon rain drums against tall studio glass. Warm 2700K desk lamp light pools across a vintage reel-to-reel deck.',
        '',
        'MEERA (28), wearing over-ear studio headphones around her neck and a dark olive cotton kurta, threads a salt-corroded brass reel.',
        '',
        'MEERA',
        '(softly, testing mic)',
        'Reel forty-seven... unlabeled. Let us see what survived.',
        '',
        'The VU meter needles jump. Through the monitor speakers comes the unmistakable chime of her own front studio door—yet the corridor outside is empty.',
        '',
        'CUT TO:',
        '',
        'EXT. COASTAL ROAD OUTSIDE STATION - NIGHT',
        '',
        'Wet asphalt mirrors cool 6000K streetlight reflections. Meera steps into the downpour raising a warm amber storm lantern.',
      ].join('\n'),
      revisions: [
        {
          id: 'srev_init',
          label: 'v1.0 — Initial Concept Draft',
          createdAt: now,
          logline:
            'A solitary night-shift audio archivist discovers a reel-to-reel tape broadcasting events twenty minutes before they happen outside her studio window.',
          synopsis: 'Initial short-film beat sheet set during a Chennai monsoon night.',
          screenplay: 'INT. COASTAL RADIO ARCHIVE BOOTH - NIGHT\nMeera threads an unlabeled reel.',
          notes: 'Seed starter revision.',
        },
      ],
      updatedAt: now,
    },
    characters: [
      {
        id: char1Id,
        name: 'Meera',
        role: 'Protagonist (Audio Archivist)',
        description: 'Focused, observant late-night sound archivist haunted by past hesitation.',
        appearance: 'South Indian woman, expressive dark eyes, slight rain dampness at hairline in exterior scenes.',
        ageRange: '27–30',
        hair: 'Shoulder-length dark wavy hair loosely pinned back with a matte wooden clip.',
        clothing: 'Deep olive handloom cotton kurta, charcoal knit shawl over shoulders, silver analog wristwatch.',
        accessories: 'Vintage coiled-cable studio monitor headphones around neck; brass archive key.',
        bodyProportions: 'Medium build, alert upright posture at the mixing console.',
        distinctiveFeatures: 'Faint ink smudge on right index finger from logging tape labels.',
        personality: 'Methodical, empathetic, quietly courageous.',
        voiceProfile: 'Calm, articulate mezzo-soprano, warm Tamil-inflected English, soft breathy intensity when urgent.',
        referenceImageUrls: [],
        designApproved: true,
        lockedForPrompts: true,
        updatedAt: now,
      },
    ],
    environments: [
      {
        id: env1Id,
        name: 'Coastal Radio Archive Booth',
        location: '1970s Chennai coastal broadcast station, second floor',
        architecture: 'Acoustic slatted teak wood paneling, heavy double-pane rain-streaked glass window.',
        layout: 'Central analog mixing desk facing the wet window; floor-to-ceiling steel tape shelves behind.',
        materials: 'Warm oiled teak, brushed aluminum console faceplates, glass, matte black acoustic foam.',
        colorPalette: 'Warm amber 2700K desk glow contrasted with 6000K blue-teal monsoon glass reflections.',
        lighting: 'Single warm banker desk lamp (2700K) + glowing amber VU meters + cool blue rain moonlight through window.',
        timeOfDay: 'Midnight during coastal monsoon',
        props: ['Reel-to-Reel Tape Deck', 'Brass-Spooled Tape #47', 'Ceramic Coffee Tumbler'],
        referenceImageUrls: [],
        designApproved: true,
        updatedAt: now,
      },
    ],
    props: [
      {
        id: prop1Id,
        name: 'Brass-Spooled Tape #47',
        identity: 'Hero narrative catalyst object',
        appearance: 'Corroded 7-inch brushed brass reel with faded handwritten paper label "47".',
        material: 'Tarnished brass flange and dark brown oxide magnetic tape.',
        color: 'Aged antique bronze with pale yellowed paper label.',
        dimensions: '7-inch diameter reel, 1/4-inch tape width.',
        ownership: 'Unlogged archive vault shelf',
        sceneIds: [scene1Id],
        continuityRequirements: 'Label "47" must stay partially legible; tape spools clockwise from left supply reel to right take-up reel.',
        updatedAt: now,
      },
    ],
    originalShots: [
      {
        id: 'orig_shot_1',
        origin: 'original_film',
        sceneId: scene1Id,
        shotNumber: 1,
        orderIndex: 0,
        title: 'Establishing Archive Booth & Monsoon Glass',
        description: 'Slow push-in behind Meera at the analog console as rain streams down the tall studio window.',
        shotSize: 'Medium Wide Shot (MWS)',
        cameraAngle: 'Eye-Level',
        cameraMovement: 'Slow Dolly Push-In',
        lensChoice: '35mm prime, shallow-medium DOF',
        lighting: 'Warm 2700K desk lamp key from left; cool 6000K blue rain moonlight rim on window glass.',
        colorMood: 'Warm amber practical glow vs deep monsoon slate-teal shadows',
        characterIds: [char1Id],
        characterPositions: 'Meera seated slightly right-of-center facing console and window',
        environmentId: env1Id,
        environmentSummary: 'Coastal Radio Archive Booth with teak acoustic slats and glowing VU meters',
        propIds: [prop1Id],
        propsSummary: 'Brass-spooled tape #47 mounted on left spindle',
        dialogue: 'MEERA: "Reel forty-seven... unlabeled. Let us see what survived."',
        audioRequirements: 'Steady monsoon rain on glass, subtle 60Hz analog transformer hum, soft tape motor click.',
        transitionIn: 'Fade in',
        transitionOut: 'Hard cut',
        durationS: 6,
        visualReferenceAssetIds: [],
        keyframeNote: 'Anchor lamp reflection on wet window and exact teak wood console layout.',
        imagePrompt: 'Medium wide cinematic still inside a 1970s coastal radio archive booth at night, South Indian woman in olive cotton kurta with studio headphones around her neck threading a brass reel-to-reel tape deck, warm 2700K desk lamp glow, cool blue monsoon rain streaking tall studio glass, 35mm lens.',
        videoPrompt: 'Slow dolly push-in behind Meera at the teak radio console as she presses play on brass reel #47; amber VU meter needles twitch while heavy rain streams outside the dark studio glass.',
        negativePrompt: 'Modern digital monitors, harsh daylight, extra fingers, flickering text, plastic CGI sheen.',
        status: 'planned',
        continuityNotes: 'Headphones rest around neck; reel #47 sits on left spindle.',
        linkedLearningRefIds: ['cine-size-mws', 'light-practical', 'move-dolly-in', 'color-teal-orange'],
        updatedAt: now,
      },
      {
        id: 'orig_shot_2',
        origin: 'original_film',
        sceneId: scene1Id,
        shotNumber: 2,
        orderIndex: 1,
        title: 'VU Meter Spike & Realization Close-Up',
        description: 'Tight close-up on Meera’s eyes widening as the monitor speaker plays her own studio chime.',
        shotSize: 'Close-Up (CU)',
        cameraAngle: 'Eye-Level',
        cameraMovement: 'Static Lock-Off with subtle rack focus',
        lensChoice: '85mm portrait lens, shallow DOF',
        lighting: 'Soft Rembrandt warm key from desk lamp across cheek; cool blue backlight edge.',
        colorMood: 'Rich amber skin tones protected against cool dark teal background',
        characterIds: [char1Id],
        characterPositions: 'Meera centered-left looking toward off-screen monitor speaker on right',
        environmentId: env1Id,
        environmentSummary: 'Softly blurred tape shelves and glowing amber console indicators behind her',
        propIds: [prop1Id],
        propsSummary: 'Studio headphones resting on collarbone',
        dialogue: '',
        audioRequirements: 'J-cut sharp metallic studio door chime from speaker followed by eerie tape hiss swell.',
        transitionIn: 'J-cut',
        transitionOut: 'Hard cut',
        durationS: 5,
        visualReferenceAssetIds: [],
        keyframeNote: 'Preserve exact olive kurta collar, wooden hair clip, and warm cheek highlight.',
        imagePrompt: 'Close-up 85mm cinema portrait of Meera, South Indian woman in olive kurta with headphones around neck, warm 2700K Rembrandt desk lamp key light, eyes widening in quiet realization, shallow depth of field with warm amber console bokeh.',
        videoPrompt: 'Static 85mm close-up as Meera freezes mid-breath and slowly turns her gaze toward the monitor speaker off-screen right; subtle amber VU meter glow flickers across her cheek.',
        negativePrompt: 'Face drift, changing hair clip, harsh overhead shadows, jerky head motion.',
        status: 'planned',
        continuityNotes: 'Match warm key light direction (camera left) from Shot 1.',
        linkedLearningRefIds: ['cine-size-cu', 'light-rembrandt', 'edit-j-cut', 'color-skin-tone'],
        updatedAt: now,
      },
    ],
    continuityReports: [
      {
        id: 'cont_seed_1',
        sourceDomain: 'original_film',
        category: 'lighting',
        severity: 'info',
        shotIds: ['orig_shot_1', 'orig_shot_2'],
        shotNumbers: [1, 2],
        title: 'Key Light Direction Lock (Camera Left 2700K)',
        detail: 'Shot 1 establishes the warm banker desk lamp on camera left; Shot 2 maintains Rembrandt warm key on Meera’s left cheek.',
        recommendation: 'Keep desk lamp key consistently on camera left across all Scene 1 close-ups.',
        approvalStatus: 'approved',
        createdAt: now,
      },
    ],
    productionPlan: {
      overview: '2-scene monsoon sci-fi mystery short film utilizing locked character and lighting continuity.',
      targetReleaseFormat: '16:9 4K Master (24 fps)',
      aspectRatio: '16:9',
      estimatedTotalDurationS: 11,
      scheduleDays: [
        {
          id: 'day_1',
          dayNumber: 1,
          label: 'Block 1 — Archive Booth Interior & Keyframes',
          location: 'Coastal Radio Archive Booth (AI Plate + Video Pass)',
          sceneIds: [scene1Id],
          callNotes: 'Lock Meera character sheet and teak console plate before generating Shots 1–2.',
        },
        {
          id: 'day_2',
          dayNumber: 2,
          label: 'Block 2 — Coastal Road Exterior & Sound Mix',
          location: 'Rain-slicked Coastal Road',
          sceneIds: [scene2Id],
          callNotes: 'Maintain olive kurta + wet hair continuity and amber lantern practical glow.',
        },
      ],
      wardrobeRequirements: 'Deep olive handloom kurta, charcoal knit shawl, silver wristwatch, studio headphones.',
      lightingRequirements: 'Warm 2700K practical desk lamp & amber lantern vs 6000K cool monsoon night ambient.',
      cameraRequirements: '35mm establishing & 85mm close-up perspective; slow dolly push-in + static tension lock-offs.',
      audioRequirements: 'Monsoon rain ambience bed, analog tape motor foley, clean dialogue stems, subtle cello tension drone.',
      vfxRequirements: 'Rain droplets on glass and subtle glowing VU meter needle reaction.',
      requiredAssetsNotes: 'Approved Meera character portrait, Archive Booth environment plate, Brass Tape #47 prop plate.',
      notes: 'All shots remain independent from imported reference-video analyses.',
      tasks: [
        {
          id: 'task_1',
          title: 'Approve Meera character turnaround & wardrobe lock',
          department: 'Direction',
          status: 'approved',
          linkedShotIds: ['orig_shot_1', 'orig_shot_2'],
          notes: 'Locked in Character & Continuity Studio.',
        },
        {
          id: 'task_2',
          title: 'Generate Shot 01 & Shot 02 first-frame keyframes',
          department: 'AI Generation',
          status: 'in_progress',
          linkedShotIds: ['orig_shot_1', 'orig_shot_2'],
          notes: 'Use AI Model Prompt Studio with character lock enabled.',
        },
      ],
      updatedAt: now,
    },
    styleGuide: createEmptyOriginalStyleGuide(),
    promptTemplates: [
      {
        id: 'tmpl_orig_cinema',
        name: 'Original Narrative Shot (Continuity Locked)',
        mode: 'original',
        providerId: 'google_veo',
        description: 'Structured narrative cinema template combining character locks, environment, lighting, and audio cues.',
        templateBody:
          '{{shotSize}}, {{cameraAngle}}, {{lensChoice}}. {{characterInstructions}} in {{environmentInstructions}}. Action: {{action}}. Camera: {{cameraMovement}}. Lighting: {{lighting}}. Color Mood: {{colorMood}}. Audio: {{audio}}.',
        negativeTemplate: 'Warped hands, identity drift, flickering textures, unintended text overlays, unnatural physics.',
        tags: ['narrative', 'original', 'continuity'],
        createdAt: now,
      },
      {
        id: 'tmpl_ref_study',
        name: 'Reference Video Technique Recreation',
        mode: 'recreation',
        providerId: 'google_flow',
        description: 'Reconstructs a studied reference shot’s framing, lighting temperature, and camera choreography.',
        templateBody:
          '[Recreation Study] {{framing}} | {{cameraMovement}} | Scene: {{scene}} | Lighting: {{lighting}} | Audio: {{audio}}.',
        negativeTemplate: 'Flickering geometry, mismatched lighting direction, motion artifacts.',
        tags: ['recreation', 'study'],
        createdAt: now,
      },
    ],
    promptVersions: [],
    createdAt: now,
    updatedAt: now,
  };
}

/**
 * Safely migrate and validate an array of legacy or v3 ShotPackages without losing existing data.
 */
export function migrateShotPackages(raw: unknown): ShotPackage[] {
  if (!Array.isArray(raw)) return [];
  const results: ShotPackage[] = [];
  for (const item of raw) {
    const normalized = normalizeShotPackage(item);
    if (normalized) {
      results.push(normalized);
    }
  }
  return results;
}

/**
 * Safely migrate and validate a FilmProject object using explicit defaults so missing fields
 * never destroy existing user content.
 */
export function migrateFilmProject(raw: unknown): FilmProject | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const now = new Date().toISOString();
  const id = typeof r.id === 'string' && r.id.trim() ? r.id.trim() : `proj_${Date.now()}`;
  const title = typeof r.title === 'string' && r.title.trim() ? r.title.trim() : 'Untitled Film Project';

  const rawStory = (r.story && typeof r.story === 'object' ? r.story : {}) as Partial<StoryDevelopment>;
  const baseStory = createEmptyStory(rawStory.title || title);
  const story: StoryDevelopment = {
    ...baseStory,
    ...rawStory,
    title: rawStory.title || title,
    plotPoints: Array.isArray(rawStory.plotPoints) ? rawStory.plotPoints.map(String) : [],
    scenes: Array.isArray(rawStory.scenes) ? rawStory.scenes : [],
    revisions: Array.isArray(rawStory.revisions) ? rawStory.revisions : [],
  };

  const rawPlan = (r.productionPlan && typeof r.productionPlan === 'object'
    ? r.productionPlan
    : {}) as Partial<ProductionPlan>;
  const basePlan = createEmptyProductionPlan();
  const productionPlan: ProductionPlan = {
    ...basePlan,
    ...rawPlan,
    scheduleDays: Array.isArray(rawPlan.scheduleDays) ? rawPlan.scheduleDays : [],
    tasks: Array.isArray(rawPlan.tasks) ? rawPlan.tasks : [],
  };

  const rawStyle = (r.styleGuide && typeof r.styleGuide === 'object'
    ? r.styleGuide
    : {}) as Partial<OriginalStyleGuide>;
  const styleGuide: OriginalStyleGuide = {
    ...createEmptyOriginalStyleGuide(),
    ...rawStyle,
  };

  const originalShots: OriginalShot[] = Array.isArray(r.originalShots)
    ? r.originalShots.map((item, idx) => {
        const s = (item && typeof item === 'object' ? item : {}) as Partial<OriginalShot>;
        return {
          id: typeof s.id === 'string' && s.id ? s.id : `orig_shot_${idx + 1}`,
          origin: 'original_film',
          sceneId: typeof s.sceneId === 'string' ? s.sceneId : '',
          shotNumber: typeof s.shotNumber === 'number' && s.shotNumber > 0 ? s.shotNumber : idx + 1,
          orderIndex: typeof s.orderIndex === 'number' ? s.orderIndex : idx,
          title: typeof s.title === 'string' ? s.title : `Shot ${idx + 1}`,
          description: typeof s.description === 'string' ? s.description : '',
          shotSize: typeof s.shotSize === 'string' ? s.shotSize : 'Medium Shot (MS)',
          cameraAngle: typeof s.cameraAngle === 'string' ? s.cameraAngle : 'Eye-Level',
          cameraMovement: typeof s.cameraMovement === 'string' ? s.cameraMovement : 'Static',
          lensChoice: typeof s.lensChoice === 'string' ? s.lensChoice : '35mm',
          lighting: typeof s.lighting === 'string' ? s.lighting : '',
          colorMood: typeof s.colorMood === 'string' ? s.colorMood : '',
          characterIds: Array.isArray(s.characterIds) ? s.characterIds.map(String) : [],
          characterPositions: typeof s.characterPositions === 'string' ? s.characterPositions : '',
          environmentId: typeof s.environmentId === 'string' ? s.environmentId : undefined,
          environmentSummary: typeof s.environmentSummary === 'string' ? s.environmentSummary : '',
          propIds: Array.isArray(s.propIds) ? s.propIds.map(String) : [],
          propsSummary: typeof s.propsSummary === 'string' ? s.propsSummary : '',
          dialogue: typeof s.dialogue === 'string' ? s.dialogue : '',
          audioRequirements: typeof s.audioRequirements === 'string' ? s.audioRequirements : '',
          transitionIn: typeof s.transitionIn === 'string' ? s.transitionIn : 'Hard cut',
          transitionOut: typeof s.transitionOut === 'string' ? s.transitionOut : 'Hard cut',
          durationS: typeof s.durationS === 'number' && s.durationS > 0 ? s.durationS : 4,
          visualReferenceAssetIds: Array.isArray(s.visualReferenceAssetIds)
            ? s.visualReferenceAssetIds.map(String)
            : [],
          keyframeImageUrl: typeof s.keyframeImageUrl === 'string' ? s.keyframeImageUrl : undefined,
          keyframeNote: typeof s.keyframeNote === 'string' ? s.keyframeNote : '',
          imagePrompt: typeof s.imagePrompt === 'string' ? s.imagePrompt : '',
          videoPrompt: typeof s.videoPrompt === 'string' ? s.videoPrompt : '',
          negativePrompt: typeof s.negativePrompt === 'string' ? s.negativePrompt : '',
          status: safeProdStatus(s.status, 'planned'),
          styleOverrides: s.styleOverrides,
          continuityNotes: typeof s.continuityNotes === 'string' ? s.continuityNotes : '',
          linkedLearningRefIds: Array.isArray(s.linkedLearningRefIds)
            ? s.linkedLearningRefIds.map(String)
            : [],
          updatedAt: typeof s.updatedAt === 'string' ? s.updatedAt : now,
        };
      })
    : [];

  return {
    id,
    schemaVersion: STUDIO_SCHEMA_VERSION,
    title,
    loglineSummary: typeof r.loglineSummary === 'string' ? r.loglineSummary : story.logline,
    status: safeProdStatus(r.status, 'in_progress'),
    linkedReferenceVideoIds: Array.isArray(r.linkedReferenceVideoIds)
      ? r.linkedReferenceVideoIds.map(String)
      : [],
    story,
    originalShots,
    characters: Array.isArray(r.characters) ? (r.characters as CharacterProfile[]) : [],
    environments: Array.isArray(r.environments) ? (r.environments as EnvironmentProfile[]) : [],
    props: Array.isArray(r.props) ? (r.props as PropProfile[]) : [],
    continuityReports: Array.isArray(r.continuityReports)
      ? (r.continuityReports as ContinuityReportItem[])
      : [],
    productionPlan,
    styleGuide,
    promptTemplates: Array.isArray(r.promptTemplates) ? r.promptTemplates : [],
    promptVersions: Array.isArray(r.promptVersions) ? r.promptVersions : [],
    createdAt: typeof r.createdAt === 'string' ? r.createdAt : now,
    updatedAt: typeof r.updatedAt === 'string' ? r.updatedAt : now,
  };
}

export function migrateVideoCorrections(raw: unknown): VideoCorrectionsMap {
  if (!raw || typeof raw !== 'object') return {};
  const result: VideoCorrectionsMap = {};
  for (const [videoId, findings] of Object.entries(raw as Record<string, unknown>)) {
    if (!findings || typeof findings !== 'object') continue;
    result[videoId] = {};
    for (const [findingId, corr] of Object.entries(findings as Record<string, unknown>)) {
      if (!corr || typeof corr !== 'object') continue;
      const c = corr as Record<string, unknown>;
      const status =
        c.approvalStatus === 'approved' ||
        c.approvalStatus === 'corrected' ||
        c.approvalStatus === 'flagged' ||
        c.approvalStatus === 'pending'
          ? c.approvalStatus
          : 'pending';
      result[videoId][findingId] = {
        findingId,
        videoId,
        correctedTechniqueName:
          typeof c.correctedTechniqueName === 'string' ? c.correctedTechniqueName : undefined,
        userNote: typeof c.userNote === 'string' ? c.userNote : undefined,
        approvalStatus: status,
        updatedAt: typeof c.updatedAt === 'string' ? c.updatedAt : new Date().toISOString(),
      };
    }
  }
  return result;
}

export function migrateStudioAssets(raw: unknown): StudioAsset[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (item): item is StudioAsset =>
      Boolean(item && typeof item === 'object' && typeof (item as StudioAsset).id === 'string'),
  );
}
