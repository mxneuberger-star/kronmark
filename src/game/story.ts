import { isWorld } from "./worldMap";
import { chiefOf } from "./parties";
import { applyStory, storyShift, canAffordStory, getCampaignState, type Game, type HeroLook, type StoryEffect } from "./engine";
import { RES_LABEL, UNITS, type ResKey } from "./content";
import { SEKTOR_MUENSTER_RELAIS_SCENE as BUNKER, type DialogueChoice } from "./rpg/dialogueEngine";

/**
 * Erzählte Szenen des Feldzugs. Grundlage ist die Lore von Max; ihre offenen Rätsel bleiben offen.
 * Regeln: Jede Wahl hat Folgen, die der Knopf vorher nennt. Spätere Szenen greifen frühere Entscheidungen auf.
 * Alles entsteht aus dem Spielstand, ohne Zufall und ohne Uhr.
 */
export type SpeakerId = "miners" | "scout" | "varek" | "keeper" | "calder" | "voss" | "hero" | "max" | "dorn" | "relay";

export interface Speaker { name: string; title: string; look?: HeroLook; faction?: string }

export const SPEAKERS: Record<SpeakerId, Speaker> = {
  miners: { name: "Die Bergleute", title: "Belegschaft deiner ersten Mine", look: { armor: "#5b4a38", cloak: "#3f3a35", helm: "ohne" } },
  scout: { name: "Der Späher", title: "Trägt Calders Eisenmarke", look: { armor: "#4a4d52", cloak: "#33302e", helm: "kapuze" }, faction: "ironpact" },
  varek: { name: "Varek", title: "Gildenkrämer, Hanse der Dampfkarawanen", look: { armor: "#7a5a2c", cloak: "#8a5a1e", helm: "kapuze" }, faction: "crown" },
  keeper: { name: "Der Siegelwächter", title: "Zirkel der hermetischen Archive", look: { armor: "#4b4f63", cloak: "#2f2a52", helm: "kapuze" }, faction: "ironpact" },
  calder: { name: "Fürst Calder", title: "Archont des Kesselthrons", look: { armor: "#2e2f33", cloak: "#5a1414", helm: "krone" }, faction: "ash" },
  voss: { name: "Klara „Kabel“ Voss", title: "Datenhehlerin des Cyber-Syndikats", look: { armor: "#27424a", cloak: "#1b2430", helm: "kapuze" }, faction: "wild" },
  hero: { name: "", title: "" },
  max: { name: "Max", title: "Eiserner Kommandant", look: { armor: "#3f434a", cloak: "#3a2a20", helm: "ohne" }, faction: "crown" },
  dorn: { name: "Beichtvater Albrecht Dorn", title: "Sanktions-Kommissar der Inquisition", look: { armor: "#1e1c1e", cloak: "#7a1d12", helm: "vollhelm" }, faction: "ash" },
  relay: { name: "Prinzipalmarkt-Relais", title: "Automatische Durchsage" },
};

export interface StoryChoice {
  id: string;
  text: string;
  fx: StoryEffect;
  /** Was danach geschieht. Steht im Dialog und in der Chronik. */
  reply: string;
  /** Die Wahl führt in den spielbaren Bunker. */
  opensBunker?: boolean;
}

export interface StoryScene {
  id: string;
  speaker: SpeakerId;
  title: string;
  /** Frühester Tag. */
  day: number;
  when: (g: Game) => boolean;
  text: (g: Game) => string;
  choices: (g: Game) => StoryChoice[];
}

/** Zwischen zwei Szenen liegen mindestens so viele Tage. */
export const STORY_GAP_DAYS = 2;
/** So lange dauert es, bis eine Entscheidung zurückkommt. */
const ECHO_DAYS = 6;

const pick = (g: Game, scene: string) => g.story?.picks[scene];
const act = (g: Game, n: 1 | 2 | 3) => getCampaignState(g).choices[n];
const men = (army: { count: number }[]) => army.reduce((n, s) => n + s.count, 0);

export const BUNKER_SCENE_ID = "bunker";
export type BunkerOutcome = "bunker_secured_ironcrown" | "syndicate_pact_sealed" | "inquisition_purge_ambush" | "blackbox_psionic_breach";

