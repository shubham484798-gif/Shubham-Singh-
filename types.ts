
export enum ViewState {
  METADATA = 'METADATA',
  COVER = 'COVER',
  CHAPTER = 'CHAPTER',
  PREVIEW = 'PREVIEW',
}

export interface Chapter {
  id: string;
  title: string;
  content: string;
}

export interface BookMetadata {
  title: string;
  subtitle: string;
  author: string;
  language: 'Hindi' | 'English';
  topic: string; // The subject matter for AI generation
  dedication: string;
  copyrightYear: string;
  coverImageBase64: string | null;
}

export interface GenerationState {
  isGenerating: boolean;
  error: string | null;
}
