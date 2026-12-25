import { useEffect, useRef } from "react";
import { proSection } from "../suite-pro/pro";
import { startPro } from "../suite-pro/pro-client";

const HTML = { __html: proSection("sienna") };

export function ProSection() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => startPro(ref.current!), []);
  return <div ref={ref} dangerouslySetInnerHTML={HTML} />;
}
