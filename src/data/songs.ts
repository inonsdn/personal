import type { Song } from '../types';

/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  EDIT THIS FILE to change the album.
 *
 *  · title / subtitle / note ....... printed on the left page
 *  · lyrics ........................ printed on the right page (blank line = new verse)
 *  · audioSrc ...................... put the mp3 in  public/audio/   → "/audio/<file>.mp3"
 *  · artworkSrc .................... put the image in public/artwork/ → "/artwork/<file>.jpg"
 *                                    omit it and a themed plate is drawn instead
 *  · theme ......................... four colours, fed to the page as CSS variables
 *  · song order .................... the order of this array is the order of the book
 *
 *  Every `lyrics` block below is PLACEHOLDER TEXT. Replace the whole template
 *  literal with the real words; nothing else needs to change.
 * ─────────────────────────────────────────────────────────────────────────────
 */

/** Placeholder verses, clearly marked so no draft is ever mistaken for the real thing. */
const draft = (title: string) => `[ เนื้อเพลง "${title}" — ยังเป็นข้อความตัวอย่าง ]
[ placeholder lyrics — replace this block in src/data/songs.ts ]

[ ท่อนที่ 1 / verse 1 ]
บรรทัดที่หนึ่ง · · · · · · · ·
บรรทัดที่สอง · · · · · · · ·
บรรทัดที่สาม · · · · · · · ·
บรรทัดที่สี่ · · · · · · · ·

[ ท่อนฮุก / chorus ]
บรรทัดที่หนึ่ง · · · · · · · ·
บรรทัดที่สอง · · · · · · · ·
บรรทัดที่สาม · · · · · · · ·

[ ท่อนที่ 2 / verse 2 ]
บรรทัดที่หนึ่ง · · · · · · · ·
บรรทัดที่สอง · · · · · · · ·
บรรทัดที่สาม · · · · · · · ·
บรรทัดที่สี่ · · · · · · · ·

[ ท่อนจบ / outro ]
บรรทัดสุดท้าย · · · · · · · ·`;

