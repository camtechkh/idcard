"use client";

import { useEffect, useRef, useState } from "react";
import type Konva from "konva";
import { Ellipse, Group, Image as KImage, Layer, Line, Rect, Stage, Text, Transformer } from "react-konva";
import { iconDataUrl } from "@/lib/icons";
import { fitImage, loadImage, qrDataUrl, resolveImageUrl, roundedClip, textProps } from "@/lib/card/render";
import type { CardData, CardElement, CardSide, ImageElement } from "@/lib/card/types";

function useImage(url: string | null | undefined) {
  const [loaded, setLoaded] = useState<{ url: string; img: HTMLImageElement | null } | null>(null);
  useEffect(() => {
    let alive = true;
    if (url) loadImage(url).then((img) => alive && setLoaded({ url, img }));
    return () => {
      alive = false;
    };
  }, [url]);
  return url && loaded?.url === url ? loaded.img : null;
}

function useQr(value: string | null | undefined, dark: string, light: string) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    if (value) qrDataUrl(value, dark, light).then((u) => alive && setUrl(u));
    return () => {
      alive = false;
    };
  }, [value, dark, light]);
  return useImage(url);
}

function ImageContent({ el, data }: { el: ImageElement; data: CardData }) {
  const img = useImage(resolveImageUrl(el, data));
  const sw = el.strokeWidth && el.stroke ? el.strokeWidth : 0;
  return (
    <>
      <Group clipFunc={roundedClip(el.width, el.height, el.cornerRadius, el.circle) as never}>
        {img ? (
          <KImage image={img} {...fitImage(img, el.width, el.height, el.fit)} />
        ) : (
          <>
            <Rect width={el.width} height={el.height} fill="#e2e8f0" />
            <Text
              width={el.width}
              height={el.height}
              align="center"
              verticalAlign="middle"
              text={el.binding === "photo" ? "រូបថត\nPHOTO" : el.binding === "logo" ? "LOGO" : "IMAGE"}
              fontSize={Math.max(14, Math.min(el.width, el.height) / 7)}
              fill="#64748b"
              fontFamily="Kantumruy Pro"
            />
          </>
        )}
      </Group>
      {sw > 0 &&
        (el.circle ? (
          <Ellipse x={el.width / 2} y={el.height / 2} radiusX={el.width / 2 - sw / 2} radiusY={el.height / 2 - sw / 2} stroke={el.stroke} strokeWidth={sw} listening={false} />
        ) : (
          <Rect x={sw / 2} y={sw / 2} width={el.width - sw} height={el.height - sw} cornerRadius={el.cornerRadius} stroke={el.stroke} strokeWidth={sw} listening={false} />
        ))}
    </>
  );
}

function IconContent({ el }: { el: Extract<CardElement, { type: "icon" }> }) {
  const img = useImage(iconDataUrl(el.icon, el.color, el.strokeWidth));
  return img ? <KImage image={img} width={el.width} height={el.height} /> : null;
}

function QrContent({ el, data }: { el: Extract<CardElement, { type: "qr" }>; data: CardData }) {
  const img = useQr(data.qrValue ?? "https://example.com", el.fill, el.background);
  return img ? <KImage image={img} width={el.width} height={el.height} /> : <Rect width={el.width} height={el.height} fill="#e2e8f0" />;
}

function ElementContent({ el, data, rawText }: { el: CardElement; data: CardData; rawText: boolean }) {
  switch (el.type) {
    case "text": {
      const p = textProps(el, data);
      return <Text {...p} text={rawText ? el.text : p.text} fontSize={rawText ? el.fontSize : p.fontSize} />;
    }
    case "rect":
      return <Rect width={el.width} height={el.height} fill={el.fill} stroke={el.strokeWidth ? el.stroke : undefined} strokeWidth={el.strokeWidth || 0} cornerRadius={el.cornerRadius} />;
    case "ellipse":
      return <Ellipse x={el.width / 2} y={el.height / 2} radiusX={el.width / 2} radiusY={el.height / 2} fill={el.fill} stroke={el.strokeWidth ? el.stroke : undefined} strokeWidth={el.strokeWidth || 0} />;
    case "line":
      return <Line points={[0, 0, el.width, el.height]} stroke={el.stroke} strokeWidth={el.strokeWidth} dash={el.dash ? [el.strokeWidth * 3, el.strokeWidth * 2] : undefined} lineCap="round" hitStrokeWidth={24} />;
    case "icon":
      return <IconContent el={el} />;
    case "qr":
      return <QrContent el={el} data={data} />;
    case "image":
      return <ImageContent el={el} data={data} />;
  }
}

export interface CanvasProps {
  side: CardSide;
  width: number;
  height: number;
  scale: number;
  data: CardData;
  rawText: boolean;
  selectedId: string | null;
  snap: boolean;
  onSelect: (id: string | null) => void;
  onChange: (id: string, patch: Partial<CardElement>) => void;
}

