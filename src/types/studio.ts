export type CategoryId =
  | 'commercials'
  | 'explainers'
  | 'shorts'
  | 'stories';

export type VideoSourceType = 'local' | 'cloud' | 'upload';

export type VideoAspect = 'landscape' | 'portrait';

export interface VideoItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: CategoryId;
  duration: string;
  aspect: VideoAspect;
  formatLabel: string;
  sourceType: VideoSourceType;
  /** Local fast-start MP4 path or Object URL for uploads */
  videoSrc?: string;
  /** Internal cloud media identifier for streaming playback */
  cloudId?: string;
  /** Local optimized JPG poster frame (or generated canvas snapshot for uploads) */
  posterSrc: string;
  featured?: boolean;
  flagship?: boolean;
  useCase: string;
  deliverable: string;
  orderIndex: number;
}

export interface CategoryMeta {
  id: CategoryId;
  num: string;
  title: string;
  shortTitle: string;
  description: string;
  idealFor: string;
  turnaround: string;
  startingFormat: string;
}

export interface ProjectBriefDraft {
  category?: CategoryId;
  referenceTitle?: string;
}
