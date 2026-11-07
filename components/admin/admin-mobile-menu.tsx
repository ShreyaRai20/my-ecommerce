"use client";

import { Store } from "lucide-react";
import { MobileMenu } from "../common/mobile-menu";
import { adminLinks } from "./admin-links";

const links = [...adminLinks, { href: "/", label: "View store", icon: Store }];

export function AdminMobileMenu() {
    return <MobileMenu links={links} />;
}