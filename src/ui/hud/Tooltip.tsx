import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import styles from './hud.module.css';

/** A rich tooltip shown while its anchor is hovered (GDD §13), above it or to its left. */
export function Tooltip({
  content,
  side = 'above',
  inline = false,
  children,
}: {
  content: ComponentChildren;
  side?: 'above' | 'left';
  /** Inside a line of text (keywords), rather than around a block (buttons). */
  inline?: boolean;
  children: ComponentChildren;
}) {
  const [open, setOpen] = useState(false);
  return (
    <span
      class={`interactive ${styles.anchor}`}
      data-inline={inline}
      onPointerEnter={() => {
        setOpen(true);
      }}
      onPointerLeave={() => {
        setOpen(false);
      }}
    >
      {children}
      {open && (
        <span role="tooltip" class={`${styles.panel} ${styles.tooltip}`} data-side={side}>
          {content}
        </span>
      )}
    </span>
  );
}