/** Was der Ausgang im Bunker oben in der Mark bewirkt. */
export const BUNKER_OUTCOMES: Record<BunkerOutcome, { speaker: SpeakerId; title: string; text: string; fx: StoryEffect }> = {
  bunker_secured_ironcrown: {
    speaker: "max", title: "Das Relais sendet für dich",
    text: "Eine Stunde später spuckt der tote Altar Zahlen aus: Wege, Wachen, Kohlenlager. Das Relais unter dem Dom sieht Calders Lager von oben.",
    fx: { scout: true, xp: 80 },
  },
  syndicate_pact_sealed: {
    speaker: "voss", title: "Das Syndikat zahlt",
    text: "Drei Nächte später stehen Kisten ohne Absender vor deinem Tor. Obenauf liegt ein Zettel: „Das Licht bleibt an. K.“",
    fx: { res: { gold: 500, crystal: 1 } },
  },
  inquisition_purge_ambush: {
    speaker: "max", title: "Dorns Waffen gehören dir",
    text: "Über den Westfalen-Korridor kommt ein Wagen voller Piken mit Inquisitionssiegel. Die Männer, die sie trugen, haben den Dienstherrn gewechselt.",
    fx: { units: { id: "pike", count: 5 } },
  },
  blackbox_psionic_breach: {
    speaker: "max", title: "Die Box spricht weiter",
    text: "Der Kommandant schickt dir Splitter aus der Box und eine Warnung: Nicht nachts ans Ohr halten. Deine Schmiede tun es trotzdem.",
    fx: { res: { crystal: 2, gems: 1 }, order: -4 },
  },
};

