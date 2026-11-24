import Image from "next/image";
import {
  LeavesDecoration,
  TomatoesDecoration,
} from "./Decorations";

export function MenuHeader() {
  return (
    <header className="menu-header">
      <TomatoesDecoration />
      <LeavesDecoration />
      <Image
        src="/images/logo.svg"
        alt="Pizza&Co"
        width={1200}
        height={500}
        priority
        className="menu-logo"
      />
    </header>
  );
}
