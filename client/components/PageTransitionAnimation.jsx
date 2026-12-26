"use client";

import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useIsPresent } from "motion/react";
import { useContext, useState } from "react";
import { LayoutRouterContext } from "next/dist/shared/lib/app-router-context.shared-runtime";

function FrozenRouter({ children }) {
  const cont = useContext(LayoutRouterContext);
  const present = useIsPresent();
  const [frozen, setFrozen] = useState(cont);

  if (present && frozen !== cont) setFrozen(cont);
  return (
    <LayoutRouterContext.Provider value={frozen}>
      {children}
    </LayoutRouterContext.Provider>
  );
}

export default function PageTransitionAnimation({ children }) {
  const pathName = usePathname();
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={pathName}
        initial={{ opacity: 0, x: -100 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 100 }}
        transition={{ duration: 0.67 }}
      >
        <FrozenRouter>{children}</FrozenRouter>
      </motion.div>
    </AnimatePresence>
  );
}