export const STORY_SCENES: StoryScene[] = [
  {
    id: "mine_wages", speaker: "miners", title: "Drei Wochen ohne Lohn", day: 2,
    when: (g) => g.mines.some((m) => m.owner === 0 && !m.lordHold),
    text: () => "Seit drei Wochen hat uns keiner bezahlt. Der Letzte, der diese Mine wollte, kam mit Peitschen. Du kommst mit einem Banner. Was ist der Unterschied?",
    choices: () => [
      { id: "pay", text: "„Der Unterschied ist, dass ich zahle.“", fx: { res: { gold: -150 }, order: 8 }, reply: "Noch vor Sonnenaufgang rollen die Loren. Einer der Alten beißt auf die Münze, bevor er sie einsteckt." },
      { id: "take", text: "„Der Krieg zahlt später. Die Lohnkasse kommt mit.“", fx: { res: { gold: 200 }, order: -6 }, reply: "Niemand widerspricht. Sie merken sich nur dein Gesicht." },
    ],
  },
  {
    id: "prisoner", speaker: "scout", title: "Einer lebt noch", day: 3,
    when: (g) => (g.combatSeq ?? 0) > 0 && Boolean(g.lord?.alive),
    text: () => "Am Rand des Schlachtfelds finden deine Leute einen Verwundeten mit Calders Eisenmarke. Er hat euch beobachtet. „Zwei Nächte im Regen, um zu zählen, wie viele ihr seid. Macht es kurz. Bei Calder wäre es schon vorbei.“",
    choices: () => [
      { id: "free", text: "Verbinden und laufen lassen.", fx: { order: 5 }, reply: "Er humpelt nach Osten und dreht sich zweimal um, als warte er auf den Pfeil. Es kommt keiner." },
      { id: "question", text: "Ausfragen, bis er den Weg zum Lager zeichnet.", fx: { scout: true, order: -3 }, reply: "Die Karte ist gut. Auf dem Blatt ist mehr Blut als Tinte." },
      { id: "enlist", text: "„Nimm eine Pike. Bei mir wirst du satt.“", fx: { units: { id: "pike", count: 2 } }, reply: "Er bringt einen zweiten mit, der sich im Graben versteckt hatte. Satt klingt für beide nach einem guten Plan." },
    ],
  },
  {
    // Kündigt den Funkruf an: Die Mark hat eine zweite Schicht, und jemand trägt ein Stück davon vorbei.
    id: "courier", speaker: "varek", title: "Der Kurier mit der Kiste", day: 4,
    when: (g) => g.day < 12,
    text: () => "Ein Kurier der Eisenkrone will ein frisches Pferd. Er trägt eine schwarze Kiste, die brummt, und fragt nach der alten Bahntrasse nach Westen. Nach Münster, sagt er. Ich habe gelacht. Er nicht. Die Stadt stehe noch, sagt er, nur wohne man dort jetzt unter der Erde, bei elektrischem Licht. Was soll ich ihm geben?",
    choices: () => [
      { id: "horse", text: "„Das beste Pferd. Schreib es auf meine Rechnung.“", fx: { res: { gold: -100 }, guild: 10 }, reply: "Er reitet noch in derselben Nacht. Ein Fährmann schwört später, die Kiste habe lauter gebrummt, je weiter sie nach Westen kam." },
      { id: "look", text: "„Halt ihn auf. Ich will die Kiste sehen.“", fx: { xp: 50 }, reply: "Kein Schloss, keine Naht. Auf dem Boden steht in Buchstaben, die keine Hand geschrieben hat: RELAIS MÜNSTER, DOM. Er nimmt sie dir ab wie ein schlafendes Kind und geht zu Fuß nach Westen." },
    ],
  },
  {
    id: "act1_echo", speaker: "varek", title: "Die Rechnung der Hanse", day: 5,
    when: (g) => act(g, 1) === "iron_confiscation",
    text: () => "Vierzig Kisten. So viel haben deine Soldaten aus unseren Lagern getragen, und einer hat sogar quittiert. Mit einem Kreuz. Die Hanse vergisst nichts, aber sie lässt mit sich rechnen.",
    choices: () => [
      { id: "settle", text: "„Schreib zweihundert Gold gut, und wir sind quitt.“", fx: { res: { gold: -200 }, guild: 18 }, reply: "Varek streicht eine Zeile aus dem Buch. Die anderen lässt er stehen." },
      { id: "refuse", text: "„Der Krieg hat quittiert.“ Den Wagen gleich mit abladen.", fx: { res: { wood: 3, ore: 2 }, guild: -12 }, reply: "Er steigt ab, damit ihr abladen könnt. Seine Laterne nimmt er mit und löscht sie." },
    ],
  },
  {
    id: "act1_echo", speaker: "keeper", title: "Was im Archiv lag", day: 5,
    when: (g) => act(g, 1) === "hermetic_pact",
    text: () => "Euer Gold hat drei Türen geöffnet, die seit dem Fall verschlossen waren. Hinter der zweiten lagen Schlachtpläne. Hinter der dritten hörten wir Atem und haben sie wieder geschlossen. Was sollen wir mit den Plänen tun?",
    choices: () => [
      { id: "study", text: "„Lies sie meinen Hauptleuten vor. Die ganze Nacht.“", fx: { xp: 80 }, reply: "Bei Morgengrauen kennen deine Leute vier neue Arten, eine Linie zu halten. Nach der dritten Tür fragt keiner." },
      { id: "sell", text: "„Verkauft die Abschriften an die Meistbietenden.“", fx: { res: { gold: 300 }, keepers: -10 }, reply: "Der Wächter verneigt sich eine Spur zu tief. Das Gold kommt pünktlich." },
    ],
  },
  {
    id: "calder_letter", speaker: "calder", title: "Ein Brief mit warmem Siegel", day: 8,
    when: (g) => Boolean(g.lord?.alive),
    text: (g) => `Ich führe Buch, ${chiefOf(g.players[0]).name}. In meiner Spalte stehen ${men(g.lord?.army ?? [])} Mann, in deiner ${men(g.players[0].hero.army)}. Seit ein paar Nächten rauscht der alte Altar auf dem Hügel, und meine Priester hören Zahlen darin, die nicht von hier sind. Komm und knie, solange das Eisen noch mit uns beiden redet.`,
    choices: (g) => [
      { id: "defy", text: "„Schreib mich als offene Schuld ein.“", fx: { xp: 60 }, reply: `Der Bote reitet mit deiner Antwort. Am Lagerfeuer sprechen sie den Satz schon nach. ${chiefOf(g.players[0]).name} hört es und sagt nichts.` },
      { id: "read_aloud", text: "Den Brief auf dem Marktplatz verlesen lassen.", fx: { order: 6 }, reply: "Zuerst ist es still. Dann lacht eine alte Frau, und danach hat Calder in dieser Stadt ein wenig Schrecken verloren." },
    ],
  },
  {
    id: "mine_echo", speaker: "miners", title: "Die Mine erinnert sich", day: 2 + ECHO_DAYS,
    when: (g) => pick(g, "mine_wages") != null,
    text: (g) => pick(g, "mine_wages") === "pay"
      ? "Wir haben eine Ader gefunden, die in keinem Buch steht. Der Steiger wollte sie verschweigen. Wir haben ihn daran erinnert, wer die Löhne zahlt."
      : "Heute Nacht ist der untere Stollen vollgelaufen. Ein Unglück, sagt der Steiger. Die Pumpe hat jemand sehr ordentlich zerlegt und die Schrauben der Größe nach hingelegt.",
    choices: (g) => pick(g, "mine_wages") === "pay"
      ? [
          { id: "share", text: "„Dann teilen wir.“", fx: { res: { ore: 2 }, order: 4 }, reply: "Zwei Wagen für das Heer, einer für das Dorf. An diesem Abend wird im Schacht gesungen." },
          { id: "all", text: "„Gut gemacht. Alles ans Heer.“", fx: { res: { ore: 4 } }, reply: "Sie laden auf. Gesungen wird nicht, aber es fehlt auch keine Schraube." },
        ]
      : [
          { id: "amends", text: "Den alten Lohn doch noch zahlen.", fx: { res: { gold: -200 }, order: 8 }, reply: "Am nächsten Morgen läuft die Pumpe wieder. Die Schrauben haben ja der Größe nach gelegen." },
          { id: "guards", text: "Wachen an den Schacht stellen.", fx: { res: { ore: 2 }, order: -5 }, reply: "Das Erz kommt. Die Wachen berichten, dass unten niemand mehr spricht, wenn sie vorbeigehen." },
        ],
  },
  {
    id: "prisoner_echo", speaker: "scout", title: "Der Mann mit der Eisenmarke", day: 3 + ECHO_DAYS,
    // Zwei der drei Fassungen handeln davon, was Calder gerade tut.
    when: (g) => pick(g, "prisoner") === "free" || (pick(g, "prisoner") != null && Boolean(g.lord?.alive)),
    text: (g) => {
      const p = pick(g, "prisoner");
      if (p === "free") return "„Du erinnerst dich nicht an mich. Ich mich an dich.“ Der Späher steht am Tor, hinter ihm Männer mit Bögen. „Ich habe erzählt, dass ihr Verwundete verbindet. Drei haben gelacht. Die hier nicht.“";
      if (p === "question") return "Auf einem Meilenstein vor der Stadt liegt eine Eisenmarke, darunter ein Zettel in ordentlicher Schrift: „Er hat euch den Weg gezeichnet. Ich habe ihn umbauen lassen. C.“";
      return "Der Späher, dem du eine Pike gegeben hast, weckt dich vor der Wache. „Calders Leute graben unter dem Westwall. Ich weiß es, weil ich es ihnen beigebracht habe.“";
    },
    choices: (g) => {
      const p = pick(g, "prisoner");
      if (p === "free") return [
        { id: "welcome", text: "„Dann stellt euch zu den anderen ans Feuer.“", fx: { units: { id: "bow", count: 4 } }, reply: "Sie rücken zusammen. Einer reicht den Neuen die Schüssel, ohne aufzusehen." },
        { id: "send_home", text: "„Geht heim und erzählt es weiter.“", fx: { order: 10 }, reply: "Eine Woche später kennt jedes Dorf die Geschichte. In manchen Fassungen bist du zwei Köpfe größer." },
      ];
      if (p === "question") return [
        { id: "bury", text: "Die Marke begraben lassen.", fx: { order: 5 }, reply: "Es kommen mehr Leute als erwartet. Keiner sagt, für wen." },
        { id: "keep", text: "Die Marke einstecken. „Das ist nun eine persönliche Sache.“", fx: { xp: 60 }, reply: "Das Eisen ist leichter, als es aussieht." },
      ];
      return [
        { id: "trap", text: "„Lass sie graben. Wir warten am anderen Ende.“", fx: { xp: 90 }, reply: "Der Tunnel ist gut gebaut. Es wäre schade gewesen, ihn einstürzen zu lassen, bevor alle drin waren." },
        { id: "seal", text: "Den Gang sofort zuschütten und den Wall verstärken.", fx: { defense: 1 }, reply: "Der Wall steht danach besser als zuvor. Der Späher prüft jeden Stein zweimal." },
      ];
    },
  },
  {
    id: "radio_call", speaker: "voss", title: "Der tote Altar spricht", day: 12,
    when: () => true,
    text: () => "Hundert Jahre lang hat der Altar auf dem Hügel geschwiegen, dann hat er wochenlang gerauscht. Heute Nacht spricht er. „…hört da oben jemand? Hier ist Münster, zwei Stockwerke unter dem Dom. Ich habe einen von euren Leuten hier. Kommandant Max, laut Akte vermisst seit dem Aschegrat. Er lebt. Er zielt gerade auf mich. Bleibt in der Leitung, dann hört ihr, wie es ausgeht.“",
    choices: () => [
      { id: "listen", text: "In der Leitung bleiben. (Du spielst Max)", fx: {}, opensBunker: true, reply: "Das Rauschen wird zu Regen. Irgendwo frisst sich ein Schneidbrenner durch Stahl." },
      { id: "silence", text: "Den Altar abschalten und die Spule ausbauen.", fx: { res: { crystal: 1 } }, reply: "Die Stimme bricht mitten im Wort ab. Die Spule ist noch warm." },
    ],
  },
  {
    id: "act2_echo", speaker: "keeper", title: "Das leere Gefäß", day: 15,
    when: (g) => act(g, 2) === "relic_dissection",
    text: () => "Ihr habt es also aufgeschnitten. Wir haben es bis in die Archive gehört. Was in den Tiegeln übrig blieb, schlägt noch, obwohl nichts mehr darin ist. Gebt uns den Rest, oder benutzt ihn schnell.",
    choices: () => [
      { id: "give", text: "„Nehmt ihn mit und fragt nicht nach dem Preis.“", fx: { keepers: 15, order: 4 }, reply: "Sechs Wächter tragen eine Kiste, die einer allein heben könnte." },
      { id: "forge", text: "„Schmelzt ihn in meine Klinge.“", fx: { attack: 1, order: -5 }, reply: "Die Klinge wird gut. Der Schmied will sie danach nicht mehr anfassen." },
    ],
  },
  {
    id: "act2_echo", speaker: "keeper", title: "Der Anker hält", day: 15,
    when: (g) => act(g, 2) === "seal_anchoring",
    text: () => "Das Gefäß liegt still in euren Grundmauern. Seither schlafen die Kinder der Stadt durch. Manche reden im Schlaf, alle dasselbe Wort. Wir schreiben es auf und sprechen es nicht aus.",
    choices: () => [
      { id: "watch", text: "„Lasst zwei Wächter bei den Kindern.“", fx: { order: 6, keepers: 8 }, reply: "Nach drei Nächten kennt die ganze Straße die beiden beim Namen." },
      { id: "learn", text: "„Zeigt mir, was ihr aufgeschrieben habt.“", fx: { xp: 90 }, reply: "Es ist kurz. Du verstehst nichts und kannst es trotzdem nicht vergessen." },
    ],
  },
  {
    id: "familiar_face", speaker: "varek", title: "Ein bekanntes Gesicht", day: 18,
    when: (g) => pick(g, BUNKER_SCENE_ID) != null,
    text: () => "Unter uns Händlern geht etwas um. Einer zieht mit einem Karren durch die Mark, verkauft ordentliche Ware und sieht aus wie der vermisste Kommandant auf den alten Anwerbeplakaten. Fragt man ihn, sagt er: „Ich kriege das öfter zu hören.“ Die Hanse würde dafür bezahlen, es genauer zu wissen.",
    choices: () => [
      { id: "tell", text: "„Schreib auf, was ihr über ihn hört. Teilen wir es.“", fx: { guild: 10, xp: 30 }, reply: "Varek schreibt. Am Ende steht mehr auf der Seite als vorher, und nichts davon passt zusammen." },
      { id: "shrug", text: "„Der Kommandant sitzt in Münster. Mehr weiß ich nicht.“", fx: { res: { gold: 120 } }, reply: "„Auch das ist eine Auskunft“, sagt Varek und zahlt sie." },
    ],
  },
  {
    id: "calder_offer", speaker: "calder", title: "Das Angebot des Buchhalters", day: 20,
    when: (g) => Boolean(g.lord?.alive),
    text: (g) => `Reden wir wie Kaufleute. ${g.day} Tage, und du stehst noch. Das kostet mich mehr, als du wert bist. Achthundert Gold, und du siehst eine Nacht lang weg, wenn meine Wagen durch deine Dörfer fahren. Frag nicht, was sie laden.`,
    choices: (g) => [
      { id: "refuse", text: "„Meine Dörfer stehen nicht in deinem Buch.“", fx: { xp: 120, order: 4 }, reply: "Calder antwortet mit einer leeren Seite. Seine Wagen nehmen den langen Weg." },
      ...(g.oaths?.includes("archon_silence") ? [] : [
        { id: "accept", text: "Das Gold nehmen und die Fensterläden schließen lassen.", fx: { res: { gold: 800 }, order: -15 }, reply: "Am Morgen fehlen in zwei Dörfern die Glocken. Das Gold ist vollständig, bis auf die letzte Münze." } satisfies StoryChoice,
      ]),
    ],
  },
  {
    id: "act3_echo", speaker: "keeper", title: "Nach dem Opfer", day: 28,
    when: (g) => act(g, 3) === "pleroma_sacrifice",
    text: () => "Der Riss hat genommen, was ihr ihm gabt, und sich geschlossen. Manche von uns nennen das Gnade. Ich habe hineingesehen. Es war eher, als hätte jemand satt den Teller weggeschoben.",
    choices: () => [
      { id: "stand", text: "„Dann soll es beim nächsten Mal hungrig bleiben.“", fx: { xp: 120 }, reply: "Zum ersten Mal siehst du einen Siegelwächter lächeln. Es steht ihm nicht." },
      { id: "mourn", text: "Die Namen der Gefallenen verlesen lassen.", fx: { order: 10 }, reply: "Es dauert bis Mitternacht. Keiner geht vorher." },
    ],
  },
  {
    id: "act3_echo", speaker: "varek", title: "Der Preis des Geleits", day: 28,
    when: (g) => act(g, 3) === "archon_tribute",
    text: () => "Die Wagen fahren wieder. Vorn die Geleitreiter, hinten unsere Leute, und keiner spricht mit dem anderen. Der Orden grüßt uns nicht mehr. Aber das Korn kommt an. Was sage ich denen, die fragen, wem ihr da Tribut zahlt?",
    choices: () => [
      { id: "truth", text: "„Die Wahrheit. Sie sollen wissen, was es kostet.“", fx: { order: 6, guild: 8 }, reply: "Sie nehmen es besser auf als gedacht. Hungern kannten sie schon." },
      { id: "business", text: "„Dass die Hanse gut daran verdient.“", fx: { res: { gold: 350 }, guild: -8 }, reply: "Varek legt den Anteil auf den Tisch und zählt ihn nicht nach. Das hat er noch nie getan." },
    ],
  },
  {
    id: "last_eve", speaker: "hero", title: "Vor dem letzten Marsch", day: 34,
    when: (g) => Boolean(g.lord?.alive),
    text: (g) => {
      const p = [
        pick(g, "calder_offer") === "accept" ? "Einige am Feuer wissen von den Glocken und sehen dich nicht an." : "",
        pick(g, "prisoner_echo") === "welcome" ? "Die Überläufer sitzen längst zwischen den anderen." : "",
        pick(g, "mine_wages") === "pay" ? "Die Bergleute haben Brot geschickt." : pick(g, "mine_wages") === "take" ? "Von der Mine kam nichts, auch kein Gruß." : "",
      ].filter(Boolean).join(" ");
      return `${men(g.players[0].hero.army)} Mann, ein Feuer, kein Mond. ${p} Morgen kann es zu Ende gehen. Sie warten darauf, dass du etwas sagst.`.replace(/ {2,}/g, " ");
    },
    choices: () => [
      { id: "home", text: "„Wer morgen steht, geht danach nach Hause.“", fx: { order: 10 }, reply: "Keiner jubelt. Aber die Riemen werden an diesem Abend sorgfältiger geflickt als sonst." },
      { id: "iron", text: "„Morgen lernt Calder zählen. Rückwärts.“", fx: { attack: 1 }, reply: "Erst lacht einer, dann alle. Es klingt nicht fröhlich, aber es klingt laut." },
      { id: "silence", text: "Nichts sagen und die erste Wache übernehmen.", fx: { defense: 1 }, reply: "Gegen Morgen setzt sich einer neben dich, dann noch einer. Als es hell wird, sitzt das halbe Lager dort." },
    ],
  },
];

