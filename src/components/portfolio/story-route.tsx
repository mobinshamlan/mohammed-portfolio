import type { ReactNode } from "react";

type StopKind = "home" | "stop" | "end";

/**
 * One stop on the road. The marker sits on the road; the words stay short:
 * when it was, where it was, and a line or two about it.
 * On wide screens stops take turns above and below the road.
 */
export function RoadStop({
  id,
  kind = "stop",
  side,
  when,
  place,
  art,
  children,
}: {
  id?: string;
  kind?: StopKind;
  side: "up" | "down";
  when: string;
  place: string;
  art?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <li id={id} className="vb-road-stop" data-kind={kind} data-side={side}>
      <span className="vb-road-pin" aria-hidden="true" />
      <div className="vb-road-text">
        <h3 className="vb-road-place">{place}</h3>
        <p className="vb-road-when">{when}</p>
        {children}
      </div>
      {art ? <div className="vb-road-art">{art}</div> : null}
    </li>
  );
}
