import { SCHOOL_COLORS, type SchoolId } from '@/core/tokens';

/** Values shared by the Penitent Lantern's body and staff head (single source, DRY). */
export const LANTERN_SCHOOL: SchoolId = 'pyre';
export const FIRE = SCHOOL_COLORS[LANTERN_SCHOOL];
/** Top of the staff, where the lantern hook, the brazier or the monstrance is mounted. */
export const STAFF_TOP = { x: 34, y: 23 } as const;
/** Where the staff touches the plinth. */
export const STAFF_FOOT_X = 30.5;