/** Ein anderes Fenster verlangt gerade eine Antwort. */
const interrupted = (g: Game) => Boolean(g.event || g.activeMapEvent || g.activeCrisisEvent || g.activeMerchantId || g.offer != null || g.lastCombatSummary);

/** Szene, die jetzt erzählt werden soll. Null, solange etwas anderes eine Antwort verlangt. */
export function pendingStory(g: Game): StoryScene | null {
  if (!(g.solo || g.coop) || g.turn !== 0 || g.mode !== "map" || g.winner != null) return null;
  if (interrupted(g)) return null;
  if (getCampaignState(g).pendingAct != null || g.towns.some((t) => t.lordHold && (t.owner === 0 || g.coop))) return null;
  if (g.story && g.day - g.story.lastDay < STORY_GAP_DAYS) return null;
  if (g.resolvedCrisisEvents?.at(-1)?.endsWith(`@${g.day}`)) return null;
  return STORY_SCENES.find((s) => g.day >= s.day && pick(g, s.id) == null && s.when(g)) ?? null;
}

/** Der Funkruf wurde angenommen, der Bunker aber noch nicht zu Ende gespielt. */
export function bunkerPending(g: Game): boolean {
  return g.turn === 0 && g.mode === "map" && g.winner == null && !interrupted(g) && pick(g, "radio_call") === "listen" && pick(g, BUNKER_SCENE_ID) == null;
}

