export type IconName = 'planet' | 'feed' | 'bookmark' | 'user' | 'search' | 'plus' | 'image' | 'send' | 'heart' | 'comment' | 'arrow' | 'chevron' | 'close' | 'check' | 'globe' | 'sparkles' | 'smile'

const paths: Record<IconName, string> = {
  planet: 'M20 9a8 8 0 1 0-5 10M16 5c4-1 7-1 7 1 1 3-4 7-10 10S1 20 1 17c0-1 1-3 3-4M17 18l2 2 4-5',
  feed: 'M3 4h18v16H3zM3 9h18M8 9v11',
  bookmark: 'M6 3h12v18l-6-4-6 4z',
  user: 'M20 21v-2a7 7 0 0 0-14 0v2M13 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8',
  search: 'M21 21l-5-5M18 10a7 7 0 1 0-14 0 7 7 0 0 0 14 0',
  plus: 'M12 5v14M5 12h14',
  image: 'M4 3h16a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1M3 16l5-5 4 4 3-3 6 6M9 7h.01',
  send: 'M22 2 9 15M22 2l-8 20-5-7-7-5z',
  heart: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8',
  comment: 'M21 11.5a8.5 8.5 0 0 1-8.5 8.5H3l2-5a8.5 8.5 0 1 1 16-3.5',
  arrow: 'M19 12H5m7-7-7 7 7 7',
  chevron: 'm9 5 7 7-7 7',
  close: 'm6 6 12 12M6 18 18 6',
  check: 'm5 12 4 4L19 6',
  globe: 'M21 12A9 9 0 1 1 3 12a9 9 0 0 1 18 0M3 12h18M12 3a18 18 0 0 1 0 18 18 18 0 0 1 0-18',
  sparkles: 'm12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5zM20 2v4m-2-2h4',
  smile: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M8 9h.01M16 9h.01M8 14a4 4 0 0 0 8 0',
}

export default function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>
}
