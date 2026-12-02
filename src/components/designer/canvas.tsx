"use client";

import { useEffect, useRef, useState } from "react";
import type Konva from "konva";
import { Group, Image as KImage, Layer, Line, Rect, Stage, Transformer } from "react-konva";
import { buildElementContent, fitImage, loadImage } from "@/lib/card/render";
import { shapeClip } from "@/lib/card/shapes";
import type { CardData, CardElement, CardSide } from "@/lib/card/types";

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

/** Draws an element with the same code path as the exporter (WYSIWYG). */
function ElementContent({ el, data, rawText }: { el: CardElement; data: CardData; rawText: boolean }) {
  const ref = useRef<Konva.Group>(null);
  useEffect(() => {
    let alive = true;
    buildElementContent(el, data, { placeholders: true, rawText }).then((node) => {
      const g = ref.current;
      if (!alive || !g) return;
      g.destroyChildren();
      if (node) g.add(node as Konva.Shape);
      g.getLayer()?.batchDraw();
    });
    return () => {
      alive = false;
    };
  }, [el, data, rawText]);
  return <Group ref={ref} listening={false} />;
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
  const square = selected?.type === "qr" || selected?.type === "icon";

  function handleDragMove(e: Konva.KonvaEventObject<DragEvent>, el: CardElement) {
    const node = e.target;
    let x = node.x();
    let y = node.y();
    const g = { v: false, h: false };
    if (snap) {
      if (Math.abs(x + el.width / 2 - width / 2) < SNAP) {
        x = width / 2 - el.width / 2;
        g.v = true;
      }
      if (Math.abs(y + el.height / 2 - height / 2) < SNAP) {
        y = height / 2 - el.height / 2;
        g.h = true;
      }
      if (Math.abs(x) < SNAP) x = 0;
      if (Math.abs(y) < SNAP) y = 0;
      if (Math.abs(x + el.width - width) < SNAP) x = width - el.width;
      if (Math.abs(y + el.height - height) < SNAP) y = height - el.height;
      node.position({ x, y });
    }
    if (g.v !== guides.v || g.h !== guides.h) setGuides(g);
  }

  const deselect = (e: Konva.KonvaEventObject<Event>) => {
    if (e.target === e.target.getStage() || e.target.name() === "bg") onSelect(null);
  };

  return (
    <Stage ref={stageRef} width={width * scale} height={height * scale} scaleX={scale} scaleY={scale} onMouseDown={deselect} onTouchStart={deselect}>
      <Layer>
        <Group clipFunc={bg.borderRadius ? (shapeClip("rect", width, height, bg.borderRadius) as never) : undefined}>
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
                  (patch as { fontSize: number }).fontSize = Math.max(6, Math.round(el.fontSize * sy));
                }
                onChange(el.id, patch);
              }}
            >
              {/* full-box hit area so the whole element is clickable / draggable */}
              <Rect
                width={el.type === "line" ? Math.max(el.width, 1) : el.width}
                height={el.type === "line" ? Math.max(Math.abs(el.height), 24) : el.height}
                y={el.type === "line" && Math.abs(el.height) < 24 ? -12 : 0}
                fill="transparent"
              />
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
          keepRatio={square}
          enabledAnchors={square ? ["top-left", "top-right", "bottom-left", "bottom-right"] : undefined}
          anchorSize={10}
          borderStroke="#2563eb"
          anchorStroke="#2563eb"
          rotationSnaps={[0, 90, 180, 270]}
          boundBoxFunc={(oldBox, newBox) => (Math.abs(newBox.width) < 4 || (selected?.type !== "line" && Math.abs(newBox.height) < 4) ? oldBox : newBox)}
        />
      </Layer>
    </Stage>
  );
}
