import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect } from "vitest";

const IGNORED_VALUE_ATTRS = new Set(["id", "for", "aria-controls", "aria-labelledby"]);

/** Parse an HTML string and return a normalised, comparable serialisation. */
const normalise = (root: Element): string => {
  const walk = (node: Node, depth: number): string[] => {
    if (node.nodeType === Node.COMMENT_NODE) return [];
    if (node.nodeType === Node.TEXT_NODE) {
      const text = (node.textContent ?? "").replace(/\s+/g, " ").trim();
      return text ? [`${"  ".repeat(depth)}"${text}"`] : [];
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return [];
    const el = node as Element;
    const attrs = [...el.attributes]
      .map((a) =>
        IGNORED_VALUE_ATTRS.has(a.name)
          ? a.name
          : `${a.name}="${a.value.replace(/\s+/g, " ").trim()}"`,
      )
      .sort()
      .join(" ");
    const open = `${"  ".repeat(depth)}<${el.localName}${attrs ? ` ${attrs}` : ""}>`;
    return [open, ...[...el.childNodes].flatMap((c) => walk(c, depth + 1))];
  };
  return [...root.childNodes].flatMap((c) => walk(c, 0)).join("\n");
};

const fromHtml = (html: string, selector?: string) => {
  const holder = document.createElement("div");
  holder.innerHTML = html;
  return selector ? holder.querySelector(selector) : holder;
};

/**
 * Compare `container` with the DOM the Solid package rendered for the same
 * props (tests/fixtures/<fixtureName>.html). With a selector, both sides
 * compare only the first element matching it.
 */
export function expectSameDom(
  fixtureName: string,
  container: HTMLElement,
  selector?: string,
): void {
  const expected = fromHtml(
    readFileSync(join(import.meta.dirname, "fixtures", `${fixtureName}.html`), "utf8"),
    selector,
  );
  const actual = selector ? container.querySelector(selector) : container;
  if (!expected || !actual) {
    throw new Error(`No element matches "${selector}" in the ${expected ? "React" : "Solid fixture"} DOM`);
  }
  expect(normalise(actual)).toBe(normalise(expected));
}
