/**
 * Content-pack registry. To add a chapter:
 *   1. copy `example-chapter.json` to `my-chapter.json` in this folder
 *   2. give it a new "id" (26 or higher) and edit the content
 *   3. import it below, add it to PACKS, and rebuild
 *
 *   import myChapter from "./my-chapter.json";
 *   export const PACKS = [myChapter] as unknown as JsonChapter[];
 */
import type { JsonChapter } from "./loader";

export const PACKS: JsonChapter[] = [];
