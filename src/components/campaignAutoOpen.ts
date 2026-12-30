export const CAMPAIGN_DAY1_HINT = "Akt I wartet: Triff deine Wahl unten rechts unter „Kampagne“.";

export function shouldAutoOpenCampaign({ day, pendingAct, blocked, lastKey, key }: {
  day: number;
  pendingAct: number | null | undefined;
  blocked: boolean;
  lastKey: string | null;
  key: string;
}): boolean {
  return day >= 2 && pendingAct != null && !blocked && lastKey !== key;
}
