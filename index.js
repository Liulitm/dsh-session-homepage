/**
 * dsh-session-homepage — Host half.
 *
 * The page is rendered entirely in the browser from the Client Session and
 * Workspace stores, so this half stays intentionally empty. It exists because
 * a bundle patch needs a plugin row to insert, and because keeping the row
 * means the bundle appears in the plugin inventory with its metadata.
 */

/**
 * Bundle patch entry point.
 */
export function apply() {}