export function chooseStory(g: Game, sceneId: string, choiceId: string): Game {
  const scene = pendingStory(g);
  const choice = scene?.id === sceneId ? scene.choices(g).find((c) => c.id === choiceId) : undefined;
  return scene && choice ? applyStory(g, scene.id, choice.id, choice.fx, `${scene.title}. ${choice.reply}`) : g;
}

export function finishBunker(g: Game, outcome: string): Game {
  const end = BUNKER_OUTCOMES[outcome as BunkerOutcome];
  return end && bunkerPending(g) ? applyStory(g, BUNKER_SCENE_ID, outcome, end.fx, `${end.title}. ${end.text}`) : g;
}

export interface StoryChip { label: string; tone: "good" | "bad" | "gold" }

/** Folgen einer Wahl in Worten, aus den Daten, die `applyStory` anwendet. Nennt nur, was in diesem Spielstand wirklich ankommt. */
export function storyChips(g: Game, fx: StoryEffect): StoryChip[] {
  const chips: StoryChip[] = [];
  const add = (n: number | undefined, what: string) => {
    if (n) chips.push({ label: `${n > 0 ? "+" : "−"}${Math.abs(n)} ${what}`, tone: n > 0 ? "good" : "bad" });
  };
  for (const [k, v] of Object.entries(fx.res ?? {}) as [ResKey, number][]) add(v, RES_LABEL[k]);
  const real = storyShift(g, fx), [low, high] = real.order;
  if (low === high) add(low, "Ordnung in deinen Städten");
  else chips.push({ label: `Je nach Stadt ${low < 0 ? `−${-low} bis −${-high}` : `+${low} bis +${high}`} Ordnung`, tone: high > 0 ? "good" : "bad" });
  if (fx.order && low === 0 && high === 0) chips.push({ label: `Ordnung ist schon am ${fx.order > 0 ? "Höchstwert" : "Tiefstwert"}`, tone: "gold" });
  if (fx.units) add(fx.units.count, UNITS[fx.units.id].name);
  add(fx.attack, "Angriff");
  add(fx.defense, "Verteidigung");
  add(fx.xp, "Erfahrung");
  add(fx.mp, "Marsch");
  add(real.guild, "Ruf bei der Hanse");
  add(real.keepers, "Ruf bei den Siegelwächtern");
  if (fx.scout) chips.push({ label: "Zeigt die Gegend um Calders Lager", tone: "good" });
  return chips;
}

