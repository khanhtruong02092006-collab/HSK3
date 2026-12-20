export interface HanziWriterOptions {
  width?: number;
  height?: number;
  padding?: number;
  showOutline?: boolean;
  showCharacter?: boolean;
  strokeColor?: string;
  outlineColor?: string;
  drawingColor?: string;
  highlightColor?: string;
  strokeAnimationSpeed?: number;
  delayBetweenStrokes?: number;
  drawingWidth?: number;
  showHintAfterMisses?: number;
}

export interface HanziWriterInstance {
  animateCharacter: (options?: { onComplete?: () => void }) => void;
  quiz: (options?: {
    onMistake?: (strokeData: { strokeNum: number; mistakesOnStroke: number }) => void;
    onCorrectStroke?: (strokeData: { strokeNum: number; strokesRemaining: number }) => void;
    onComplete?: (summaryData: { character: string; totalMistakes: number }) => void;
  }) => void;
  cancelQuiz: () => void;
  showOutline: () => void;
  hideOutline: () => void;
  showCharacter: () => void;
  hideCharacter: () => void;
  setCharacter: (char: string) => void;
}

declare global {
  interface Window {
    HanziWriter?: {
      create: (
        element: HTMLElement | string,
        character: string,
        options?: HanziWriterOptions
      ) => HanziWriterInstance;
    };
  }
}

export {};
