import { supportCall } from "../support/client";
import type { TipInput } from "./contracts";
export const sendPreparationTip = (input: TipInput) => supportCall<{ id: string; status: "published" }>("/api/preparation/tips", "POST", input);