export interface BunkerRow { lead: string; chips: StoryChip[] }

/** Was eine Wahl im Bunker auslöst: die Folgen des Ausgangs, zu dem sie direkt führt, sonst dass weitergeredet wird. */
export function bunkerRows(g: Game, choice: DialogueChoice): BunkerRow[] {
  const row = (when: string, nodeId: string): BunkerRow => {
    const tag = BUNKER.nodes[nodeId]?.outcomeTag as BunkerOutcome | undefined;
    return tag ? { lead: `${when}Das Gespräch endet, Folgen:`, chips: storyChips(g, BUNKER_OUTCOMES[tag].fx) } : { lead: `${when}Das Gespräch geht weiter.`, chips: [] };
  };
  return choice.skillCheck ? [row("Gelingt: ", choice.nextNodeId), row("Misslingt: ", choice.failNodeId ?? choice.nextNodeId)] : [row("", choice.nextNodeId)];
}

/** Wo sich eine Rufänderung nachsehen lässt. Null, wenn die Wahl keinen Ruf bewegt. */
export const reputationNote = (fx: StoryEffect): string | null => (fx.guild || fx.keepers ? "Deinen Ruf siehst du unter „Reich“, dann „Weltlage und Ruf“ (Taste D)." : null);

export function storyBlocked(g: Game, choice: StoryChoice): string | null {
  return canAffordStory(g, choice.fx) ? null : "Dafür reicht die Kasse nicht.";
}

