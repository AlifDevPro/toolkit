import { create } from "zustand";

export interface PdfPage {
  id: string;
  fileIndex: number;
  pageIndex: number;
  thumbnail?: string;
}

interface PdfWorkspaceState {
  files: File[];
  pages: PdfPage[];
  coverPdfBytes: Uint8Array | null;
}

const emptyWorkspace: PdfWorkspaceState = {
  files: [],
  pages: [],
  coverPdfBytes: null,
};

interface PdfState {
  workspaces: Record<string, PdfWorkspaceState>;
  setFiles: (route: string, files: File[]) => void;
  setPages: (route: string, pages: PdfPage[]) => void;
  setCoverPdfBytes: (route: string, bytes: Uint8Array | null) => void;
}

export const usePdfStore = create<PdfState>((set) => ({
  workspaces: {},

  setFiles: (route, files) =>
    set((s) => ({
      workspaces: {
        ...s.workspaces,
        [route]: { ...(s.workspaces[route] ?? emptyWorkspace), files },
      },
    })),

  setPages: (route, pages) =>
    set((s) => ({
      workspaces: {
        ...s.workspaces,
        [route]: { ...(s.workspaces[route] ?? emptyWorkspace), pages },
      },
    })),

  setCoverPdfBytes: (route, coverPdfBytes) =>
    set((s) => ({
      workspaces: {
        ...s.workspaces,
        [route]: { ...(s.workspaces[route] ?? emptyWorkspace), coverPdfBytes },
      },
    })),
}));

export function getEmptyWorkspace(): PdfWorkspaceState {
  return { ...emptyWorkspace };
}

/** Selector to get workspace for a route - use with usePdfStore(selector) */
export function selectWorkspace(route: string) {
  return (state: PdfState): PdfWorkspaceState => state.workspaces[route] ?? emptyWorkspace;
}
