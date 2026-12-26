import test from "node:test";
import { generateFoundation } from "../docs/scripts/generate-foundation.mjs";

test("foundation docs data matches token, color, and icon sources", () => {
  generateFoundation(true);
});