/** Nachwort im Siegbild: erzählt nur, was in dieser Partie wirklich gewählt wurde. */
export function epilogue(g: Game): string[] {
  if (!(g.solo || g.coop) || g.winner == null) return [];
  const won = g.coop ? g.coopOutcome === "victory" : g.winner === 0;
  const name = chiefOf(g.players[0]).name;
  const out: string[] = [];
  const tell = (scene: string, lines: Record<string, string>) => {
    const line = lines[pick(g, scene) ?? ""];
    if (line) out.push(line);
  };
  out.push(won
    ? `Nach ${g.day} Tagen ${isWorld(g) ? "weht ein Banner über den großen Städten der Mark" : "weht über der Mark nur noch ein Banner"}. ${name} ${g.coop ? "und das verbündete Haus haben" : "hat"} überlebt, was andere eine Prophezeiung nannten.`
    : `Nach ${g.day} Tagen ist das Banner gefallen. ${name} räumt das Feld, damit morgen noch jemand da ist, der es wieder aufhebt.`);
  tell("mine_wages", {
    pay: "In der ersten Mine hängt eine angebissene Münze über dem Eingang. Die Bergleute grüßen sie, wenn sie einfahren.",
    take: "Die Bergleute der ersten Mine haben ihre Lohnkasse nie zurückbekommen. Sie führen ein eigenes Buch darüber.",
  });
  tell("prisoner", {
    free: "Der Späher, den du laufen ließest, erzählt die Geschichte bis heute. Sie wird jedes Jahr ein wenig länger.",
    question: "Der Späher, der dir den Weg zeichnete, hat kein Grab. Seine Karte hängt in der Halle, und keiner weiß, von wem sie ist.",
    enlist: "Der Späher trägt seine Pike noch. Satt geworden ist er, sagt er, nur ruhig schlafen könne er nicht.",
  });
  tell(BUNKER_SCENE_ID, {
    bunker_secured_ironcrown: "Unter dem Dom von Münster sendet ein Relais. Jede Nacht um drei meldet der Kommandant, dass nichts zu melden sei, und fragt nach Kaffee.",
    syndicate_pact_sealed: "In Münster brennt ein Licht am Kanal. Wer den richtigen Namen nennt, bekommt Einlass und eine Rechnung.",
    inquisition_purge_ambush: "Beichtvater Dorn hat seinen Bericht geschrieben. Er hat vierzig Seiten, und dein Name steht auf jeder.",
    blackbox_psionic_breach: "Unter dem Dom von Münster schläft es noch. Jemand bezahlt weiter den Strom.",
  });
  tell("calder_offer", {
    accept: "Zwei Dörfer läuten nicht mehr. In den Büchern der Stadt stehen achthundert Gold ohne Herkunft.",
    refuse: "Calders Angebot liegt gerahmt im Rathaus, mit deiner Antwort darunter.",
  });
  const last = act(g, 3) ?? act(g, 2);
  if (last === "pleroma_sacrifice") out.push("Der geschlossene Riss blieb geschlossen. Was auf der anderen Seite war, hat niemand gefragt.");
  else if (last === "archon_tribute") out.push("Die Karawanen fahren, und der Tribut wird weiter gezahlt. Der Empfänger hat nie unterschrieben.");
  else if (last === "relic_dissection") out.push("Aus den Tiegeln kommt nachts noch ein Schlag, alle elf Atemzüge.");
  else if (last === "seal_anchoring") out.push("In den Grundmauern der Stadt liegt das Gefäß und hält still.");
  out.push(won ? "Unter der Schlacke taktet die Maschine weiter." : "Unter der Schlacke taktet die Maschine weiter. Sie hat schon viele Banner gezählt.");
  return out;
}
