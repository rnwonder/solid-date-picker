import { describe, expect, test } from "vitest";
import RnPortal from "../src/rnPortal";
import { mount } from "./helpers";

const noop = () => {};

describe("RnPortal", () => {
  test("takes className like other React components", () => {
    mount(
      <RnPortal isShown setIsShown={noop} className="my-portal">
        <span id="portal-child" />
      </RnPortal>,
    );
    const child = document.getElementById("portal-child")!;
    expect(child.closest(".my-portal")).not.toBe(null);
  });

  test("still accepts the old class prop", () => {
    mount(
      <RnPortal isShown setIsShown={noop} class="old-portal">
        <span id="portal-child-old" />
      </RnPortal>,
    );
    const child = document.getElementById("portal-child-old")!;
    expect(child.closest(".old-portal")).not.toBe(null);
  });
});