export const songs: Song[] = [
  {
    id: 'rak-mai-pen',
    title: 'รักไม่เป็น',
    subtitle: 'i never learned how',
    lyrics: draft('รักไม่เป็น'),
    audioSrc: '/audio/01-rak-mai-pen.mp3',
    note: 'บันทึกไว้ตอนตีสาม ยังไม่ได้แก้อะไรเลย',
    releaseDate: '2024-02-14',
    theme: {
      paper: '#efe6dc',
      text: '#3b332e',
      accent: '#a5786c',
      background: 'radial-gradient(120% 90% at 50% 42%, #2c2320 0%, #1a1513 55%, #100d0c 100%)',
    },
  },
  {
    id: 'chuang-wela',
    title: 'ช่วงเวลา',
    subtitle: 'a while',
    lyrics: draft('ช่วงเวลา'),
    audioSrc: '/audio/02-chuang-wela.mp3',
    note: 'เพลงนี้เขียนช้ากว่าทุกเพลง',
    releaseDate: '2024-03-09',
    theme: {
      paper: '#f0e8d9',
      text: '#3d372c',
      accent: '#9c8a63',
      background: 'radial-gradient(120% 90% at 50% 42%, #2e2820 0%, #1b1713 55%, #100e0b 100%)',
    },
  },
  {
    id: 'lap',
    title: 'หลับ',
    subtitle: 'sleep',
    lyrics: draft('หลับ'),
    audioSrc: '/audio/03-lap.mp3',
    note: 'ร้องเบา ๆ พอให้ตัวเองได้ยิน',
    releaseDate: '2024-04-21',
    theme: {
      paper: '#e6e6ec',
      text: '#33333d',
      accent: '#6f7291',
      background: 'radial-gradient(120% 90% at 50% 42%, #23242e 0%, #16171d 55%, #0d0e11 100%)',
    },
  },
  {
    id: 'long-luea-yu',
    title: 'หลงเหลืออยู่',
    subtitle: 'what is left',
    lyrics: draft('หลงเหลืออยู่'),
    audioSrc: '/audio/04-long-luea-yu.mp3',
    note: 'เก็บไว้ในกล่องเดิม',
    releaseDate: '2024-06-02',
    theme: {
      paper: '#e9e9df',
      text: '#353a33',
      accent: '#77866e',
      background: 'radial-gradient(120% 90% at 50% 42%, #232720 0%, #171a15 55%, #0e100d 100%)',
    },
  },
  {
    id: 'khit-thueng',
    title: 'คิดถึง',
    subtitle: 'missing you, quietly',
    lyrics: draft('คิดถึง'),
    audioSrc: '/audio/05-khit-thueng.mp3',
    note: 'ไม่ได้ส่งให้ใคร',
    releaseDate: '2024-07-18',
    theme: {
      paper: '#e6ebee',
      text: '#313a40',
      accent: '#6e8794',
      background: 'radial-gradient(120% 90% at 50% 42%, #1f272c 0%, #151b1e 55%, #0c1012 100%)',
    },
  },
  {
    id: 'ni-khwam-jing-mai-phon',
    title: 'หนีความจริงไม่พ้น',
    subtitle: 'nowhere left to hide',
    lyrics: draft('หนีความจริงไม่พ้น'),
    audioSrc: '/audio/06-ni-khwam-jing-mai-phon.mp3',
    note: 'อัดครั้งเดียวจบ เสียงสั่นก็ปล่อยไว้อย่างนั้น',
    releaseDate: '2024-09-05',
    theme: {
      paper: '#e4e5e6',
      text: '#33363a',
      accent: '#7b7f86',
      background: 'radial-gradient(120% 90% at 50% 42%, #24262a 0%, #16181b 55%, #0d0e10 100%)',
    },
  },
  {
    id: 'sanya-kap-chan',
    title: 'สัญญากับฉัน',
    subtitle: 'promise me',
    lyrics: draft('สัญญากับฉัน'),
    audioSrc: '/audio/07-sanya-kap-chan.mp3',
    note: 'คำสัญญาที่ไม่มีใครรับ',
    releaseDate: '2024-10-27',
    theme: {
      paper: '#ece5ea',
      text: '#3a3238',
      accent: '#8d7284',
      background: 'radial-gradient(120% 90% at 50% 42%, #29222a 0%, #191419 55%, #0f0c0f 100%)',
    },
  },
  {
    id: 'lae-fon-ko-tok-ik-khrang',
    title: 'และฝนก็ตกอีกครั้ง',
    subtitle: 'and it rained again',
    lyrics: draft('และฝนก็ตกอีกครั้ง'),
    audioSrc: '/audio/08-lae-fon-ko-tok-ik-khrang.mp3',
    note: 'เสียงฝนในเดโมเป็นของจริง',
    releaseDate: '2025-01-16',
    theme: {
      paper: '#e3e8e6',
      text: '#2f3836',
      accent: '#6c8480',
      background: 'radial-gradient(120% 90% at 50% 42%, #1e2726 0%, #141a19 55%, #0b0f0e 100%)',
    },
  },
  {
    id: 'cry-to-the-moon',
    title: 'cry to the moon',
    subtitle: 'ร้องไห้ให้พระจันทร์ฟัง',
    lyrics: draft('cry to the moon'),
    audioSrc: '/audio/09-cry-to-the-moon.mp3',
    note: 'the only one written in english. it kept insisting.',
    releaseDate: '2025-04-03',
    theme: {
      paper: '#e5e8f0',
      text: '#303546',
      accent: '#71789b',
      background: 'radial-gradient(120% 90% at 50% 42%, #1e2130 0%, #141621 55%, #0b0d14 100%)',
    },
  },
  {
    id: 'nangsue-lem-mai',
    title: 'หนังสือเล่มใหม่',
    subtitle: 'a new book',
    lyrics: draft('หนังสือเล่มใหม่'),
    audioSrc: '/audio/10-nangsue-lem-mai.mp3',
    note: 'เพลงสุดท้าย และเป็นเพลงแรกของอะไรบางอย่าง',
    releaseDate: '2025-06-20',
    theme: {
      paper: '#f2ece1',
      text: '#3a352d',
      accent: '#a08c6a',
      background: 'radial-gradient(120% 90% at 50% 42%, #302a22 0%, #1c1814 55%, #110f0c 100%)',
    },
  },
];
