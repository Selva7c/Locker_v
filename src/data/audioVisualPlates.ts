import scoreQuadImg from '../assets/images/audio_score_orchestra_quad_1797767594606.jpg';
import sfxFoleyQuadImg from '../assets/images/audio_sfx_foley_quad_1797767595435.jpg';
import ambienceQuadImg from '../assets/images/audio_ambience_nature_quad_1797767594633.jpg';
import spiritualHorrorQuadImg from '../assets/images/audio_spiritual_horror_quad_1797767598248.jpg';
import voiceQuadImg from '../assets/images/audio_voice_studio_quad_1797767597889.jpg';
import mixingSpatialQuadImg from '../assets/images/audio_mixing_spatial_quad_1797767598499.jpg';
import legacyMusicGridImg from '../assets/images/cinema_audio_music_grid_1797748978704.jpg';
import type { AudioPlateKey } from '../types/audioLibrary';

export interface AudioPlateAsset {
  src: string;
  /** True when the 2x2 quad has a slight inner margin that needs extra inner zoom crop */
  tightQuadCrop?: boolean;
}

export const AUDIO_VISUAL_PLATES: Record<AudioPlateKey, AudioPlateAsset> = {
  score_quad: { src: scoreQuadImg },
  sfx_foley_quad: { src: sfxFoleyQuadImg },
  ambience_quad: { src: ambienceQuadImg, tightQuadCrop: true },
  spiritual_horror_quad: { src: spiritualHorrorQuadImg },
  voice_quad: { src: voiceQuadImg },
  mixing_spatial_quad: { src: mixingSpatialQuadImg },
  legacy_music_grid: { src: legacyMusicGridImg },
};
