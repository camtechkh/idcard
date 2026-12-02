// Card design model. All coordinates are in "design pixels": the card is laid
// out at 300 DPI of its physical size (CR80 85.6×54mm → 1011×638 px).

export const DESIGN_DPI = 300;
export const mmToPx = (mm: number) => Math.round((mm / 25.4) * DESIGN_DPI);

export type ElementType = "text" | "image" | "qr" | "rect" | "ellipse" | "line" | "icon" | "path" | "barcode";

export interface BaseElement {
  id: string;
  type: ElementType;
  name?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity: number;
  locked?: boolean;
  hidden?: boolean;
  /** "bg" = part of a background style (replaced when another style is applied). */
  deco?: "bg";
  /** Which data block a preset element belongs to (lets a data layout replace it). */
  slot?: "name" | "rows" | "photo" | "barcode" | "terms" | "dates";
}

export interface TextElement extends BaseElement {
  type: "text";
  /** Literal text; may contain {{field}} placeholders bound to employee data. */
  text: string;
  fontFamily: string;
  fontSize: number;
  fontStyle: "normal" | "bold" | "italic" | "bold italic";
  fill: string;
  align: "left" | "center" | "right";
  verticalAlign: "top" | "middle" | "bottom";
  lineHeight: number;
  letterSpacing: number;
  /** Shrink font to fit the box width on one line (handy for long names). */
  autoFit?: boolean;
}

export type ImageBinding = "none" | "photo" | "logo" | "signature" | "stamp";
export type ClipShape = "rect" | "circle" | "hexagon";

export interface ImageElement extends BaseElement {
  type: "image";
  src?: string;
  binding: ImageBinding;
  fit: "cover" | "contain" | "fill";
  cornerRadius: number;
  stroke?: string;
  strokeWidth?: number;
  /** Clip to a circle instead of a (rounded) rectangle. (legacy – prefer clipShape) */
  circle?: boolean;
  clipShape?: ClipShape;
  /** Colour of the default diamond mark drawn when a logo binding has no logo. */
  placeholderColor?: string;
}

export interface QrElement extends BaseElement {
  type: "qr";
  fill: string;
  background: string;
}

export interface RectElement extends BaseElement {
  type: "rect";
  fill: string;
  /** Optional second colour → linear gradient fill → gradient. */
  gradient?: string;
  gradientAngle?: number;
  stroke?: string;
  strokeWidth?: number;
  cornerRadius: number;
}

export interface EllipseElement extends BaseElement {
  type: "ellipse";
  fill: string;
  stroke?: string;
  strokeWidth?: number;
}

export interface LineElement extends BaseElement {
  type: "line";
  stroke: string;
  strokeWidth: number;
  dash?: boolean;
}

export interface IconElement extends BaseElement {
  type: "icon";
  icon: string;
  color: string;
  strokeWidth: number;
}

/** Free-form vector shape (waves, polygons…). `data` is SVG path data in a
 *  pathWidth × pathHeight coordinate space, scaled to the element box. */
export interface PathElement extends BaseElement {
  type: "path";
  data: string;
  pathWidth: number;
  pathHeight: number;
  fill: string;
  gradient?: string;
  gradientAngle?: number;
  stroke?: string;
  strokeWidth?: number;
}

export interface BarcodeElement extends BaseElement {
  type: "barcode";
  /** Value template, usually "{{employeeCode}}". */
  value: string;
  color: string;
  background: string;
  showText?: boolean;
}

export type CardElement =
  | TextElement
  | ImageElement
  | QrElement
  | RectElement
  | EllipseElement
  | LineElement
  | IconElement
  | PathElement
  | BarcodeElement;

export interface CardBackground {
  color: string;
  imageUrl?: string;
  imageFit: "cover" | "contain" | "fill";
  /** Show uploaded template image only as a tracing guide (not exported). */
  imageAsGuide?: boolean;
  borderColor: string;
  borderWidth: number;
  borderRadius: number;
}

export interface CardSide {
  background: CardBackground;
  elements: CardElement[];
}

export interface CardDesign {
  version: 1;
  width: number; // design px
  height: number; // design px
  front: CardSide;
  back: CardSide;
}

export type SideKey = "front" | "back";

/** Data used to fill placeholders when rendering a card. */
export interface CardData {
  fields: Record<string, string>;
  photoUrl?: string | null;
  logoUrl?: string | null;
  signatureUrl?: string | null;
  stampUrl?: string | null;
  qrValue?: string | null;
}
