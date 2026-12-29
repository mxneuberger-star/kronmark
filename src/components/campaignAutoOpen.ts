export const CAMPAIGN_DAY1_HINT = "Akt I wartet – deine Wahl liegt in der Chronik.";

export function shouldAutoOpenCampaign({ day, pendingAct, blocked, lastKey, key }: {
  day: number;
  pendingAct: number | null | undefined;
  blocked: boolean;
  lastKey: string | null;
  key: string;
}): boolean {
  return day >= 2 && pendingAct != null && !blocked && lastKey !== key;
}
