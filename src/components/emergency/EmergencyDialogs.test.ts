// @vitest-environment jsdom

import React, { StrictMode, act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EmergencyDialerGate } from "./EmergencyDialerGate";
import { EmergencySignsModal } from "./EmergencySignsModal";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function installDialogPolyfill() {
  const proto = HTMLDialogElement.prototype as HTMLDialogElement & {
    __patchedForTest?: boolean;
  };
  if (proto.__patchedForTest) return;
  proto.__patchedForTest = true;

  Object.defineProperty(proto, "open", {
    configurable: true,
    get(this: HTMLDialogElement) {
      return this.hasAttribute("open");
    },
    set(this: HTMLDialogElement, value: boolean) {
      if (value) this.setAttribute("open", "");
      else this.removeAttribute("open");
    },
  });

  proto.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };

  // Match the HTML spec: dialog.close() clears `open` synchronously and queues an async `close` event.
  proto.close = function close(this: HTMLDialogElement) {
    this.removeAttribute("open");
    queueMicrotask(() => {
      this.dispatchEvent(new Event("close"));
    });
  };
}

describe("Emergency dialogs lifecycle (<dialog> self-close regression)", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    installDialogPolyfill();
    if (!window.matchMedia) {
      Object.defineProperty(window, "matchMedia", {
        writable: true,
        value: vi.fn().mockImplementation(() => ({
          matches: false,
          media: "",
          onchange: null,
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
          addListener: vi.fn(),
          removeListener: vi.fn(),
          dispatchEvent: vi.fn(),
        })),
      });
    }
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(async () => {
    await act(async () => {
      root.unmount();
    });
    container.remove();
    document.body.innerHTML = "";
  });

  it("keeps EmergencyDialerGate open under StrictMode and unstable onOpenChange re-renders", async () => {
    const onOpenChange = vi.fn();

    await act(async () => {
      root.render(
        React.createElement(
          StrictMode,
          null,
          React.createElement(EmergencyDialerGate, {
            open: true,
            onOpenChange: (next) => onOpenChange(next),
          }),
        ),
      );
      await Promise.resolve();
    });

    const dialog = document.body.querySelector("dialog");
    expect(dialog).not.toBeNull();
    expect(dialog?.open).toBe(true);
    expect(onOpenChange).not.toHaveBeenCalled();

    // Parent re-renders with a brand-new callback reference while dialog stays open.
    await act(async () => {
      root.render(
        React.createElement(
          StrictMode,
          null,
          React.createElement(EmergencyDialerGate, {
            open: true,
            onOpenChange: (next) => onOpenChange(next),
          }),
        ),
      );
      await Promise.resolve();
    });

    expect(dialog?.open).toBe(true);
    expect(onOpenChange).not.toHaveBeenCalled();

    // Genuine user close notifies parent.
    await act(async () => {
      dialog?.close();
      await Promise.resolve();
    });

    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("keeps EmergencySignsModal open under StrictMode and unstable onOpenChange re-renders", async () => {
    const onOpenChange = vi.fn();

    await act(async () => {
      root.render(
        React.createElement(
          StrictMode,
          null,
          React.createElement(EmergencySignsModal, {
            open: true,
            onOpenChange: (next) => onOpenChange(next),
          }),
        ),
      );
      await Promise.resolve();
    });

    const dialog = document.body.querySelector("dialog");
    expect(dialog).not.toBeNull();
    expect(dialog?.open).toBe(true);
    expect(onOpenChange).not.toHaveBeenCalled();

    await act(async () => {
      root.render(
        React.createElement(
          StrictMode,
          null,
          React.createElement(EmergencySignsModal, {
            open: true,
            onOpenChange: (next) => onOpenChange(next),
          }),
        ),
      );
      await Promise.resolve();
    });

    expect(dialog?.open).toBe(true);
    expect(onOpenChange).not.toHaveBeenCalled();

    await act(async () => {
      dialog?.close();
      await Promise.resolve();
    });

    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
