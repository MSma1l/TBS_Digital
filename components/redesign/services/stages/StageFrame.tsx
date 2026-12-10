"use client";

import { useRef, type ReactNode, type RefObject } from "react";
import type { ServiceStageKind } from "@/lib/redesign/copy/services";
import { useStageFit } from "./runtime";

/**
 * The hero's illustrated stage: `.svc-stage` (rounded, dotted, scaled to its column) holding a
 * fixed-size `.scene` canvas. The whole drawing is one image to assistive tech: the stage is
 * `role="img"` with the page's description, its contents are `aria-hidden`.
 */
export function StageFrame({
  kind,
  label,
  sceneRef,
  sceneClassName,
  children,
}: {
  kind: ServiceStageKind;
  label: string;
  sceneRef: RefObject<HTMLDivElement | null>;
  sceneClassName?: string;
  children: ReactNode;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  useStageFit(stageRef, sceneRef);
  return (
    <div
      ref={stageRef}
      className={`svc-stage svc-stage--${kind} reveal reveal-d1`}
      role="img"
      aria-label={label}
      data-testid="service-stage"
      data-stage={kind}
    >
      <div aria-hidden="true">
        <div ref={sceneRef} className={sceneClassName ? `scene ${sceneClassName}` : "scene"} data-scene={kind}>
          {children}
        </div>
      </div>
    </div>
  );
}
