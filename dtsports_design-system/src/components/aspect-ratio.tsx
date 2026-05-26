"use client";

import * as AspectRatioPrimitive from "@radix-ui/react-aspect-ratio";

/**
 * AspectRatio — locks a region to a given ratio without layout shift.
 *
 *   <AspectRatio ratio={16 / 9}>
 *     <iframe src={…} className="h-full w-full" />
 *   </AspectRatio>
 *
 * Common ratios:
 *   - 16/9   video
 *   - 4/3    older video / photos
 *   - 1/1    square
 *   - 21/9   ultrawide / banner
 */
export const AspectRatio = AspectRatioPrimitive.Root;
