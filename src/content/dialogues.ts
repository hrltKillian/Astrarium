import type { DialogueLine } from '@/meta/dialogues';
import { CAPTIVE } from './dialogues/captive';
import { CARTOGRAPHER } from './dialogues/cartographer';
import { CLOCKMAKER } from './dialogues/clockmaker';
import { PEDDLER } from './dialogues/peddler';

/**
 * The lines of the Astrarium's people (GDD §2.2, §2.3), one file per speaker. Their texts are
 * keyed by their ids (`dialogue.<id>`).
 */
export const DIALOGUES: readonly DialogueLine[] = [
  ...CLOCKMAKER,
  ...CARTOGRAPHER,
  ...PEDDLER,
  ...CAPTIVE,
];
