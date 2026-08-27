import type { CSSProperties, ReactNode } from 'react';
import type { SongTheme } from '../types';

export type PaperSide = 'left' | 'right' | 'single';

type Props = {
  side: PaperSide;
  theme: SongTheme;
  children: ReactNode;
  className?: string;
};

/** One sheet of paper. Every page face in the book is one of these. */
export function Paper({ side, theme, children, className }: Props) {
  const style = {
    '--paper': theme.paper,
    '--ink': theme.text,
    '--accent': theme.accent,
  } as CSSProperties;

  return (
    <div className={`paper paper--${side}${className ? ` ${className}` : ''}`} style={style}>
      <div className="paper__grain" aria-hidden="true" />
      <div className="paper__gutter-shade" aria-hidden="true" />
      <div className="paper__content">{children}</div>
    </div>
  );
}
