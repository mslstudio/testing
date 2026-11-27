// Copy and timing live here, not inside the scenes. Times are in seconds.

export type SceneId =
  | 'intro'
  | 'bike'
  | 'piston'
  | 'cams'
  | 'tacho'
  | 'torque'
  | 'gears'
  | 'forks'
  | 'brakes'
  | 'tech'
  | 'road'
  | 'finale';

export type Transition = 'morph' | 'spin';
export type SceneCue = { id: SceneId; start: number; exit: Transition };
/** `words` = when each word is spoken (seconds), so captions land on the voiceover. */
export type Phrase = { text: string; start: number; end: number; words?: number[] };

export type ScriptProps = {
  scenes: SceneCue[];
  captions: Phrase[];
  audio: { voiceover: string; music: string; sfx: string };
  labels: {
    displacement: string;
    power: string;
    rpmUnit: string;
    torque: string;
  };
};

export const defaultScript: ScriptProps = {
  // Scene changes sit just before the phrase they illustrate (timed to public/audio/voiceover.wav).
  scenes: [
    { id: 'intro', start: 0, exit: 'morph' },
    { id: 'bike', start: 2.9, exit: 'spin' },
    { id: 'piston', start: 5.95, exit: 'spin' },
    { id: 'cams', start: 9.95, exit: 'morph' },
    { id: 'tacho', start: 12.7, exit: 'spin' },
    { id: 'torque', start: 16.15, exit: 'morph' },
    { id: 'gears', start: 18.8, exit: 'spin' },
    { id: 'forks', start: 21.4, exit: 'morph' },
    { id: 'brakes', start: 23.8, exit: 'spin' },
    { id: 'tech', start: 27.15, exit: 'morph' },
    { id: 'road', start: 30.2, exit: 'morph' },
    { id: 'finale', start: 32.85, exit: 'morph' },
  ],
  // Word onsets come from aligning the voiceover; each phrase holds until the next one starts.
  captions: [
    { text: 'Meet the', start: 0.25, end: 0.8, words: [0.25, 0.67] },
    { text: 'Triumph Speed 400.', start: 0.8, end: 3.03, words: [0.8, 1.66, 1.89] },
    { text: 'A modern classic', start: 3.03, end: 4.16, words: [3.03, 3.24, 3.61] },
    { text: 'built for everyday riding.', start: 4.16, end: 6.12, words: [4.16, 4.36, 4.71, 5.27] },
    { text: 'At its heart:', start: 6.12, end: 6.96, words: [6.12, 6.28, 6.39] },
    { text: 'a 398cc single-cylinder.', start: 6.96, end: 10.13, words: [6.96, 7.15, 8.92] },
    { text: 'Liquid-cooled,', start: 10.13, end: 11.04, words: [10.13] },
    { text: 'with twin overhead cams.', start: 11.04, end: 12.87, words: [11.04, 11.21, 11.72, 12.16] },
    { text: '40 PS', start: 12.87, end: 14.01, words: [12.87, 13.33] },
    { text: 'at 8,000 rpm.', start: 14.01, end: 16.31, words: [14.01, 14.27, 14.97] },
    { text: '37.5 Nm', start: 16.31, end: 17.9, words: [16.31, 17.51] },
    { text: 'of torque.', start: 17.9, end: 18.94, words: [17.9, 18.08] },
    { text: 'Six speeds', start: 18.94, end: 19.72, words: [18.94, 19.3] },
    { text: 'and a slip-and-assist clutch.', start: 19.72, end: 21.58, words: [19.72, 19.85, 19.95, 20.8] },
    { text: 'Gold upside-down forks', start: 21.58, end: 22.98, words: [21.58, 22.08, 22.67] },
    { text: 'up front.', start: 22.98, end: 23.95, words: [22.98, 23.2] },
    { text: 'Four-piston radial brakes,', start: 23.95, end: 25.59, words: [23.95, 24.56, 24.89] },
    { text: 'dual-channel ABS.', start: 25.59, end: 27.34, words: [25.59, 26.32] },
    { text: 'Ride-by-wire throttle,', start: 27.34, end: 28.63, words: [27.34, 28.1] },
    { text: 'switchable traction control.', start: 28.63, end: 30.36, words: [28.63, 29.17, 29.55] },
    { text: 'Light, low,', start: 30.36, end: 31.57, words: [30.36, 30.98] },
    { text: 'and easy to handle.', start: 31.57, end: 33.05, words: [31.57, 31.86, 32.18, 32.26] },
    { text: 'Small engine.', start: 33.05, end: 34.13, words: [33.05, 33.49] },
    { text: 'Big character.', start: 34.13, end: 35.32, words: [34.13, 34.37] },
    { text: 'Triumph Speed 400.', start: 35.32, end: 37.25, words: [35.32, 35.98, 36.13] },
    { text: 'Would you ride one?', start: 37.25, end: 38.75, words: [37.25, 37.39, 37.5, 37.73] },
  ],
  audio: {
    voiceover: 'audio/voiceover.wav',
    music: 'audio/music_bed.wav', // music.mp3 trimmed, faded and ducked under the voice (scripts/mix_music.sh)
    sfx: 'audio/sfx.wav',
  },
  labels: {
    displacement: '398cc',
    power: '40 PS',
    rpmUnit: 'x1000 rpm',
    torque: '37.5 Nm',
  },
};