export function DesignCanvas({ side, width, height, scale, data, rawText, selectedId, snap, onSelect, onChange }: CanvasProps) {
  const stageRef = useRef<Konva.Stage>(null);
  const trRef = useRef<Konva.Transformer>(null);
  const [guides, setGuides] = useState<{ v: boolean; h: boolean }>({ v: false, h: false });
  const bgImg = useImage(side.background.imageUrl);
  const selected = side.elements.find((e) => e.id === selectedId);

  useEffect(() => {
    const tr = trRef.current;
    const stage = stageRef.current;
    if (!tr || !stage) return;
    const node = selected && !selected.locked && !selected.hidden ? stage.findOne(`#${selected.id}`) : null;
    tr.nodes(node ? [node] : []);
    tr.getLayer()?.batchDraw();
  }, [selected, side.elements]);

  const bg = side.background;
  const SNAP = 10;

  function handleDragMove(e: Konva.KonvaEventObject<DragEvent>, el: CardElement) {
    const node = e.target;
    let x = node.x();
    let y = node.y();
    const cx = x + el.width / 2;
    const cy = y + el.height / 2;
    const g = { v: false, h: false };
    if (snap) {
      if (Math.abs(cx - width / 2) < SNAP) { x = width / 2 - el.width / 2; g.v = true; }
      if (Math.abs(cy - height / 2) < SNAP) { y = height / 2 - el.height / 2; g.h = true; }
      if (Math.abs(x) < SNAP) x = 0;
      if (Math.abs(y) < SNAP) y = 0;
      if (Math.abs(x + el.width - width) < SNAP) x = width - el.width;
      if (Math.abs(y + el.height - height) < SNAP) y = height - el.height;
      node.position({ x, y });
    }
    if (g.v !== guides.v || g.h !== guides.h) setGuides(g);
  }

  return (
    <Stage
      ref={stageRef}
      width={width * scale}
      height={height * scale}
      scaleX={scale}
      scaleY={scale}
      onMouseDown={(e) => {
        if (e.target === e.target.getStage() || e.target.name() === "bg") onSelect(null);
      }}
      onTouchStart={(e) => {
        if (e.target === e.target.getStage() || e.target.name() === "bg") onSelect(null);
      }}
    >
      <Layer>
        <Group clipFunc={bg.borderRadius ? (roundedClip(width, height, bg.borderRadius) as never) : undefined}>
          <Rect name="bg" width={width} height={height} fill={bg.color} />
          {bgImg && <KImage name="bg" image={bgImg} opacity={bg.imageAsGuide ? 0.5 : 1} {...fitImage(bgImg, width, height, bg.imageFit)} />}
          {side.elements.map((el) => (
            <Group
              key={el.id}
              id={el.id}
              x={el.x}
              y={el.y}
              rotation={el.rotation}
              opacity={el.opacity}
              visible={!el.hidden}
              draggable={!el.locked}
              onMouseDown={() => onSelect(el.id)}
              onTap={() => onSelect(el.id)}
              onDragMove={(e) => handleDragMove(e, el)}
              onDragEnd={(e) => {
                setGuides({ v: false, h: false });
                onChange(el.id, { x: Math.round(e.target.x()), y: Math.round(e.target.y()) });
              }}
              onTransformEnd={(e) => {
                const n = e.target;
                const sx = n.scaleX();
                const sy = n.scaleY();
                n.scale({ x: 1, y: 1 });
                const patch: Partial<CardElement> = {
                  x: Math.round(n.x()),
                  y: Math.round(n.y()),
                  rotation: Math.round(n.rotation() * 10) / 10,
                  width: Math.max(4, Math.round(el.width * sx)),
                  height: el.type === "line" ? Math.round(el.height * sy) : Math.max(4, Math.round(el.height * sy)),
                };
                if (el.type === "text" && Math.abs(sx - sy) < 0.01 && Math.abs(sx - 1) > 0.01) {
                  // corner drag with ratio kept → scale the font too
                  (patch as { fontSize: number }).fontSize = Math.max(6, Math.round(el.fontSize * sy));
                }
                onChange(el.id, patch);
              }}
            >
              {/* full-box hit area so empty parts of text/images stay clickable */}
              {el.type !== "line" && <Rect width={el.width} height={el.height} fill="transparent" />}
              <ElementContent el={el} data={data} rawText={rawText} />
            </Group>
          ))}
          {bg.borderWidth > 0 && (
            <Rect
              x={bg.borderWidth / 2}
              y={bg.borderWidth / 2}
              width={width - bg.borderWidth}
              height={height - bg.borderWidth}
              stroke={bg.borderColor}
              strokeWidth={bg.borderWidth}
              cornerRadius={bg.borderRadius}
              listening={false}
            />
          )}
        </Group>
        {guides.v && <Line points={[width / 2, 0, width / 2, height]} stroke="#ec4899" strokeWidth={2 / scale} dash={[8, 6]} listening={false} />}
        {guides.h && <Line points={[0, height / 2, width, height / 2]} stroke="#ec4899" strokeWidth={2 / scale} dash={[8, 6]} listening={false} />}
        <Transformer
          ref={trRef}
          rotateEnabled
          keepRatio={selected?.type === "qr" || selected?.type === "icon"}
          enabledAnchors={
            selected?.type === "qr" || selected?.type === "icon"
              ? ["top-left", "top-right", "bottom-left", "bottom-right"]
              : undefined
          }
          anchorSize={10}
          borderStroke="#2563eb"
          anchorStroke="#2563eb"
          rotationSnaps={[0, 90, 180, 270]}
          boundBoxFunc={(oldBox, newBox) =>
            Math.abs(newBox.width) < 4 || (selected?.type !== "line" && Math.abs(newBox.height) < 4) ? oldBox : newBox
          }
        />
      </Layer>
    </Stage>
  );
}
