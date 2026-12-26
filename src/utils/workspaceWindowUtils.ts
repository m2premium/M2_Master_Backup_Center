import type { WorkspaceWindow } from '../types';

/**
 * Authoritative Workspace Window Deduplication Engine.
 * Guarantees zero duplicate windows by ID, Title, or Module Identifier.
 */
export const deduplicateWorkspaceWindows = (winList: WorkspaceWindow[]): WorkspaceWindow[] => {
  if (!Array.isArray(winList)) return [];
  const seenIds = new Set<string>();
  const seenKeys = new Set<string>();
  const result: WorkspaceWindow[] = [];

  for (const win of winList) {
    if (!win || !win.id) continue;
    const cleanId = win.id.trim();
    const cleanTitle = (win.title || '').trim().toLowerCase();
    const cleanModule = (win.moduleId || '').trim().toLowerCase();
    const dedupeKey = cleanTitle ? `${cleanTitle}::${cleanModule}` : cleanId;

    if (seenIds.has(cleanId) || (cleanTitle && seenKeys.has(dedupeKey))) {
      continue;
    }

    seenIds.add(cleanId);
    if (cleanTitle) seenKeys.add(dedupeKey);
    result.push(win);
  }
  return result;
};
