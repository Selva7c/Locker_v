import type { ShotPackage } from '../types/shotPackage';

export const LOCKER_SHOT_PACKAGE: ShotPackage = {
  id: 'locker-0KWsw5KDNuk',
  folder_id: '',
  title: 'Locker — Short AI Film (Higgsfield Talent Contest)',
  source_url: 'https://www.youtube.com/watch?v=0KWsw5KDNuk',
  aspect_ratio: '16:9',
  total_duration_s: 430,
  total_runtime_label: '07:10',
  target_generator_syntax: 'General / Seedance 2.0 compatible',
  mode: 'image-to-video (first-frame anchored) & text-to-video',
  created_at: '2026-12-19T00:00:00Z',
  project_metadata: {
    resolution: '1920x1080',
    frame_rate: 24,
    video_format: 'mp4',
    audio_available: true,
    audio_sample_rate: 48000,
    audio_channels: 'Stereo',
  },
  style_guide: {
    visual_medium_and_render_look:
      'Stylized 3D CGI animation with tactile miniature/clay-like material shading—soft subsurface skin shaders, exaggerated expressive facial rigs, subtle specular micro-scratches on painted steel and plastic props, and crisp volumetric bloom on magical sparkle/dissolve VFX.',
    color_palette_and_contrast:
      'Damp basement locker room and night alleys in desaturated teal, moss green, and slate charcoal (medium-high contrast); retro diner in warm amber, mustard, and pastel pink; wealth and VIP club sequences in crimson, neon magenta, and deep violet.',
    lighting_rig_and_key_direction:
      'Flickering 4800K overhead industrial fluorescent tubes in locker room and corridors; warm 2700K practical pendant lamps in diner and security booth; cool blue moonlight rim with wet-asphalt specular bounces in exterior alleys; bright white-gold/magenta volumetric spill on wish activations.',
    environment_set_locks: [
      {
        id: 'env-locker-room',
        name: 'Basement Locker Room',
        description:
          'Narrow tiled basement corridor with damp reflective floor, exposed rusty pipes, wooden center bench, and rows of weathered turquoise metal lockers (numbered #11–#15 and #25 with slatted vents).',
      },
      {
        id: 'env-booth-alley',
        name: 'Security Booth & Brick Alley',
        description:
          'Cramped wood-and-glass booth with green desk lamp and retro off-white digital clock; narrow wet brick alley with steaming wall-mounted HVAC units (snow-covered in winter climax).',
      },
      {
        id: 'env-diner',
        name: 'Retro Diner & Burger Counter',
        description:
          'Warm amber-and-pastel-pink diner with checkered tile floor, red vinyl stools, hanging pendant lamps, clear TIPS jar, and wall-mounted TV.',
      },
      {
        id: 'env-secondary',
        name: 'Luxury & City Sets',
        description:
          'High-key glossy auto showroom turntable, sparse blue-lit apartment, candlelit upscale restaurant, wet neon city street, and purple neon VIP lounge.',
      },
    ],
    character_locks: [
      {
        id: 'char-joon',
        name: 'Joon (Protagonist)',
        description:
          'Early-20s lanky East Asian male cook/waiter, messy black hair, oversized gold-rimmed glasses repaired with yellow tape on the upper-left frame. Base wardrobe: white waiter/chef shirt over maroon apron. Alternates: grey zip hoodie (bus), white tuxedo (dinner date), black designer puffer jacket (winter climax).',
        voice_profile: 'Young adult male (22), expressive energetic tenor, quick comedic breathiness',
      },
      {
        id: 'char-guard',
        name: 'Old Guard (Night Watchman)',
        description:
          'Elderly East Asian male, weary dark-circled eyes, white mustache, dark peaked security cap, olive utility jacket, classic green metal thermos, chipped white mug, and heavy metal flashlight.',
        voice_profile: 'Elderly gravelly baritone (68), slow unhurried deadpan, warm tired undertone',
      },
      {
        id: 'char-clones',
        name: 'Joon Clones',
        description:
          'Exact facial and build replicas of Joon distinguished by wardrobe (mustard-gold tracksuit, red/white tuxedo, multi-job uniforms) that dissolve into shimmering golden dust after 9 hours.',
        voice_profile: 'Same youthful voice as Joon with cockier, slightly louder swagger',
      },
      {
        id: 'char-women',
        name: 'Supporting Female Cast',
        description:
          '(a) Friendly pastel diner cashier; (b) Fierce black-haired goth girl in green leather jacket; (c) Sweet curly-haired brunette in pink knit sweater; (d) Final-scene female worker with wooden chopsticks pinned in her hair bun carrying a white quilted designer handbag.',
        voice_profile: 'Warm friendly mezzo (cashier) to poised, determined whisper (final worker)',
      },
    ],
    audio_score_sfx_baseline:
      'Playful heist-jazz brass and upright-bass groove for escalation montages; quiet ambient hum and dripping pipes in basement scenes; high-pitched crystalline chime + low whoosh on locker wishes; crackling fizz on 9-hour dissolves; punchy foley (ceramic clatter, locker slams, screeching tires, sirens) and crisp character dialogue.',
    audio_technicals: {
      music_genre: 'Playful Heist-Jazz Brass + Minimal Solo Piano',
      music_mood: 'Mischievous comedic escalation shifting into bittersweet melancholy',
      tempo_bpm: 118,
      instruments: [
        'Muted Trumpet & Trombone',
        'Plucked Upright Double Bass',
        'Brushed Jazz Snare',
        'Warm Felt Piano',
        'Orchestral Strings',
      ],
      ambience_bed:
        '60Hz overhead fluorescent hum & dripping pipes (basement); warm muffled diner chatter (diner); cold wet brick alley HVAC drone (night exterior).',
      foley_signature: [
        'Ceramic dish stack clatter & steaming coffee pour',
        'Metallic locker latch click & heavy door slam',
        'High-pitched crystalline chime + deep sub whoosh (wish trigger)',
        'Crackling ember fizz into golden sand shimmer (9-hour dissolve)',
        'Screeching sports-car tires, smartphone shutter clicks & sirens',
      ],
      mix_levels: {
        dialogue_db: '0 dB (Lead Clarity)',
        sfx_db: '-6 dB (Punchy Foley)',
        music_db: '-14 dB (Under Dialogue)',
        ambience_db: '-22 dB (Room Bed)',
      },
      voice_profiles: [
        {
          character_name: 'Joon (Protagonist)',
          voice_type: 'Young East Asian male (early 20s), bright expressive tenor',
          delivery: 'Excitable, slightly breathy on sighs, quick comedic inflection',
          pitch: 'Medium-High',
          pace: 'Brisk (1.08x)',
          elevenlabs_prompt:
            'Young male early-20s animated lead voice, earnest and slightly frazzled, close-mic clarity. ElevenLabs: Stability 42%, Similarity 80%, Style 38%.',
          sample_line: 'Wish I had new ones... Wait—I want fifty thousand dollars. Small bills!',
        },
        {
          character_name: 'Old Guard (Night Watchman)',
          voice_type: 'Elderly male (late 60s), gravelly weathered baritone',
          delivery: 'Slow deadpan pauses, gentle world-weary warmth in climax',
          pitch: 'Low',
          pace: 'Slow (0.82x)',
          elevenlabs_prompt:
            'Elderly night watchman, raspy calm baritone, unhurried dry delivery, studio warmth. ElevenLabs: Stability 62%, Similarity 82%, Style 22%.',
          sample_line: 'Nobody was here. Didn’t see a thing. Every nine hours... forever. Shift is over.',
        },
        {
          character_name: 'Joon Clones',
          voice_type: 'Young male identical timbre to Joon, bolder swagger',
          delivery: 'Confident, playful, slightly theatrical',
          pitch: 'Medium',
          pace: 'Fast (1.12x)',
          elevenlabs_prompt:
            'Same vocal print as Joon with confident playful edge and upbeat energy. ElevenLabs: Stability 45%, Similarity 85%, Style 40%.',
          sample_line: 'You talkin’ to me? Clock is ticking—let’s double the shift!',
        },
        {
          character_name: 'Supporting Female Cast',
          voice_type: 'Young female (mid-20s), warm mezzo switching to sharp ambition',
          delivery: 'Friendly bright smile in diner; hushed fierce whisper in final scene',
          pitch: 'Medium',
          pace: 'Controlled (0.95x)',
          elevenlabs_prompt:
            'Young female clear conversational voice, crisp articulation, smooth shift from warm to fiercely whispered. ElevenLabs: Stability 50%, Similarity 78%, Style 35%.',
          sample_line: 'Someone left a bag in my locker... I want... Everything.',
        },
      ],
    },
  },
  shots: [
    {
      shot_number: 1,
      start_time: '00:00',
      end_time: '00:01',
      duration_s: 0.4,
      cut_type: 'Hard cut',
      observation:
        'Joon lurches through a swinging kitchen doorway carrying an unstable tower of dirty ceramic plates; clattering dish SFX.',
      framing_and_lens: 'Medium close-up, eye-level, 35mm, f/2.8 shallow DOF.',
      camera_motion: 'Static lock-off with brief handheld jolt.',
      subject_action_and_physics:
        'Torso pitches forward; ceramic plate stack sways side-to-side with springy wobble.',
      ai_video_prompt:
        'Stylized 3D CGI young East Asian waiter with messy black hair, gold-rimmed glasses taped yellow on the left, white shirt, and maroon apron carrying a wobbling stack of dirty ceramic plates through a restaurant kitchen doorway; warm 3000K interior key light, 35mm shallow DOF, subtle handheld jolt, clattering ceramic SFX.',
      negative_avoid:
        'Morphing plate count, extra fingers, photorealistic live-action texture.',
      keyframe_note: 'First-frame anchor required + Joon character reference sheet.',
      high_risk_continuity: false,
      uncertain_flags: [],
      attributes: {
        scene_id: 'SC_001',
        scene_title: 'Retro Diner Rush',
        location_type: 'Interior',
        time_of_day: 'Night',
        scene_mood: 'Harried comedic energy',
        evidence_classification: 'observed',
        observation_confidence: 0.96,
        subjects: [
          {
            name: 'Joon',
            screen_position: 'Center',
            expression: 'Strained wide-eyed focus',
            emotion: 'Exhausted stress',
            movement: 'Lurching through swinging doorway',
            wardrobe: 'White waiter shirt, maroon apron, taped glasses',
          },
        ],
        camera: {
          shot_type: 'MCU',
          camera_angle: 'Eye-Level',
          focal_length_mm: 35,
          depth_of_field: 'Shallow (f/2.8)',
          movement_type: 'Static with brief handheld jolt',
        },
        lighting: {
          lighting_type: 'Practical Overhead',
          key_source: 'Warm diner interior pendants',
          colour_temperature_k: 3000,
          contrast: 'Medium',
        },
        props: ['Tower of dirty ceramic plates', 'Swinging kitchen door'],
        sound_effects: ['Clattering ceramic dish stack', 'Swinging door thump'],
      },
    },
    {
      shot_number: 2,
      start_time: '00:01',
      end_time: '00:02',
      duration_s: 0.8,
      cut_type: 'Hard cut',
      observation:
        'A server in a red uniform pours dark beverage from a black kettle into a white ceramic mug; crisp liquid pour SFX.',
      framing_and_lens: 'Close-up, slight low angle, 50mm, sharp focus on liquid stream.',
      camera_motion: 'Static lock-off.',
      subject_action_and_physics:
        'Steady laminar stream arcs into the mug with small glossy splashes inside the rim.',
      ai_video_prompt:
        'Stylized 3D close-up of a server in a red uniform pouring dark liquid from a matte black kettle into a white ceramic mug on a glossy diner tabletop against warm yellow wall tiles; 50mm lens, crisp specular highlights, gentle steam, pouring liquid SFX.',
      negative_avoid: 'Broken liquid mesh, clipping spout, wobbling mug geometry.',
      keyframe_note: 'None.',
      high_risk_continuity: false,
      uncertain_flags: [],
    },
    {
      shot_number: 3,
      start_time: '00:02',
      end_time: '00:03',
      duration_s: 1.0,
      cut_type: 'Hard cut',
      observation:
        'Bustling retro diner interior packed with patrons eating bowls and burgers; muffled chatter and utensil clinks.',
      framing_and_lens: 'High-angle wide establishing shot, 24mm, deep DOF.',
      camera_motion: 'Static overhead lock-off.',
      subject_action_and_physics:
        'Background diners shift, lift bowls, and converse under warm hanging pendant lights.',
      ai_video_prompt:
        'High-angle 24mm wide 3D animated establishing shot of a lively retro diner filled with customers seated on red stools and booths eating noodles and burgers; warm amber pendant lighting, stylized matte-and-gloss materials, ambient diner chatter.',
      negative_avoid: 'Frozen mannequins, warped table geometry, flickering shadows.',
      keyframe_note: 'Environment reference frame (diner).',
      high_risk_continuity: false,
      uncertain_flags: [],
    },
    {
      shot_number: 4,
      start_time: '00:03',
      end_time: '00:04',
      duration_s: 0.8,
      cut_type: 'Match cut',
      observation:
        'Joon slides a red-cushioned stool up to a round diner table; scraping chair SFX.',
      framing_and_lens: 'Medium shot, low angle, 35mm, medium DOF.',
      camera_motion: 'Quick upward tilt tracking Joon.',
      subject_action_and_physics:
        'Brisk squash-and-stretch pull as the chrome-legged stool slides across checkered tile.',
      ai_video_prompt:
        'Low-angle 35mm 3D animation of Joon in a white shirt and maroon apron pulling a red vinyl diner stool toward a small round table; brisk upward camera tilt, warm pendant key light, stylized character motion, chair-scrape SFX.',
      negative_avoid: 'Bending stool legs, apron clipping, face drift.',
      keyframe_note: 'Character consistency reference.',
      high_risk_continuity: false,
      uncertain_flags: [],
    },
    {
      shot_number: 5,
      start_time: '00:04',
      end_time: '00:05',
      duration_s: 1.8,
      cut_type: 'Hard cut',
      observation:
        'A headphone jack plugs into a cracked smartphone screen showing 23:04, sparks briefly, and snaps cleanly in half; sharp plastic snap + electric zap SFX.',
      framing_and_lens: 'Extreme close-up macro, 85mm, razor-thin DOF.',
      camera_motion: 'Static with micro-shake on snap.',
      subject_action_and_physics:
        'Plug seats firmly, brief bright spark pops, cable/plug fractures abruptly.',
      ai_video_prompt:
        '85mm macro 3D CGI close-up of a cracked smartphone displaying 23:04 as a wired headphone jack plugs in, sparks briefly, and snaps in half; tactile glass fractures and matte plastic shaders, tight studio key light, sharp snap and fizz SFX.',
      negative_avoid: 'Uncracked screen, garbled digits, melting cable.',
      keyframe_note: 'Prop lock (cracked phone showing 23:04).',
      high_risk_continuity: false,
      uncertain_flags: [],
    },
    {
      shot_number: 6,
      start_time: '00:05',
      end_time: '00:10',
      duration_s: 4.5,
      cut_type: 'Hard cut',
      observation:
        'Alone in the damp turquoise basement locker room, Joon holds broken earphone wires and sighs: "Wish I had new ones."',
      framing_and_lens: 'Wide aisle shot, eye-level, 35mm, medium DOF.',
      camera_motion: 'Slow steady push-in toward Joon.',
      subject_action_and_physics:
        'Shoulders slump, head tilts down, frayed wire dangles loosely, brief breath exhale.',
      ai_video_prompt:
        '35mm slow push-in 3D CGI shot of Joon slumped on a wooden bench in a damp basement lined with scratched turquoise metal lockers, holding snapped headphone wires; cool green-teal fluorescent overhead key, wet tile reflections, quiet fluorescent hum and weary sigh dialogue.',
      negative_avoid: 'Bright daylight, clean dry floor, locker number drift.',
      keyframe_note: 'First-frame lock for locker room set + Joon expression.',
      high_risk_continuity: false,
      uncertain_flags: [],
      attributes: {
        scene_id: 'SC_002',
        scene_title: 'Basement Locker Discovery',
        location_type: 'Interior',
        time_of_day: 'Night (23:04)',
        scene_mood: 'Lonely weary quiet',
        evidence_classification: 'observed',
        observation_confidence: 0.97,
        subjects: [
          {
            name: 'Joon',
            screen_position: 'Center-bottom on wooden bench',
            expression: 'Slumped exhausted sigh',
            emotion: 'Defeated frustration',
            wardrobe: 'White shirt, maroon apron, taped gold glasses',
          },
        ],
        camera: {
          shot_type: 'WS',
          camera_angle: 'Eye-Level',
          focal_length_mm: 35,
          depth_of_field: 'Medium',
          movement_type: 'Slow steady dolly push-in',
        },
        lighting: {
          lighting_type: 'Industrial Overhead Fluorescent',
          key_source: 'Flickering ceiling tube lights',
          colour_temperature_k: 4800,
          contrast: 'Medium-High',
          lighting_mood: 'Damp cool teal institutional',
        },
        props: ['Snapped wired earphones', 'Turquoise metal lockers #11-#15', 'Wooden bench'],
        dialogue: [
          {
            speaker: 'Joon',
            text: 'Wish I had new ones.',
            language: 'en',
            delivery: 'Weary hushed sigh',
            emotion: 'Defeated',
            lip_sync_required: true,
          },
        ],
        ambient_sound: 'Quiet 60Hz fluorescent hum and sparse dripping pipes',
      },
    },
    {
      shot_number: 7,
      start_time: '00:10',
      end_time: '00:13',
      duration_s: 3.0,
      cut_type: 'Whip pan',
      observation:
        "Sparkling multicolored magical particles burst from locker #13's vents as Joon whips around in shock; shimmering chime + whoosh SFX.",
      framing_and_lens: 'Medium close-up, 50mm, shallow DOF.',
      camera_motion: "Rapid whip pan right onto Joon's wide-eyed reaction.",
      subject_action_and_physics:
        'Crisp geometric gold/pink/cyan sparks jet from the locker door seams; Joon recoils and blinks wide behind taped glasses.',
      ai_video_prompt:
        "50mm 3D animated medium close-up of glowing geometric sparks and light beams erupting from turquoise locker #13 slats in a dim basement, fast whip pan to Joon's startled face lit by bright cyan-magenta rim spill; crystalline chime and whoosh SFX.",
      negative_avoid:
        'Realistic smoke/fire, blurry smear during whip pan, broken glasses geometry.',
      keyframe_note: 'Magical wish VFX reference.',
      high_risk_continuity: false,
      uncertain_flags: [],
    },
    {
      shot_number: 8,
      start_time: '00:13',
      end_time: '00:15',
      duration_s: 2.0,
      cut_type: 'Match cut',
      observation:
        'Joon swings open locker #13 to find brand-new white over-ear wireless headphones glowing inside; metallic latch click + soft sparkle hum.',
      framing_and_lens:
        'Interior locker POV looking out at Joon, 35mm, foreground headphones crisp.',
      camera_motion: 'Slight slow push-in from inside the locker.',
      subject_action_and_physics:
        'Painted steel door swings outward; pristine matte-white headphones rest in soft internal glow as Joon leans in amazed.',
      ai_video_prompt:
        "35mm POV 3D CGI shot from inside turquoise locker #13 as the door swings open to reveal pristine white over-ear wireless headphones resting in warm interior glow, framing Joon's wide-eyed amazed face outside; metallic door creak and soft chime SFX.",
      negative_avoid:
        'Scuffed/dirty headphones, warped locker frame, duplicated ears.',
      keyframe_note: 'Prop lock (white over-ear headphones).',
      high_risk_continuity: false,
      uncertain_flags: [],
    },
    {
      shot_number: 9,
      start_time: '00:15',
      end_time: '00:18',
      duration_s: 3.0,
      cut_type: 'Hard cut',
      observation:
        'Joon stands up clutching the new headphones to his chest, glancing around the empty locker room in disbelief; quiet room tone.',
      framing_and_lens: 'Wide establishing shot, 35mm, deep DOF.',
      camera_motion: 'Static lock-off.',
      subject_action_and_physics:
        'Joon rises smoothly from the bench, cradles headphones against his apron, turns head left and right.',
      ai_video_prompt:
        'Static 35mm wide 3D animation of Joon standing in the empty turquoise locker room clutching white wireless headphones to his chest and looking around in stunned wonder; flickering overhead fluorescent tubes, damp tiled floor reflections, quiet ambient hum.',
      negative_avoid: 'Extra background people, changing locker layout.',
      keyframe_note: 'None.',
      high_risk_continuity: false,
      uncertain_flags: [],
    },
    {
      shot_number: 10,
      start_time: '00:18',
      end_time: '00:20',
      duration_s: 2.0,
      cut_type: 'Hard cut',
      observation:
        'Hot coffee streams from a classic green thermos into a chipped white mug inside the guard booth; pouring coffee SFX.',
      framing_and_lens: 'Table-level close-up, 50mm, shallow DOF.',
      camera_motion: 'Static.',
      subject_action_and_physics:
        'Steady dark stream fills the mug; wispy curls of warm steam rise under desk lamplight.',
      ai_video_prompt:
        '50mm close-up 3D CGI shot of hot dark coffee pouring from a classic green metal thermos into a chipped white ceramic mug on a cluttered security desk, rising translucent steam curls, warm 2700K desk lamp key light, pouring liquid SFX.',
      negative_avoid: 'Floating thermos, plastic-looking steam.',
      keyframe_note: 'None.',
      high_risk_continuity: false,
      uncertain_flags: [],
    },
    {
      shot_number: 11,
      start_time: '00:20',
      end_time: '00:22',
      duration_s: 2.0,
      cut_type: 'Hard cut',
      observation:
        'Night exterior of the brick alley showing the guard lit inside his booth window while wall HVAC units vent steam; distant city night hum.',
      framing_and_lens: 'Exterior medium-wide, eye-level, 35mm, deep DOF.',
      camera_motion: 'Static lock-off.',
      subject_action_and_physics:
        'Billowing vapor vents steadily from metal AC boxes; warm light spills from the window onto wet brick and asphalt.',
      ai_video_prompt:
        'Static 35mm night exterior 3D animation of a damp brick alleyway with steaming wall-mounted AC units and a warm glowing security booth window showing an elderly guard seated inside; cool blue night fill, wet pavement specular reflections, low HVAC drone.',
      negative_avoid: 'Daylight sky, dry flat pavement.',
      keyframe_note: 'Exterior alley/booth environment lock.',
      high_risk_continuity: false,
      uncertain_flags: [],
    },
    {
      shot_number: 12,
      start_time: '00:22',
      end_time: '00:27',
      duration_s: 5.0,
      cut_type: 'Hard cut',
      observation:
        'Joon bursts into the guard booth waving the headphones ("Someone left headphones in my locker..."); the guard sips coffee deadpan ("Nobody was here... Didn\'t see a thing").',
      framing_and_lens: 'Over-the-shoulder medium two-shot, 50mm, shallow DOF.',
      camera_motion: 'Subtle slow push-in toward the guard.',
      subject_action_and_physics:
        'Joon gestures animatedly with the white headphones; guard calmly raises mug, takes a slow sip, barely blinks.',
      ai_video_prompt:
        '50mm OTS 3D animated medium shot inside a cramped warm-lit security booth: frantic Joon holding up white headphones while an elderly East Asian guard in an olive jacket and dark cap sips coffee deadpan; subtle push-in, 2700K lamp key, crisp dialogue and mug clink SFX.',
      negative_avoid:
        'Guard overreacting, lip-sync mismatch, headphones disappearing.',
      keyframe_note: 'Character lock (Old Guard).',
      high_risk_continuity: false,
      uncertain_flags: [],
    },
    {
      shot_number: 13,
      start_time: '00:27',
      end_time: '00:30',
      duration_s: 3.0,
      cut_type: 'Hard cut',
      observation:
        'Close-up of a retro white digital desk clock reading 08:55:00 framed by faint sparkle accents; rhythmic tick/hum SFX.',
      framing_and_lens: 'Macro close-up, 85mm, shallow DOF.',
      camera_motion: 'Static.',
      subject_action_and_physics:
        'Crisp LED/LCD numerals blink steadily; stylized miniature sparkles glint along corners.',
      ai_video_prompt:
        '85mm macro 3D CGI shot of a retro off-white plastic digital desk clock reading 08:55:00 on a wooden desk under warm lamplight, subtle stylized sparkle accents pulsing near the bezel, micro-scratched plastic shader, soft electronic hum.',
      negative_avoid: 'Garbled clock digits, modern smartphone screen.',
      keyframe_note: 'Prop lock (retro desk clock — match in Shot 53).',
      high_risk_continuity: false,
      uncertain_flags: [],
    },
    {
      shot_number: 14,
      start_time: '00:30',
      end_time: '00:32',
      duration_s: 2.0,
      cut_type: 'Hard cut',
      observation:
        'The guard rises, grabs his heavy flashlight, mutters "Rounds", and ambles down the green-tiled corridor; heavy footsteps SFX.',
      framing_and_lens: 'Medium-wide corridor shot, 35mm, deep DOF.',
      camera_motion: 'Static lock-off.',
      subject_action_and_physics:
        'Slow, heavy-footed waddle away from camera past a mop bucket, flashlight beam bobbing gently across wet tile.',
      ai_video_prompt:
        'Static 35mm 3D animation of the elderly security guard carrying a glowing metal flashlight, walking slowly down a narrow damp green-tiled industrial corridor past a mop bucket; dim overhead fluorescent tubes, echoing footsteps SFX.',
      negative_avoid: 'Fast walking pace, flickering flashlight beam disappearing.',
      keyframe_note: 'Hallway environment lock.',
      high_risk_continuity: false,
      uncertain_flags: [],
    },
    {
      shot_number: 15,
      start_time: '00:32',
      end_time: '00:35',
      duration_s: 3.0,
      cut_type: 'Hard cut',
      observation:
        "Extreme close-up of Joon's eyes behind his taped glasses widening in a sudden scheming epiphany; subtle rising musical sting.",
      framing_and_lens: 'Extreme close-up, 85mm, razor-thin DOF on irises.',
      camera_motion: 'Slow dramatic push-in.',
      subject_action_and_physics:
        'Pupils dilate; overhead light glints across lenses and yellow tape edge.',
      ai_video_prompt:
        "85mm extreme close-up 3D CGI portrait of Joon's eyes widening with scheming realization behind gold-rimmed glasses repaired with yellow tape; slow push-in, crisp specular eye highlights, moody teal side-fill, rising suspense string sting.",
      negative_avoid: 'Cross-eyed gaze, missing yellow tape.',
      keyframe_note: 'Joon close-up face lock.',
      high_risk_continuity: false,
      uncertain_flags: [],
    },
    {
      shot_number: 16,
      start_time: '00:35',
      end_time: '00:40',
      duration_s: 5.0,
      cut_type: 'Hard cut',
      observation:
        'Joon sprints back down the cramped storage hallway past crates and rice sacks into the locker room; rapid splashing footsteps + upbeat percussion cue.',
      framing_and_lens:
        'Dynamic tracking medium-wide, 28mm, subtle directional motion blur.',
      camera_motion: 'Fast forward tracking dolly ahead of Joon.',
      subject_action_and_physics:
        'Full-tilt cartoon sprint, arms pumping while clutching headphones, tiny water splashes kicking off damp floor tiles.',
      ai_video_prompt:
        '28mm fast tracking 3D animation following Joon sprinting full-speed down a gritty green-tiled storage hallway past stacked crates and rice sacks, splashing through shallow floor puddles; directional motion blur, overhead fluorescent strobing, energetic snare percussion and rapid footsteps.',
      negative_avoid: 'Slow jog, floating feet, melting background crates.',
      keyframe_note: 'None.',
      high_risk_continuity: false,
      uncertain_flags: [],
    },
    {
      shot_number: 17,
      start_time: '00:40',
      end_time: '00:42',
      duration_s: 2.0,
      cut_type: 'Hard cut',
      observation:
        'Joon squares up before the turquoise lockers, clears his throat, and leans in intently to test a wish; throat-clear SFX.',
      framing_and_lens: 'Medium side profile, 50mm, shallow DOF.',
      camera_motion: 'Static.',
      subject_action_and_physics:
        'Shoulders square, chest inhales, brow knits with focused determination.',
      ai_video_prompt:
        'Static 50mm profile 3D CGI medium shot of Joon standing squarely before turquoise locker #13 in the dim locker room, clearing his throat with focused intent; cool fluorescent top-key, matte painted-steel texture, quiet room tone.',
      negative_avoid: 'Grinning prematurely, background geometry shift.',
      keyframe_note: 'None.',
      high_risk_continuity: false,
      uncertain_flags: [],
    },
    {
      shot_number: 18,
      start_time: '00:42',
      end_time: '00:45',
      duration_s: 3.0,
      cut_type: 'Hard cut',
      observation:
        'Joon whispers "I want a... burger", triggering a blinding white-and-pink flash through locker #25\'s slats; sharp magical pop + chime SFX.',
      framing_and_lens: 'Close-up profile, 50mm, shallow DOF.',
      camera_motion: 'Fast snap-zoom toward the locker door on light burst.',
      subject_action_and_physics:
        'Lips articulate quietly; explosive volumetric rays shoot through metal louvers, illuminating dust motes.',
      ai_video_prompt:
        "50mm close-up 3D animation of Joon whispering toward locker #25, followed by a sudden blinding white-and-pink light burst shooting through the locker's metal slats with a fast snap-zoom; volumetric light rays, dramatic contrast, magical chime boom SFX.",
      negative_avoid: 'Muted glow, wrong locker color.',
      keyframe_note: 'Wish activation lighting cue.',
      high_risk_continuity: false,
      uncertain_flags: [],
    },
    {
      shot_number: 19,
      start_time: '00:45',
      end_time: '00:48',
      duration_s: 3.0,
      cut_type: 'Match cut',
      observation:
        'Locker #25 swings open to reveal a steaming gourmet cheeseburger wrapped in brown paper; Joon grins in awe.',
      framing_and_lens: 'Interior locker POV, 35mm, sharp foreground burger.',
      camera_motion: 'Static.',
      subject_action_and_physics:
        "Glossy melted cheddar, crisp lettuce, and toasted sesame bun emit gentle curls of steam while Joon's eyes light up.",
      ai_video_prompt:
        "35mm POV 3D CGI shot from inside turquoise locker #25 revealing a steaming gourmet cheeseburger on kraft paper, framing Joon's delighted wide-eyed grin outside; warm internal golden rim light, curling steam particles, gentle sizzle and sparkle SFX.",
      negative_avoid: 'Flat untextured food, static frozen steam.',
      keyframe_note: 'Prop lock (gourmet cheeseburger).',
      high_risk_continuity: false,
      uncertain_flags: [],
    },
    {
      shot_number: 20,
      start_time: '00:48',
      end_time: '00:54',
      duration_s: 6.0,
      cut_type: 'Hard cut',
      observation:
        'Joon sits on the bench furiously devouring the burger with stuffed cheeks, then boldly declares "I want a limousine"; comedic chewing SFX.',
      framing_and_lens: 'Wide locker room shot, 35mm, medium DOF.',
      camera_motion: 'Static wide.',
      subject_action_and_physics:
        'Exaggerated squash-and-stretch chewing, crumbs and sauce smears on cheeks, enthusiastic arm gesture on dialogue.',
      ai_video_prompt:
        'Static 35mm wide 3D animation of Joon sitting on the wooden locker room bench gobbling a large cheeseburger with puffed cheeks and sauce smudges before grinning ambitiously; fluorescent top-key, expressive comedic timing, crunching and dialogue audio.',
      negative_avoid: 'Clean spotless face, stiff jaw rig.',
      keyframe_note: 'None.',
      high_risk_continuity: false,
      uncertain_flags: [],
    },
    {
      shot_number: 21,
      start_time: '00:54',
      end_time: '00:59',
      duration_s: 5.0,
      cut_type: 'Hard cut',
      observation:
        "Wishing for a limousine only yields another burger; disappointed, Joon pulls out a yellow tape measure to check the locker's narrow width (~2 ft); tape-measure zip SFX.",
      framing_and_lens: 'Medium shot, 35mm, medium DOF.',
      camera_motion: 'Static.',
      subject_action_and_physics:
        'Locker door cracks open revealing a second burger; Joon extends a metal-tipped yellow tape measure across the turquoise frame with furrowed brow.',
      ai_video_prompt:
        'Static 35mm 3D CGI medium shot of Joon looking disappointed as he stretches a yellow tape measure across the ~2-foot doorway of turquoise locker #25 while another burger sits inside; cool basement fluorescent lighting, metallic tape-reel zip SFX.',
      negative_avoid: 'Limousine appearing inside, warped tape ruler markings.',
      keyframe_note: 'None.',
      high_risk_continuity: false,
      uncertain_flags: [],
    },
    {
      shot_number: 22,
      start_time: '00:59',
      end_time: '01:06',
      duration_s: 7.0,
      cut_type: 'Hard cut',
      observation:
        'Joon strolls down the locker aisle munching ("Guess it only gives what fits..."), cutting to a dusk alley where a paper airplane drifts past steaming HVAC units; gentle wind + distant traffic.',
      framing_and_lens:
        '35mm medium tracking shot cutting to 35mm exterior wide.',
      camera_motion: 'Smooth backward dolly following Joon; static exterior cut.',
      subject_action_and_physics:
        'Relaxed walk-and-chew; exterior paper plane glides lazily through rising AC steam at twilight.',
      ai_video_prompt:
        '35mm 3D animation tracking Joon strolling down the turquoise locker aisle eating a burger, hard-cutting to a dusk exterior brick alley where a white paper airplane glides smoothly past steaming HVAC vents; warm twilight-to-blue gradient, soft ambient breeze.',
      negative_avoid: 'Bright noon sky, jittery paper airplane path.',
      keyframe_note: 'Exterior dusk alley transition reference.',
      high_risk_continuity: false,
      uncertain_flags: [],
    },
    {
      shot_number: 23,
      start_time: '01:06',
      end_time: '01:10',
      duration_s: 4.0,
      cut_type: 'Hard cut',
      observation:
        'Wearing a grey zip hoodie on a crowded night city bus, Joon nods happily to music through his white headphones with a glowing orange audio-wave halo; upbeat lo-fi groove + bus engine rumble.',
      framing_and_lens:
        'Medium close-up inside bus, 50mm, shallow DOF blurring seated passengers.',
      camera_motion: 'Gentle handheld bus-suspension sway.',
      subject_action_and_physics:
        'Rhythmic head bob, relaxed eyes closed; stylized glowing orange waveform pulses around the right earcup.',
      ai_video_prompt:
        '50mm 3D animated medium close-up of Joon in a grey zip hoodie riding a crowded night bus, wearing white wireless headphones and smiling as a stylized glowing orange soundwave pulses near his ear; warm tungsten interior bus lights, street bokeh outside windows, subtle bus sway.',
      negative_avoid: 'Empty bus, missing grey hoodie, warped background faces.',
      keyframe_note: 'Wardrobe change lock (grey zip hoodie).',
      high_risk_continuity: false,
      uncertain_flags: [],
    },
    {
      shot_number: 24,
      start_time: '01:10',
      end_time: '01:15',
      duration_s: 5.0,
      cut_type: 'Hard cut',
      observation:
        "Suddenly the headphones spark orange and disintegrate into ash/particles on Joon's head; he panics and checks his cracked phone reading 08:04; crackling fizz + gasping SFX.",
      framing_and_lens: 'Close-up portrait, 50mm, shallow DOF.',
      camera_motion: 'Sharp handheld reaction jolt.',
      subject_action_and_physics:
        'White headphone plastic cracks into glowing orange embers and blows away in milliseconds; Joon clutches his bare ears and whips out his phone (08:04).',
      ai_video_prompt:
        "50mm close-up 3D CGI shot of white wireless headphones on Joon's head abruptly sparking orange and disintegrating into glowing ash particles mid-ride on a night bus, Joon grabbing his head in panic and checking his cracked phone displaying 08:04; crisp ember VFX, crackling fizz SFX.",
      negative_avoid: 'Headphones remaining intact, illegible phone time.',
      keyframe_note: 'Dissolve VFX baseline lock.',
      high_risk_continuity: true,
      uncertain_flags: [],
    },
    {
      shot_number: 25,
      start_time: '01:15',
      end_time: '01:25',
      duration_s: 10.0,
      cut_type: 'Hard cut',
      observation:
        'Panicking on the bus, Joon clutches his hair, then doubles over from sudden starvation as a glowing neon burger-in-stomach graphic pulses over his torso; loud stomach growl SFX.',
      framing_and_lens: 'Medium shot inside bus, 35mm, medium DOF.',
      camera_motion: 'Handheld bounce matching bus motion.',
      subject_action_and_physics:
        'Joon thrashes in his seat, hugs his midsection tightly, while a stylized X-ray neon burger icon blinks out over his hoodie.',
      ai_video_prompt:
        '35mm 3D animation of Joon writhing in panic on a crowded bus, clutching his stomach in sudden hunger as a glowing neon cheeseburger icon flashes and vanishes over his torso; warm interior bus lighting, exaggerated comedic acting, loud stomach-growl SFX.',
      negative_avoid: 'Calm posture, cluttered unreadable graphic overlay.',
      keyframe_note: 'Stylized HUD/VFX reference.',
      high_risk_continuity: false,
      uncertain_flags: [],
    },
    {
      shot_number: 26,
      start_time: '01:25',
      end_time: '01:32',
      duration_s: 7.0,
      cut_type: 'Hard cut',
      observation:
        'Joon dashes into a pastel burger shop where a friendly female cashier hands him a real burger ("There you go"); he devours it at a pink booth while blushing and staring at her; warm diner ambience.',
      framing_and_lens: 'Medium shot (counter then table), 35mm, warm soft fill.',
      camera_motion: 'Static lock-off.',
      subject_action_and_physics:
        'Quick burger handoff; Joon chomps enthusiastically while leaning on one elbow, cheeks flushed pink, gazing dreamily toward the counter.',
      ai_video_prompt:
        '35mm 3D CGI medium shot inside a pastel pink-and-amber burger diner: a cute smiling female cashier hands Joon a fresh burger, cutting to Joon seated at a pink table eating eagerly while blushing and gazing lovingly at her; soft warm overhead lights, gentle romantic guitar chord.',
      negative_avoid: 'Hostile cashier, mismatched diner palette.',
      keyframe_note: 'Character lock (Cashier girl).',
      high_risk_continuity: false,
      uncertain_flags: [],
    },
    {
      shot_number: 27,
      start_time: '01:32',
      end_time: '01:40',
      duration_s: 8.0,
      cut_type: 'Dissolve',
      observation:
        'Motion-graphic clock sweeps from 23:04 to 08:04 with a "9 hours" badge over a dense urban apartment canyon shifting from stormy night to bright dawn; ticking speed-up + sunrise swell.',
      framing_and_lens: 'Wide architectural canyon shot, 24mm, deep DOF.',
      camera_motion: 'Smooth slow vertical crane upward between colorful apartment towers.',
      subject_action_and_physics:
        'Storm clouds split and clear into golden dawn light; bold clean UI numerals animate cleanly over the center frame.',
      ai_video_prompt:
        '24mm slow vertical crane 3D animated time-lapse rising through a dense, colorful urban apartment canyon as dark storm clouds part into golden dawn sunlight, overlaid with crisp animated clock text transitioning 23:04 to 08:04 ("9 hours"); crisp building detail, accelerated clock-tick SFX.',
      negative_avoid: 'Photorealistic live footage, garbled typography.',
      keyframe_note: 'Cityscape environment lock.',
      high_risk_continuity: false,
      uncertain_flags: [],
    },
    {
      shot_number: 28,
      start_time: '01:40',
      end_time: '01:46',
      duration_s: 6.0,
      cut_type: 'Hard cut',
      observation:
        'Back in the locker room, Joon whispers "I want $50,000. Small bills", pops locker #13 open to tightly packed cash stacks, and grins slyly while stuffing a black duffel bag; paper-rustle + sneaky jazz bassline.',
      framing_and_lens:
        'Over-the-shoulder medium looking into locker, 35mm, medium DOF.',
      camera_motion: 'Static lock-off.',
      subject_action_and_physics:
        'Brief magic spark; neat banded stacks of bills tumble smoothly into an unzipped black canvas duffel as Joon flashes a greedy smirk.',
      ai_video_prompt:
        '35mm OTS 3D CGI shot of Joon opening turquoise locker #13 packed solid with banded stacks of US dollar bills, grinning slyly as he sweeps cash into a black duffel bag; warm interior locker glow against teal shadows, crisp bill-rustle SFX and heist jazz bass.',
      negative_avoid: 'Loose floating bills, unreadable currency blobs.',
      keyframe_note: 'Prop lock (black duffel + banded cash).',
      high_risk_continuity: false,
      uncertain_flags: [],
    },
    {
      shot_number: 29,
      start_time: '01:46',
      end_time: '01:52',
      duration_s: 6.0,
      cut_type: 'Hard cut',
      observation:
        'Inside a gleaming luxury dealership, Joon hands the cash duffel to a slick salesman in a silver suit who laughs maniacally beside a sports car; booming laughter + cash rustle.',
      framing_and_lens: 'Wide showroom shot, 35mm, glossy floor reflections.',
      camera_motion: 'Static wide.',
      subject_action_and_physics:
        'Salesman hoists overflowing cash bags, head thrown back in exaggerated toothy laughter under bright overhead showroom spotlights.',
      ai_video_prompt:
        '35mm wide 3D animated shot of a gleaming luxury auto showroom where a slick salesman in a metallic silver suit laughs maniacally while cradling a duffel overflowing with cash beside a red sports car; high-key white studio spotlights, mirror-polished floor reflections.',
      negative_avoid: 'Dim gritty lighting, stiff facial rig.',
      keyframe_note: 'Character lock (Car Dealer).',
      high_risk_continuity: false,
      uncertain_flags: [],
    },
    {
      shot_number: 30,
      start_time: '01:52',
      end_time: '01:57',
      duration_s: 5.0,
      cut_type: 'Hard cut',
      observation:
        'Joon revs a sleek crimson sports car on the turntable and blasts straight out through the showroom glass doors while the dealer waves wildly; roaring engine + screeching tires.',
      framing_and_lens: 'Low-angle action tracking shot, 28mm, dynamic motion blur.',
      camera_motion: "Fast low-slung dolly tracking the car's acceleration.",
      subject_action_and_physics:
        'Rear tires spin up dense stylized white smoke on the rotating platform; car lunges forward with suspension squat and rockets through the entrance.',
      ai_video_prompt:
        'Low-angle 28mm fast tracking 3D animation of Joon grinning inside a glossy crimson sports car doing a smoky burnout on a showroom turntable and accelerating rapidly out the doors while the silver-suited dealer waves frantically; bright showroom glare, engine roar and tire screech SFX.',
      negative_avoid: 'Warped wheels, sluggish vehicle speed.',
      keyframe_note: 'Prop lock (crimson sports car).',
      high_risk_continuity: false,
      uncertain_flags: [],
    },
    {
      shot_number: 31,
      start_time: '01:57',
      end_time: '02:05',
      duration_s: 8.0,
      cut_type: 'Hard cut',
      observation:
        'After tearing through narrow city alleys [UNCERTAIN micro-cut count], Joon checks himself in a locker mirror just as his 9-hour timer hits zero and his luxury suit and watch dissolve into golden sparks, leaving his undershirt; sparkle fizz + shocked gasp.',
      framing_and_lens: 'Medium mirror-reflection shot, 50mm, shallow DOF.',
      camera_motion: 'Static mirror framing.',
      subject_action_and_physics:
        'Joon touches his temple in shock as tailored cloth and wristwatch turn into swirling gold dust, exposing his plain white undershirt.',
      ai_video_prompt:
        '50mm 3D CGI mirror-reflection shot in the dim locker room of Joon gasping in horror as his tailored suit and gold wristwatch dissolve into swirling golden sparkles, leaving him in a plain undershirt; cool fluorescent overhead key, crisp gold-particle glow, sizzling dissolve SFX.',
      negative_avoid:
        'Mismatched mirror reflection vs. foreground body, suit remaining intact.',
      keyframe_note: 'Mirror reflection & dissolve VFX lock.',
      high_risk_continuity: false,
      uncertain_flags: ['Fast city alley driving micro-cut count'],
    },
    {
      shot_number: 32,
      start_time: '02:05',
      end_time: '02:15',
      duration_s: 10.0,
      cut_type: 'Hard cut',
      observation:
        'Wishing for romance, Joon opens locker #13 to a fierce goth girl in a green leather jacket; he leans in to flirt and gets instantly slapped across the face; sharp slap crack SFX.',
      framing_and_lens: 'Medium aisle two-shot, 35mm, medium DOF.',
      camera_motion: 'Static lock-off.',
      subject_action_and_physics:
        "Goth girl steps out with crossed arms and cold glare; Joon puckers/leans forward; snappy wind-up slap whips Joon's head sideways, leaving a bright red cheek print.",
      ai_video_prompt:
        "Static 35mm 3D animation in the turquoise locker room: a fierce black-haired goth girl in a dark green leather jacket steps out of locker #13, glares coldly, and delivers a snappy slap across nerdy Joon's face as he leans in; punchy cartoon timing, loud slap SFX.",
      negative_avoid: 'Slow sluggish slap, smiling goth girl.',
      keyframe_note: 'Character lock (Goth girl).',
      high_risk_continuity: false,
      uncertain_flags: [],
    },
    {
      shot_number: 33,
      start_time: '02:15',
      end_time: '02:27',
      duration_s: 12.0,
      cut_type: 'Hard cut',
      observation:
        'Adjusting his wording, Joon wishes for "a girl who loves me"; a sweet curly-haired brunette in a pink sweater steps from locker #13 and gazes lovingly at him amid soft pink sparkles; warm romantic chime swell.',
      framing_and_lens: 'Medium close-up two-shot, 50mm, shallow DOF with warm bokeh.',
      camera_motion: 'Slow tender push-in on the couple.',
      subject_action_and_physics:
        'Girl emerges softly, curls bouncing lightly, reaches toward Joon with warm eyes; delicate pink floating motes drift between them.',
      ai_video_prompt:
        '50mm slow push-in 3D CGI medium close-up of a sweet brunette woman with curly hair in a soft knit pink sweater stepping out of turquoise locker #13 and sharing tender eye contact with Joon amid drifting pink light sparkles; warm rose rim lighting, gentle romantic harp/strings.',
      negative_avoid: 'Harsh cold lighting, aggressive expression.',
      keyframe_note: 'Character lock (Sweet girl in pink sweater).',
      high_risk_continuity: false,
      uncertain_flags: [],
    },
    {
      shot_number: 34,
      start_time: '02:27',
      end_time: '02:40',
      duration_s: 13.0,
      cut_type: 'Hard cut',
      observation:
        'Joon and the sweet girl share quiet moments by a rainy apartment window and sleep hand-in-hand until faint sparkles fade from her fingers—prompting Joon\'s bittersweet realization: "I should date a real girl." Soft piano melody + rain patter.',
      framing_and_lens:
        'Wide window framing cutting to close-up on linked hands, 35mm to 50mm.',
      camera_motion: 'Static contemplative framing.',
      subject_action_and_physics:
        "Rain streaks softly down windowpane; intertwined fingers rest on sheets as translucent golden motes drift off her hand, dimming her warmth; Joon's expression turns wistful.",
      ai_video_prompt:
        '35mm-to-50mm 3D animated emotional sequence of Joon and his curly-haired girlfriend in a pink sweater sitting beside a rain-streaked night apartment window, cutting to a close-up of their intertwined hands as faint golden particles drift away from her skin; cozy 2700K interior lamp vs. cool blue rainlight, soft solo piano.',
      negative_avoid: 'Slapstick exaggeration, bright neon glare.',
      keyframe_note: 'Split into 2 clips (window wide + hands close-up) with matching lighting.',
      high_risk_continuity: false,
      uncertain_flags: [],
    },
    {
      shot_number: 35,
      start_time: '02:40',
      end_time: '02:52',
      duration_s: 12.0,
      cut_type: 'Hard cut',
      observation:
        'After eyeing a white tuxedo in a tailor\'s window, Joon wishes one from his locker, puts it on, and practices a "You talkin\' to me?" tough-guy pose in the mirror before cracking up; playful brass riff.',
      framing_and_lens: 'Medium mirror-reflection shot, 50mm, medium DOF.',
      camera_motion: 'Static mirror framing.',
      subject_action_and_physics:
        'Crisp white jacket lapels and bow tie shift as Joon squints, points finger-guns at his reflection, then breaks into a goofy laugh.',
      ai_video_prompt:
        'Static 50mm 3D CGI mirror shot in the locker room of Joon dressed in a sharp tailored white tuxedo and bow tie doing a comedic tough-guy finger-point pose at his reflection before laughing; cool overhead fluorescent key, crisp satin lapel highlights.',
      negative_avoid: 'Rumpled grey suit, mirror-hand mismatch.',
      keyframe_note: 'Wardrobe lock (white tuxedo).',
      high_risk_continuity: false,
      uncertain_flags: [],
    },
    {
      shot_number: 36,
      start_time: '02:52',
      end_time: '03:08',
      duration_s: 16.0,
      cut_type: 'Hard cut',
      observation:
        "At an upscale candlelit dinner with his date, Joon's 9-hour timer expires mid-meal—his white tuxedo erupts in sparks and vanishes into a tank top and boxers; gasping diners + comedic record-scratch sting.",
      framing_and_lens:
        'Medium dining-table two-shot, 50mm, warm candlelit shallow DOF.',
      camera_motion: 'Subtle push-in on table, holding steady on reveal.',
      subject_action_and_physics:
        "Warm candlelight flickers on glassware; sudden golden-orange sparkle wave strips the white tuxedo off Joon's mesh cleanly into white tank top and patterned boxers; Joon frantically shields himself with a napkin as his date gasps.",
      ai_video_prompt:
        '50mm 3D animated medium shot inside a dimly lit upscale candlelit restaurant: Joon in a white tuxedo sits across from his date when glowing golden sparks suddenly strip his tuxedo away, leaving him in a tank top and boxers clutching a napkin in horror; warm flickering 2400K candlelight, shocked gasps.',
      negative_avoid: 'Cloth tearing/clipping glitch, indifferent background patrons.',
      keyframe_note:
        'High-risk VFX shot — anchor first frame (tuxedo) and end frame (tank top/boxers).',
      high_risk_continuity: true,
      uncertain_flags: [],
    },
    {
      shot_number: 37,
      start_time: '03:08',
      end_time: '03:20',
      duration_s: 12.0,
      cut_type: 'Hard cut',
      observation:
        'Mortified, Joon sprints down a rain-slicked neon city street in his underwear while bystanders laugh and snap flash photos on phones; camera shutter bursts + frantic sprint music.',
      framing_and_lens: 'Wide street-level lateral tracking shot, 35mm, motion blur.',
      camera_motion: 'Fast lateral tracking dolly keeping pace with Joon.',
      subject_action_and_physics:
        'Arms flailing, boxers fluttering as Joon bolts past crowds; bright white smartphone flash bursts pop across wet pavement reflections.',
      ai_video_prompt:
        '35mm fast lateral tracking 3D animation of Joon sprinting frantically down a wet neon-lit city street at night wearing only a white tank top and boxers while pedestrians point and fire smartphone camera flashes; vivid magenta-cyan neon reflections, shutter-click bursts and upbeat chase drums.',
      negative_avoid: 'Empty sidewalk, daytime lighting, extra limbs while running.',
      keyframe_note: 'None.',
      high_risk_continuity: false,
      uncertain_flags: [],
    },
    {
      shot_number: 38,
      start_time: '03:20',
      end_time: '03:38',
      duration_s: 18.0,
      cut_type: 'Hard cut',
      observation:
        'Back at the pastel burger counter, Joon drops generous cash into the tip jar, then freezes mid-bite seeing a TV news broadcast of the slick car dealer led away in handcuffs; muted TV anchor voice + comedic gulp.',
      framing_and_lens: 'Medium counter shot with overhead TV inset, 35mm, warm diner fill.',
      camera_motion: 'Static counter framing (cut-in to TV screen).',
      subject_action_and_physics:
        'Bills drop into clear plastic "TIPS" jar; on the wall screen, the silver-suited dealer grimaces in handcuffs; Joon\'s cheeks freeze full of burger with guilty wide eyes.',
      ai_video_prompt:
        'Static 35mm 3D CGI medium shot at the pastel burger counter: Joon stuffs cash into a glass "TIPS" jar, then freezes mid-bite with guilty wide eyes looking up at a mounted TV news broadcast showing the silver-suited car dealer arrested in handcuffs; warm diner lighting, news chime SFX.',
      negative_avoid: 'Garbled "TIPS" label, calm unaware expression.',
      keyframe_note: 'News broadcast TV inset reference.',
      high_risk_continuity: false,
      uncertain_flags: [],
    },
    {
      shot_number: 39,
      start_time: '03:38',
      end_time: '03:56',
      duration_s: 18.0,
      cut_type: 'Hard cut',
      observation:
        'Sitting cross-legged on the floor of his sparse blue-lit apartment watching a cartoon ninja multiply into clones on TV, Joon gets a lightbulb epiphany ("I want a second me!") and leaps up; cartoon whoosh + bright chime sting.',
      framing_and_lens: 'Low-angle wide room shot, 35mm, cool TV screen glow.',
      camera_motion: 'Static wide.',
      subject_action_and_physics:
        "Animated 2D ninja splits into multiple silhouettes on screen; Joon's eyes snap wide with realization and he springs vertically off the bare floor.",
      ai_video_prompt:
        'Low-angle 35mm wide 3D animation of Joon sitting cross-legged on the bare floor of a sparse dim apartment bathed in cool blue TV glow showing cartoon ninjas splitting into clones, suddenly leaping upward in a lightbulb eureka moment; moody moonlight rim, cheerful chime sting.',
      negative_avoid: 'Cluttered luxury furniture, dull unreactive expression.',
      keyframe_note: 'Apartment environment lock.',
      high_risk_continuity: false,
      uncertain_flags: [],
    },
    {
      shot_number: 40,
      start_time: '03:56',
      end_time: '04:11',
      duration_s: 15.0,
      cut_type: 'Hard cut',
      observation:
        'In the locker room, a shimmering pink laser-grid effect spawns a duplicate Joon wearing a mustard/gold tracksuit; original Joon and clone high-five and inspect each other as the clone checks his wrist timer; sci-fi synth hum + slap high-five.',
      framing_and_lens: 'Medium aisle two-shot, 35mm, medium DOF.',
      camera_motion: 'Static lock-off.',
      subject_action_and_physics:
        'Vertical pink scanline light sweeps down the open locker door materializing Gold-Tracksuit Joon; identical faces mirror amazed expressions before clapping hands together.',
      ai_video_prompt:
        'Static 35mm 3D CGI medium shot in the turquoise locker room: a glowing pink laser-grid scan materializes an identical clone of Joon wearing a mustard-gold tracksuit beside the original apron-clad Joon; both inspect each other and high-five under cool basement fluorescents and pink VFX rim spill.',
      negative_avoid:
        'Identical outfits on both Joons, fused hands during high-five, asymmetric faces.',
      keyframe_note: 'Dual-character & gold tracksuit lock.',
      high_risk_continuity: false,
      uncertain_flags: [],
    },
    {
      shot_number: 41,
      start_time: '04:11',
      end_time: '04:19',
      duration_s: 8.0,
      cut_type: 'Hard cut',
      observation:
        'As the 9-hour 3-2-1 countdown expires, the gold-tracksuit clone begs "Please don\'t go!" while holding earned cash, then dissolves into shimmering golden dust right in front of Joon; poignant swell + sparkling dissolve SFX.',
      framing_and_lens: 'Close-up emotional shot, 50mm, shallow DOF.',
      camera_motion: 'Static close-up.',
      subject_action_and_physics:
        'Clone trembles, thrusts cash stacks forward, and breaks apart head-to-toe into dense drifting gold embers leaving the physical cash behind.',
      ai_video_prompt:
        "50mm close-up 3D animated emotional shot of Joon's clone in a gold tracksuit pleading tearfully while holding real bills, then disintegrating smoothly into glittering golden dust particles in the dim locker room; dramatic warm-gold particle illumination, tender string swell and crackling fade SFX.",
      negative_avoid: 'Cash dissolving along with clone, emotionless face.',
      keyframe_note: 'Clone dissolve VFX lock.',
      high_risk_continuity: false,
      uncertain_flags: [],
    },
    {
      shot_number: 42,
      start_time: '04:19',
      end_time: '04:33',
      duration_s: 14.0,
      cut_type: 'Hard cut',
      observation:
        'Realizing "Double shift!", Joon strikes a martial-arts pose and unleashes an army of clones tumbling out of the locker to work dishwashing, car-washing, cooking, and courier gigs simultaneously; frantic heist-jazz drum solo.',
      framing_and_lens:
        'Wide locker spill cutting into dynamic multi-panel split-screen grid, 35mm.',
      camera_motion: 'Brisk cross-cuts and snappy whip transitions between job panels.',
      subject_action_and_physics:
        'Dozens of Joons tumble in a slapstick heap from locker #13, bounce up, and sprint into synchronized labor beats (scrubbing sudsy cars, racing delivery scooters, washing stacks of dishes).',
      ai_video_prompt:
        'Dynamic 35mm 3D animated montage: a pile of identical Joon clones bursts from turquoise locker #13 and splits into a crisp multi-panel screen showing clones simultaneously washing soapy cars, delivering boxes, flipping burgers, and scrubbing dishes; vibrant varied workplace lighting, fast-paced heist jazz percussion.',
      negative_avoid:
        'Only one clone visible, misaligned split-screen borders, mangled hands.',
      keyframe_note:
        'Generate individual 3–4s job panels separately and composite split-screen in edit.',
      high_risk_continuity: true,
      uncertain_flags: [],
    },
    {
      shot_number: 43,
      start_time: '04:33',
      end_time: '04:45',
      duration_s: 12.0,
      cut_type: 'Hard cut',
      observation:
        'The clone workforce pools towering stacks of earned real cash outside the alley in a celebratory spark, and Joon hauls massive bundles triumphantly down the basement corridor; triumphant brass fanfare.',
      framing_and_lens:
        'Medium exterior alley cutting to medium hallway tracking shot, 35mm.',
      camera_motion:
        'Static alley beat, then smooth backward dolly leading Joon down the corridor.',
      subject_action_and_physics:
        'Clones slap high-fives over piled greenbacks; Joon strides proudly down the turquoise locker aisle balancing towering banded cash bricks.',
      ai_video_prompt:
        '35mm 3D CGI medium shot of Joon clones pooling stacks of cash in a night brick alley, cutting to a proud Joon striding down the green-tiled basement hallway carrying towering stacks of banded dollar bills toward locker #13; warm celebratory key spill, upbeat brass fanfare.',
      negative_avoid: 'Empty hands, disappearing cash bundles.',
      keyframe_note: 'None.',
      high_risk_continuity: false,
      uncertain_flags: [],
    },
    {
      shot_number: 44,
      start_time: '04:45',
      end_time: '04:52',
      duration_s: 7.0,
      cut_type: 'Hard cut',
      observation:
        'A sleek red vintage sports car screeches into the now-snowy brick alley at night; Joon and his wealthy clone step out in designer black puffer jackets as the old guard nods ("Good job"); snow crunch + engine idle.',
      framing_and_lens:
        'Wide exterior alley establishing shot, 35mm, gentle falling snow depth.',
      camera_motion: 'Static wide tracking the car gliding to a stop.',
      subject_action_and_physics:
        'Snowflakes drift through warm headlights and booth glow; car brakes cleanly on slushy asphalt; both Joons step out simultaneously with swagger, glossy black puffers catching night rim light.',
      ai_video_prompt:
        '35mm wide night exterior 3D animation of a glossy red vintage sports car braking smoothly in a snow-covered brick alley, two identical Joons stepping out confidently in black designer puffer jackets while the elderly guard watches from his warm-lit booth; falling snow particles, crisp winter breath, soft tire-on-snow crunch.',
      negative_avoid: 'Summer/dry streets, missing winter snow, single Joon exiting.',
      keyframe_note: 'Wardrobe lock (black puffer jackets) + winter alley lock.',
      high_risk_continuity: false,
      uncertain_flags: [],
    },
    {
      shot_number: 45,
      start_time: '04:52',
      end_time: '05:01',
      duration_s: 9.0,
      cut_type: 'Hard cut',
      observation:
        'Brief flash of fireworks over the Eiffel Tower [UNCERTAIN exact transition length] cuts to Joon partying wildly with champagne and glamorous guests on a pink leather sofa inside a purple neon VIP lounge—until armed SWAT officers breach the door; club bass drop + door-ram smash.',
      framing_and_lens: 'Wide luxury lounge shot, 35mm, vivid purple-magenta neon key.',
      camera_motion: 'Slow smooth orbit around the plush pink sofa, snapping still on breach.',
      subject_action_and_physics:
        'Champagne flutes clink with fizzy splashes; heavy double doors fly open inward as dark-armored SWAT silhouettes storm in with blinding tactical flashlights.',
      ai_video_prompt:
        '35mm slow-orbit 3D CGI wide shot inside a vibrant purple neon VIP lounge: wealthy Joon laughing and clinking champagne flutes with glamorous guests on a plush pink leather sofa before armed SWAT officers smash through the entrance with bright tactical flashlights; high-contrast neon club lighting, booming bass cut by heavy door breach SFX.',
      negative_avoid: 'Calm static room, warped SWAT armor/weapons.',
      keyframe_note: 'VIP lounge environment lock.',
      high_risk_continuity: false,
      uncertain_flags: ['Exact Eiffel Tower fireworks flash duration'],
    },
    {
      shot_number: 46,
      start_time: '05:01',
      end_time: '05:08',
      duration_s: 7.0,
      cut_type: 'Hard cut',
      observation:
        'Armed SWAT officers sweep the VIP room with flashlights while Joon freezes in sheer terror staring at his glowing phone screen; blaring sirens + shouting orders.',
      framing_and_lens:
        'Tight close-up, 50mm, shallow DOF with tactical beams slicing background haze.',
      camera_motion: "Frantic handheld push-in toward Joon's panicked face.",
      subject_action_and_physics:
        "Sweeping white flashlight flares wash over Joon's glasses; beads of sweat glisten on his brow as his eyes dart frantically across his phone.",
      ai_video_prompt:
        '50mm frantic handheld push-in 3D close-up of terrified Joon staring at his glowing smartphone screen in a dark purple club as armed SWAT officers raid behind him with sweeping bright tactical flashlights; sweat sheen on skin, dramatic cyan-magenta rim light, blaring sirens and chaotic shouting.',
      negative_avoid: 'Relaxed expression, missing glasses.',
      keyframe_note: 'None.',
      high_risk_continuity: false,
      uncertain_flags: [],
    },
    {
      shot_number: 47,
      start_time: '05:08',
      end_time: '05:18',
      duration_s: 10.0,
      cut_type: 'Hard cut',
      observation:
        'Joon screams into his phone ("Go to the locker. Say, \'I want Joon. The real one.\'") intercut with his black-puffer/tuxedo clone outside the snowy brick alley door receiving the urgent call; harsh phone audio + howling winter wind.',
      framing_and_lens: 'Close-up to medium shot, 50mm, shallow DOF.',
      camera_motion: 'Static tight framing on both callers.',
      subject_action_and_physics:
        'Urgent jaw articulation and white breath puffs in the freezing snowy alley; phone held tight against ear.',
      ai_video_prompt:
        '50mm 3D animated intercut close-up of Joon yelling urgently into his smartphone during the neon club raid, hard-cutting to his clone in a black puffer jacket standing outside the snowy brick alleyway door listening intently on his phone; cold blue night alley lighting with falling snow, frantic dialogue audio.',
      negative_avoid: 'Floating phone prop, mismatched winter wardrobe.',
      keyframe_note: 'Phone call continuity pair.',
      high_risk_continuity: false,
      uncertain_flags: [],
    },
    {
      shot_number: 48,
      start_time: '05:18',
      end_time: '05:27',
      duration_s: 9.0,
      cut_type: 'Hard cut',
      observation:
        'Inside the locker room, the clone kicks open locker #13 and yells the wish right as SWAT tackles the club Joon; real Joon bursts out of locker #13, kicking the clone onto the bench—both laugh "It worked!" Heavy metallic bang + relieved laughter.',
      framing_and_lens:
        'Dynamic low-angle 28mm wide cutting to 35mm medium locker shot.',
      camera_motion:
        'Fast forward dolly push-in on locker kick, then static medium on bench reveal.',
      subject_action_and_physics:
        'Energetic boot kick slams turquoise locker door wide; blinding wish flash fires; real Joon steps out and playfully boots the clone onto the wooden bench while the VIP double dissolves/gets tackled; both burst into relieved laughter.',
      ai_video_prompt:
        "Dynamic 28mm-to-35mm 3D CGI cross-cut: Joon's clone sprints into the turquoise locker room and kicks open locker #13 as SWAT storms the VIP room, then real Joon bursts out of locker #13 knocking his tuxedo clone onto the wooden bench as both laugh in relief; vivid flash bloom, heavy metal slam and laughter SFX.",
      negative_avoid:
        'Character meshes clipping into each other, wrong locker number.',
      keyframe_note: 'First-frame anchor for two-Joon bench blocking.',
      high_risk_continuity: true,
      uncertain_flags: [],
    },
    {
      shot_number: 49,
      start_time: '05:27',
      end_time: '05:39',
      duration_s: 12.0,
      cut_type: 'Hard cut',
      observation:
        'Real Joon\'s triumphant smile abruptly drains away as existential dread hits; in the background, his clone bangs frantically on locker #13 trying to make another wish ("Why? It just worked!"), but nothing happens; comedy music cuts dead to eerie low drone.',
      framing_and_lens:
        'Close-up foreground on real Joon with medium background action, 50mm, shallow DOF.',
      camera_motion: "Slow creeping push-in on real Joon's face.",
      subject_action_and_physics:
        "Joon's smile collapses into wide hollow shock; behind him in soft bokeh, the clone pounds uselessly on the dead metal door.",
      ai_video_prompt:
        "50mm slow push-in 3D animated close-up of real Joon's joyful smile fading into hollow existential dread in the dim locker room while his frustrated clone bangs futilely on silent turquoise locker #13 in soft focus behind him; stark cool fluorescent key, silence dropping into a low ominous drone.",
      negative_avoid: 'Continuous laughing, magical sparks activating.',
      keyframe_note: 'Emotional turn facial anchor.',
      high_risk_continuity: false,
      uncertain_flags: [],
    },
    {
      shot_number: 50,
      start_time: '05:39',
      end_time: '06:01',
      duration_s: 22.0,
      cut_type: 'Hard cut',
      observation:
        'Framing through the locker slats captures Joon\'s devastation before the elderly watchman enters shining his flashlight across lockers #11–#13 and delivers the grim truth: "The moment you stepped out, you stopped being real. You\'re a thing from the locker now. And only you can wish for yourself every nine hours."',
      framing_and_lens:
        'Low-angle interior-slat framing cutting to 35mm high-angle/medium two-shot.',
      camera_motion: 'Slow push-in through slats, then static dramatic staging.',
      subject_action_and_physics:
        'Harsh flashlight cone rakes across dust motes and painted turquoise metal; guard stands calmly opening locker #11/#13 while delivering heavy solemn lines.',
      ai_video_prompt:
        '35mm 3D CGI dramatic shot looking through locker vent slats at devastated Joon, cutting to a medium shot as the elderly night watchman enters shining a crisp flashlight beam on Joon and his clone, opening locker #13 and speaking solemnly; deep teal shadows, dramatic hard flashlight key, echoing corridor acoustics.',
      negative_avoid:
        'Cheerful color grading, jittery lip-sync, misplaced flashlight beam.',
      keyframe_note:
        'Split into 2 clips (slat push-in + guard confrontation) for clean dialogue lip-sync.',
      high_risk_continuity: false,
      uncertain_flags: [],
    },
    {
      shot_number: 51,
      start_time: '06:01',
      end_time: '06:19',
      duration_s: 18.0,
      cut_type: 'Hard cut',
      observation:
        'Extreme close-up of the weary, dark-circled watchman\'s eyes ("Every nine hours... forever") cutting to Joon\'s wide sorrowful eyes trembling in stunned silence as the guard turns and walks away down the dim hallway; sparse melancholic piano notes.',
      framing_and_lens:
        'Extreme close-up portraits (85mm, razor-thin DOF) cutting to 50mm medium exit.',
      camera_motion:
        "Static ECU on guard, slow subtle push-in on Joon's trembling eyes.",
      subject_action_and_physics:
        "Guard blinks heavily with sagging eyelids and weathered skin lines; Joon's pupils glisten, lower lip trembles barely perceptibly as the guard recedes into shadow behind him.",
      ai_video_prompt:
        "85mm extreme close-up 3D animated portrait of the elderly security guard's tired, dark-circled eyes delivering tragic dialogue, cutting to an 85mm slow push-in on Joon's wide sorrowful eyes glistening behind taped glasses as the guard walks silently down the dark tiled corridor behind him; crisp skin-pore subsurface detail, poignant slow piano.",
      negative_avoid: 'Smooth youthful skin on guard, eye specular jitter.',
      keyframe_note: 'High-priority character close-up anchors (Guard + Joon).',
      high_risk_continuity: true,
      uncertain_flags: [],
    },
    {
      shot_number: 52,
      start_time: '06:19',
      end_time: '06:29',
      duration_s: 10.0,
      cut_type: 'Hard cut',
      observation:
        'Back at the night security booth (08:59 on the desk clock), a new young female worker with chopsticks pinned in her hair approaches the window holding a luxury white quilted handbag ("Someone left a bag in my locker"); the guard replies calmly ("Nobody was here").',
      framing_and_lens:
        'Exterior-through-window medium two-shot, 50mm, warm amber booth glow against cold night exterior.',
      camera_motion: 'Static lock-off.',
      subject_action_and_physics:
        'Female worker holds the white Chanel-style quilted chain bag up to the open sliding glass; guard sits calmly sipping from his chipped mug.',
      ai_video_prompt:
        'Static 50mm exterior-window 3D CGI medium shot at night: a young East Asian female worker with wooden chopsticks pinned in her hair bun hands a white quilted designer chain handbag toward the elderly guard inside his warm 2700K lit security booth; cool blue night exterior, calm dialogue and distant city hum.',
      negative_avoid: 'Male cook replacing her, distorted handbag strap.',
      keyframe_note: 'Character lock (New female worker + white handbag).',
      high_risk_continuity: false,
      uncertain_flags: [],
    },
    {
      shot_number: 53,
      start_time: '06:29',
      end_time: '06:46',
      duration_s: 17.0,
      cut_type: 'Hard cut',
      observation:
        'Inside the booth, the retro digital clock ticks precisely to 09:00:00; the elderly watchman smiles peacefully, whispers "Shift is over", and dissolves completely into shimmering golden dust drifting out the window, leaving his jacket and cap empty behind him; tender orchestral swell + gentle wind chimes.',
      framing_and_lens:
        'Close-up desk/clock framing pulling into medium booth view, 50mm, warm lamp key.',
      camera_motion: 'Static lock-off.',
      subject_action_and_physics:
        'Digits flip cleanly from 08:59:59 to 09:00:00; a serene smile forms as golden sparkles engulf the guard from fingertips inward, billowing gracefully into dust streams carried out into the night air while his olive jacket slumps softly empty.',
      ai_video_prompt:
        'Static 50mm 3D animated close-up of the retro white digital desk clock flipping cleanly to 09:00:00 beside the elderly security guard, who smiles peacefully and whispers "Shift is over" as dense shimmering golden dust particles engulf his entire body and drift gracefully out the open night window, leaving his olive jacket and cap behind; warm 2700K lamp glow, poetic string swell.',
      negative_avoid:
        'Violent explosion, flickering/unreadable clock digits, floating jacket after dissolve.',
      keyframe_note:
        'First-frame lock (guard + 09:00:00 clock) and last-frame lock (empty chair/jacket).',
      high_risk_continuity: true,
      uncertain_flags: [],
      attributes: {
        scene_id: 'SC_014',
        scene_title: '09:00:00 Shift Over Climax',
        location_type: 'Interior',
        time_of_day: 'Night (09:00:00)',
        scene_mood: 'Bittersweet serene closure',
        evidence_classification: 'observed',
        observation_confidence: 0.98,
        subjects: [
          {
            name: 'Old Guard',
            screen_position: 'Center-right at security desk',
            expression: 'Peaceful serene smile',
            emotion: 'Acceptance & relief',
            movement: 'Dissolving smoothly into golden dust particles',
            wardrobe: 'Dark peaked cap, olive utility jacket',
          },
        ],
        camera: {
          shot_type: 'CU-to-MS',
          camera_angle: 'Eye-Level',
          focal_length_mm: 50,
          depth_of_field: 'Shallow',
          movement_type: 'Static tripod lock-off',
        },
        lighting: {
          lighting_type: 'Warm Practical Key + Magical Particle Glow',
          key_source: 'Green desk lamp (2700K) + golden dust emission',
          colour_temperature_k: 2700,
          contrast: 'High warm-vs-cool night contrast',
        },
        props: ['Retro white digital desk clock', 'Olive utility jacket', 'Peaked security cap'],
        detected_text: [{ text: '09:00:00', position: 'Desk clock LCD foreground' }],
        dialogue: [
          {
            speaker: 'Old Guard',
            text: 'Shift is over.',
            language: 'en',
            delivery: 'Gentle peaceful whisper',
            emotion: 'Serene closure',
            lip_sync_required: true,
          },
        ],
        sound_effects: ['Digital clock soft click', 'Shimmering golden dissolve fizz', 'Gentle wind chimes'],
        background_music: {
          description: 'Tender emotional orchestral string swell',
          genre: 'Cinematic Orchestral',
          mood: 'Poignant peaceful farewell',
          volume: 'Swelling gently under whisper',
        },
        continuity: {
          character_identity_lock: true,
          prop_continuity_lock: true,
          location_lock: true,
          lighting_match_required: true,
          notes: ['Clock model must match Shot 13', 'End frame must hold empty slumped jacket cleanly'],
        },
      },
    },
    {
      shot_number: 54,
      start_time: '06:46',
      end_time: '07:01',
      duration_s: 15.0,
      cut_type: 'Match cut',
      observation:
        'The new female worker walks straight to locker #13, opens it with a fierce, ambitious smile, and whispers "I want... Everything"—triggering a blinding white-gold energy eruption that whites out the entire frame; thunderous magical bass boom.',
      framing_and_lens: 'Symmetrical medium locker-aisle shot, 35mm, medium DOF.',
      camera_motion: 'Smooth accelerating push-in toward locker #13.',
      subject_action_and_physics:
        'Confident stride, swift locker pull, fierce eyebrow lift; overwhelming white-gold volumetric shockwave blows her hair back and engulfs the lens in pure light.',
      ai_video_prompt:
        '35mm symmetrical accelerating push-in 3D CGI shot of the young female worker with hair chopsticks standing before turquoise locker #13 in the dim basement, opening the door with a fierce ambitious smile and whispering "I want everything" as a blinding white-gold energy blast erupts outward, blowing her hair back and flooding the lens; thunderous magical shockwave SFX.',
      negative_avoid:
        'Harsh ungraded white clipping before climax, timid facial expression.',
      keyframe_note: 'Anchor end frame to white-out for clean outro transition.',
      high_risk_continuity: false,
      uncertain_flags: [],
    },
    {
      shot_number: 55,
      start_time: '07:01',
      end_time: '07:10',
      duration_s: 9.0,
      cut_type: 'Hard cut',
      observation:
        'White-out transitions into a "Cinema Studio 4" AI generation UI screen displaying preset buttons ($1,000,000, 35mm Film, Anamorphic, Soviet Village, glowing green GENERATE clicked with sparkles), followed by a rapid 4-second sizzle montage of action clips (neon motorbike rider, snowy anime sword fight, tactical room breach); punchy electronic riser + slam finish. [UNCERTAIN exact sub-shot durations in final 4s montage.]',
      framing_and_lens:
        'Flat crisp digital UI capture cutting to dynamic multi-lens action clips (24mm–50mm).',
      camera_motion:
        'Smooth digital UI pan/cursor click, then rapid whip-pan/dolly action cuts.',
      subject_action_and_physics:
        'Mouse cursor clicks glowing green GENERATE button triggering UI sparkles; rapid high-octane explosions, motorcycle drift, and martial-arts strikes flash cleanly.',
      ai_video_prompt:
        'Crisp dark-mode digital software UI screen for "Cinema Studio 4" displaying camera lens presets and a glowing green "GENERATE" button clicked with sparkling particle bursts, hard-cutting into a rapid high-contrast montage of a neon-alley motorcyclist, snow-bound anime duel, and tactical squad breach; dynamic motion blur, punchy electronic synth finish.',
      negative_avoid: 'Blurred unreadable UI labels, sluggish transition pacing.',
      keyframe_note:
        'Build UI card separately in motion graphics; generate each 1s outro sizzle clip independently.',
      high_risk_continuity: false,
      uncertain_flags: ['Sub-shot cut timings inside final 4s sizzle montage'],
    },
  ],
  master_stitch_notes: {
    transitions_and_pacing_summary:
      'The short relies on snappy hard cuts for comedic escalation and heist rhythm, POV interior-locker match cuts (Shots 8, 19, 54) to anchor every wish reveal, and slow deliberate push-ins (Shots 6, 15, 49, 51) whenever the tone pivots from farce to existential dread. Shots longer than 10s (especially Shots 34, 38, 42, 50, 51, 53) should be split into two 5–8s first-frame-anchored generations stitched on dialogue cutaways or reaction shots.',
    highest_risk_continuity_shots: [
      {
        shot_numbers: [36],
        title: 'Dinner tuxedo dissolve',
        reason:
          'Complex mid-scene costume-swap VFX from white tuxedo to tank top/boxers under warm candlelight—generate with both first-frame and end-frame anchors so Joon’s face and table props stay locked.',
      },
      {
        shot_numbers: [53],
        title: 'Old Guard 09:00:00 dissolve',
        reason:
          'Must synchronize legible digital clock numerals (09:00:00) with a graceful golden particle dissolution leaving an empty jacket—lock the booth layout and clock close-up first to match Shot 13.',
      },
      {
        shot_numbers: [42, 48],
        title: 'Clone army split-screen montage & two-Joon bench kick',
        reason:
          'Multi-instance clones risk face-swapping or mesh clipping; lock a single Joon turnaround sheet first and generate Shot 42 job panels independently before compositing.',
      },
      {
        shot_numbers: [51],
        title: 'Watchman & Joon emotional ECUs',
        reason:
          'Extreme close-ups expose skin-shader and glasses-tape drift immediately; render directly from locked high-resolution portrait keyframes.',
      },
      {
        shot_numbers: [24],
        title: 'Bus headphone dissolve (baseline VFX)',
        reason:
          'Establishes the orange-gold particle disintegration shader that must remain visually consistent across Shots 31, 36, 41, and 53.',
      },
    ],
  },
};
