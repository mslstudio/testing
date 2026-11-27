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
export type Phrase = { text: string; start: number; end: number };

export type ScriptProps = {
  scenes: SceneCue[];
  captions: Phrase[];
  labels: {
    displacement: string;
    power: string;
    rpmUnit: string;
    torque: string;
  };
};

export const defaultScript: ScriptProps = {
  scenes: [
    { id: 'intro', start: 0, exit: 'morph' },
    { id: 'bike', start: 3.0, exit: 'spin' },
    { id: 'piston', start: 6.0, exit: 'spin' },
    { id: 'cams', start: 9.0, exit: 'morph' },
    { id: 'tacho', start: 11.6, exit: 'spin' },
    { id: 'torque', start: 14.4, exit: 'morph' },
    { id: 'gears', start: 16.8, exit: 'spin' },
    { id: 'forks', start: 19.8, exit: 'morph' },
    { id: 'brakes', start: 22.6, exit: 'spin' },
    { id: 'tech', start: 25.4, exit: 'morph' },
    { id: 'road', start: 28.2, exit: 'morph' },
    { id: 'finale', start: 31.0, exit: 'morph' },
  ],
  captions: [
    { text: 'Meet the', start: 0.35, end: 1.25 },
    { text: 'Triumph Speed 400.', start: 1.25, end: 3.0 },
    { text: 'A modern classic', start: 3.0, end: 4.4 },
    { text: 'built for everyday riding.', start: 4.4, end: 6.0 },
    { text: 'At its heart:', start: 6.0, end: 7.2 },
    { text: 'a 398cc single-cylinder.', start: 7.2, end: 9.0 },
    { text: 'Liquid-cooled,', start: 9.0, end: 10.0 },
    { text: 'with twin overhead cams.', start: 10.0, end: 11.6 },
    { text: '40 PS', start: 11.6, end: 12.8 },
    { text: 'at 8,000 rpm.', start: 12.8, end: 14.4 },
    { text: '37.5 Nm', start: 14.4, end: 15.5 },
    { text: 'of torque.', start: 15.5, end: 16.8 },
    { text: 'Six speeds', start: 16.8, end: 18.0 },
    { text: 'and a slip-and-assist clutch.', start: 18.0, end: 19.8 },
    { text: 'Gold upside-down forks', start: 19.8, end: 21.4 },
    { text: 'up front.', start: 21.4, end: 22.6 },
    { text: 'Four-piston radial brakes,', start: 22.6, end: 24.0 },
    { text: 'dual-channel ABS.', start: 24.0, end: 25.4 },
    { text: 'Ride-by-wire throttle,', start: 25.4, end: 26.8 },
    { text: 'switchable traction control.', start: 26.8, end: 28.2 },
    { text: 'Light, low,', start: 28.2, end: 29.5 },
    { text: 'and easy to handle.', start: 29.5, end: 31.0 },
    { text: 'Small engine.', start: 31.0, end: 32.4 },
    { text: 'Big character.', start: 32.4, end: 34.2 },
    { text: 'Triumph Speed 400.', start: 34.2, end: 36.0 },
    { text: 'Would you ride one?', start: 36.0, end: 37.7 },
  ],
  labels: {
    displacement: '398cc',
    power: '40 PS',
    rpmUnit: 'x1000 rpm',
    torque: '37.5 Nm',
  },
};
