import { vi } from "vitest";

// Fix for TypeError: The "event" argument must be an instance of Event.
// This happens when there's a mismatch between the global Event and JSDOM's Event.
if (typeof window !== "undefined") {
  global.Event = window.Event;
  global.MouseEvent = window.MouseEvent;
  global.KeyboardEvent = window.KeyboardEvent;
  global.FocusEvent = window.FocusEvent;
  global.CustomEvent = window.CustomEvent;
  global.Node = window.Node;
  global.Element = window.Element;
  global.HTMLElement = window.HTMLElement;
}

// Global mock for mqtt to prevent uncaught exceptions during module evaluation
vi.mock("mqtt", () => ({
  default: {
    connect: vi.fn().mockReturnValue({
      on: vi.fn(),
      publish: vi.fn(),
      subscribe: vi.fn(),
      end: vi.fn(),
    }),
  },
  connect: vi.fn().mockReturnValue({
    on: vi.fn(),
    publish: vi.fn(),
    subscribe: vi.fn(),
    end: vi.fn(),
  }),
}));

import "@testing-library/jest-dom";

