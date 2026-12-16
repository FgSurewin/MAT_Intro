// Where "走近看" zooms for each viewing step.
// A step is matched by a phrase in its text, so edits or re-ordering of the guide text are safe:
// if no phrase matches, the whole work is shown instead.
export type Rect = [x: number, y: number, w: number, h: number]; // fractions of the image

const FOCUS: Record<number, { key: string; rect: Rect }[]> = {
  // 持水壶的少女
  437881: [
    { key: "头巾", rect: [0.28, 0.19, 0.42, 0.35] },
    { key: "水壶", rect: [0.44, 0.56, 0.4, 0.26] },
    { key: "窗户本身", rect: [0, 0.07, 0.26, 0.6] },
  ],
  // 收割者
  435809: [
    { key: "树下", rect: [0.44, 0.68, 0.5, 0.31] },
    { key: "挥镰", rect: [0.1, 0.62, 0.28, 0.32] },
    { key: "村子", rect: [0.02, 0.33, 0.5, 0.25] },
  ],
  // 戴草帽的自画像
  436532: [
    { key: "脸部", rect: [0.28, 0.32, 0.5, 0.38] },
    { key: "放射", rect: [0.55, 0.0, 0.45, 0.36] },
    { key: "眼睛", rect: [0.29, 0.35, 0.34, 0.1] },
  ],
  // 河马“威廉”
  544227: [
    { key: "花草", rect: [0.12, 0.3, 0.52, 0.26] },
    { key: "正面", rect: [0.5, 0.35, 0.4, 0.3] },
    { key: "原件", rect: [0.12, 0.54, 0.54, 0.2] },
  ],
  // 湾流
  11122: [
    { key: "赤着上身", rect: [0.46, 0.36, 0.25, 0.3] },
    { key: "鲨鱼", rect: [0.36, 0.62, 0.32, 0.24] },
    { key: "水龙卷", rect: [0.66, 0.02, 0.32, 0.26] },
  ],
};

export const hasFocus = (id: number) => id in FOCUS;

export function focusFor(id: number, stepIndex: number, text: string): Rect | null {
  if (stepIndex === 0) return null; // the first step is always "look at the whole"
  return FOCUS[id]?.find((f) => text.includes(f.key))?.rect ?? null;
}

// "走近到 1 米,看……" → heading "走近到 1 米" + the rest.
export function splitStep(text: string): { head: string | null; body: string } {
  const m = text.match(/^([^,,::。;;]{2,12})[,,::]\s*(.+)$/s);
  return m ? { head: m[1], body: m[2] } : { head: null, body: text };
}
