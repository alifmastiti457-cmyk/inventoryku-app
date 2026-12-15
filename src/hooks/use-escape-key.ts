import { useEffect } from "react";

export const useEscapeKey = (aktif: boolean, onEscape: () => void): void => {
  useEffect(() => {
    if (!aktif) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onEscape();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [aktif, onEscape]);
};
