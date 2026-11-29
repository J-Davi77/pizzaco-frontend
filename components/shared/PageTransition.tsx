"use client";

import { motion } from "motion/react";

export default function PageTransition({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <motion.main
            initial={{ opacity: 0}}
            animate={{ opacity: 1}}
            transition={{
                duration: 0.45,
                ease: "easeOut",
            }}
        >
            {children}
        </motion.main>
    );
}
