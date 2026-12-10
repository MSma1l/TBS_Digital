"use client";

import type { ServiceStageKind } from "@/lib/redesign/copy/services";
import { BoardStage } from "./BoardStage";
import { ChatStage } from "./ChatStage";
import { FlowStage } from "./FlowStage";
import { MvpStage } from "./MvpStage";
import { ShopStage } from "./ShopStage";

/** The hero illustration of a service page, picked by the page's stage kind. */
export function ServiceStage({ kind, label }: { kind: ServiceStageKind; label: string }) {
  switch (kind) {
    case "mvp":
      return <MvpStage label={label} />;
    case "shop":
      return <ShopStage label={label} />;
    case "flow":
      return <FlowStage label={label} />;
    case "chat":
      return <ChatStage label={label} />;
    case "board":
      return <BoardStage label={label} />;
  }
}
