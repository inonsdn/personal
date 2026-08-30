import type { SongTheme, Spread } from '../types';
import { songs } from './songs';

export const album = {
  artist: 'someonce',
  title: 'a book of songs',
  /** Printed on the closing page. Used once, on purpose. */
  closingLine: 'every song was once for someone.',
  credits: [
    'เขียน เรียบเรียง และร้องโดย someonce',
    'บันทึกเสียงที่บ้าน ในคืนที่ไม่ได้ตั้งใจจะบันทึกอะไร',
    'ปกและลายเส้นภายในเล่ม — someonce',
  ],
  year: '2025',
};

/** Paper for the pages that are not songs. */
const coverTheme: SongTheme = {
  paper: '#eae3d7',
  text: '#3a342d',
  accent: '#8d7f68',
  background: 'radial-gradient(120% 90% at 50% 44%, #2a231d 0%, #191411 55%, #0e0b09 100%)',
};

export const intro = {
  heading: 'ก่อนจะเปิดหน้าแรก',
  lines: [
    'หนังสือเล่มนี้คืออัลบั้ม',
    'หนึ่งหน้าคือหนึ่งเพลง',
    'และการเปิดหน้าถัดไป คือการเปลี่ยนเพลง',
  ],
  aside: 'อ่านช้า ๆ ก็ได้ ไม่มีใครรีบ',
};

export const closing = {
  heading: 'ปิดเล่ม',
  line: album.closingLine,
};

/** The book, front to back: title page → ten songs → closing page. */
export const spreads: Spread[] = [
  { kind: 'intro', key: 'intro', theme: coverTheme },
  ...songs.map<Spread>((song, i) => ({
    kind: 'song',
    key: song.id,
    theme: song.theme,
    song,
    songNumber: i + 1,
  })),
  { kind: 'closing', key: 'closing', theme: coverTheme },
];

/**
 * The track a spread should be playing. The title page carries the first song so
 * that the record starts the moment the book opens; the closing page is silent.
 */
export function trackForSpread(spread: Spread) {
  if (spread.kind === 'song') return spread.song;
  if (spread.kind === 'intro') return songs[0];
  return null;
}
