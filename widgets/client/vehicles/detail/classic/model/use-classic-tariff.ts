"use client";

import { useState } from "react";
import type { ClassicTariff } from "./classic.types";

export function useClassicTariff(initial: ClassicTariff = "minute") {
  return useState<ClassicTariff>(initial);
}
