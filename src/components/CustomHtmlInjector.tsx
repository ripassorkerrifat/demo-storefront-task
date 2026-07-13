"use client";

import { useEffect } from "react";

export default function CustomHtmlInjector({ html, isHead = false }: { html: string, isHead?: boolean }) {
  useEffect(() => {
    if (!html) return;

    const container = document.createElement("div");
    container.innerHTML = html;

    const scripts = container.querySelectorAll("script");

    scripts.forEach((oldScript) => {
      const newScript = document.createElement("script");

      Array.from(oldScript.attributes).forEach((attr) => {
        newScript.setAttribute(attr.name, attr.value);
      });

      newScript.textContent = oldScript.textContent;

      if (isHead === true) {
        document.head.appendChild(newScript);
      } else {
        document.body.appendChild(newScript);
      }
    });
  }, [html]);

  return null;
}