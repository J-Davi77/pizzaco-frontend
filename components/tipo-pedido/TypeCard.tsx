"use client";

import Image from "next/image";
import Link from "next/link";
import { setOrderType } from "@/lib/cart/store";
import type { OrderType } from "@/lib/types";

type TypeCardProps = {
  href: string;
  title: string;
  imageSrc: string;
  orderType: OrderType;
};

export function TypeCard({ href, title, imageSrc, orderType }: TypeCardProps) {
  return (
    <Link
      href={href}
      className="choice-card"
      onClick={() => setOrderType(orderType)}
    >
      <span className="choice-card__title">{title}</span>
      <Image
        src={imageSrc}
        alt=""
        aria-hidden="true"
        width={400}
        height={400}
        className="choice-card__image"
      />
    </Link>
  );
}
