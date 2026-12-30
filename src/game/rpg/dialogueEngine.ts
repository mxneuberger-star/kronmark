/**
 * Projekt Kronmark — Stufe 2: Deterministische BG3/Divinity-Dialog-Engine
 * Pure Functions, Seeded PRNG (kein Math.random()), transparente Skill-Check-Aufschluesselung.
 * Enthaelt die Beispielszene „Sektor Muenster: Prinzipalmarkt-Relais / St.-Paulus-Dom-Bunker“ mit Held Max.
 */

import {
  SKILL_GOVERNING_ATTRIBUTE,
  type CanonicalFactionId,
  type CanonicalZoneId,
  type CharacterSheet,
  type CoreAttributeKey,
  type FactionReputationMap,
  type SkillKey,
} from "./characterCreator.ts";
import { HERO_MAX_PORTRAIT_PATH } from "../world/heroMax.ts";

export interface DialogueSpeaker {
  readonly id: string;
  readonly name: string;
  readonly title: string;
  readonly factionId: CanonicalFactionId;
  readonly portrait?: string;
}

export type DialogueCondition =
  | { readonly type: "flag_set"; readonly flag: string }
  | { readonly type: "flag_unset"; readonly flag: string }
  | { readonly type: "min_reputation"; readonly factionId: CanonicalFactionId; readonly value: number }
  | { readonly type: "max_reputation"; readonly factionId: CanonicalFactionId; readonly value: number }
  | { readonly type: "min_attribute"; readonly attribute: CoreAttributeKey; readonly value: number }
  | { readonly type: "min_skill"; readonly skill: SkillKey; readonly value: number }
  | { readonly type: "has_tag"; readonly tag: string }
  | { readonly type: "has_item"; readonly itemId: string };

export interface SkillCheckSpec {
  readonly id: string;
  readonly label: string;
  readonly skill?: SkillKey;
  readonly attribute?: CoreAttributeKey;
  readonly dc: number;
  readonly advantageTag?: string;
  readonly disadvantageTag?: string;
  readonly autoPassTag?: string;
}

export interface SkillCheckBreakdown {
  readonly checkId: string;
  readonly label: string;
  readonly dc: number;
  readonly rollMode: "normal" | "advantage" | "disadvantage" | "auto_pass";
  readonly rawRolls: readonly number[];
  readonly selectedRoll: number;
  readonly attributeKey?: CoreAttributeKey;
  readonly attributeBonus: number;
  readonly skillKey?: SkillKey;
  readonly skillBonus: number;
  readonly total: number;
  readonly passed: boolean;
  readonly margin: number;
  readonly seedSalt: string;
}

export type DialogueEffect =
  | { readonly type: "set_flag"; readonly flag: string }
  | { readonly type: "clear_flag"; readonly flag: string }
  | { readonly type: "adjust_reputation"; readonly factionId: CanonicalFactionId; readonly delta: number }
  | { readonly type: "grant_item"; readonly itemId: string }
  | { readonly type: "remove_item"; readonly itemId: string }
  | { readonly type: "start_quest"; readonly questId: string; readonly stage: string }
  | { readonly type: "advance_quest"; readonly questId: string; readonly stage: string }
  | { readonly type: "modify_hp"; readonly delta: number };

export interface DialogueChoice {
  readonly id: string;
  readonly text: string;
  readonly toneTag?: "tactical" | "blunt" | "cynical" | "occult" | "syndicate" | "pragmatic";
  readonly conditions?: readonly DialogueCondition[];
  readonly skillCheck?: SkillCheckSpec;
  readonly nextNodeId: string;
  readonly failNodeId?: string;
  readonly effects?: readonly DialogueEffect[];
  readonly failEffects?: readonly DialogueEffect[];
  readonly onceOnly?: boolean;
}

export interface DialogueNode {
  readonly id: string;
  readonly speakerId: string;
  readonly locationTag: string;
  readonly stageDirection: string;
  readonly text: string;
  readonly onEnterEffects?: readonly DialogueEffect[];
  readonly choices: readonly DialogueChoice[];
  readonly isTerminal?: boolean;
  readonly outcomeTag?: string;
}

export interface DialogueScene {
  readonly id: string;
  readonly title: string;
  readonly zoneId: CanonicalZoneId;
  readonly defaultSeed: string;
  readonly startNodeId: string;
  readonly speakers: Readonly<Record<string, DialogueSpeaker>>;
  readonly nodes: Readonly<Record<string, DialogueNode>>;
}

export interface DialogueHistoryEntry {
  readonly stepIndex: number;
  readonly fromNodeId: string;
  readonly choiceId: string;
  readonly choiceText: string;
  readonly toNodeId: string;
  readonly checkResult?: SkillCheckBreakdown;
  readonly appliedEffects: readonly DialogueEffect[];
}

export interface DialogueState {
  readonly sceneId: string;
  readonly currentNodeId: string;
  readonly seed: string;
  readonly stepIndex: number;
  readonly actor: CharacterSheet;
  readonly currentHp: number;
  readonly flags: readonly string[];
  readonly reputation: FactionReputationMap;
  readonly inventory: readonly string[];
  readonly quests: Readonly<Record<string, string>>;
  readonly visitedNodeIds: readonly string[];
  readonly consumedChoiceIds: readonly string[];
  readonly history: readonly DialogueHistoryEntry[];
  readonly ended: boolean;
  readonly outcomeTag?: string;
}

export interface EvaluatedChoice {
  readonly choice: DialogueChoice;
  readonly available: boolean;
  readonly lockReasons: readonly string[];
  readonly checkPreview?: {
    readonly label: string;
    readonly dc: number;
    readonly totalBonus: number;
    readonly rollMode: "normal" | "advantage" | "disadvantage" | "auto_pass";
  };
}

export interface AdvanceDialogueResult {
  readonly state: DialogueState;
  readonly checkResult?: SkillCheckBreakdown;
  readonly appliedEffects: readonly DialogueEffect[];
  readonly transitionedTo: string;
}

// ---------------------------------------------------------------------------
// Deterministischer PRNG (FNV-1a + SplitMix32) — 0 % Math.random()
// ---------------------------------------------------------------------------

function hashString32(input: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

function splitMix32(seed: number): number {
  let z = (seed + 0x9e3779b9) >>> 0;
  z = Math.imul(z ^ (z >>> 16), 0x85ebca6b) >>> 0;
  z = Math.imul(z ^ (z >>> 13), 0xc2b2ae35) >>> 0;
  return (z ^ (z >>> 16)) >>> 0;
}

export function deterministicD20(seed: string, salt: string): number {
  const mixed = splitMix32(hashString32(`${seed}::${salt}`));
  return (mixed % 20) + 1;
}

// ---------------------------------------------------------------------------
// Reine Zustands- & Bedingungsfunktionen
// ---------------------------------------------------------------------------

function applyEffectsPure(
  state: DialogueState,
  effects: readonly DialogueEffect[] | undefined
): { next: DialogueState; applied: readonly DialogueEffect[] } {
  if (!effects || effects.length === 0) {
    return { next: state, applied: [] };
  }

  const flagSet = new Set(state.flags);
  const repMutable: Record<CanonicalFactionId, number> = { ...state.reputation };
  const invList = [...state.inventory];
  const questMap: Record<string, string> = { ...state.quests };
  let hp = state.currentHp;

  for (const eff of effects) {
    switch (eff.type) {
      case "set_flag":
        flagSet.add(eff.flag);
        break;
      case "clear_flag":
        flagSet.delete(eff.flag);
        break;
      case "adjust_reputation":
        repMutable[eff.factionId] = Math.max(-100, Math.min(100, repMutable[eff.factionId] + eff.delta));
        break;
      case "grant_item":
        if (!invList.includes(eff.itemId)) invList.push(eff.itemId);
        break;
      case "remove_item": {
        const idx = invList.indexOf(eff.itemId);
        if (idx >= 0) invList.splice(idx, 1);
        break;
      }
      case "start_quest":
      case "advance_quest":
        questMap[eff.questId] = eff.stage;
        break;
      case "modify_hp":
        hp = Math.max(1, Math.min(state.actor.derived.maxHp, hp + eff.delta));
        break;
    }
  }

  return {
    next: {
      ...state,
      currentHp: hp,
      flags: [...flagSet].sort(),
      reputation: repMutable,
      inventory: invList,
      quests: questMap,
    },
    applied: effects,
  };
}

export function createDialogueState(
  scene: DialogueScene,
  actor: CharacterSheet,
  options?: {
    readonly seed?: string;
    readonly initialFlags?: readonly string[];
    readonly extraItems?: readonly string[];
  }
): DialogueState {
  const startNode = scene.nodes[scene.startNodeId];
  if (!startNode) {
    throw new Error(`Startknoten '${scene.startNodeId}' existiert in Szene '${scene.id}' nicht.`);
  }

  const baseState: DialogueState = {
    sceneId: scene.id,
    currentNodeId: startNode.id,
    seed: options?.seed ?? scene.defaultSeed,
    stepIndex: 0,
    actor,
    currentHp: actor.derived.maxHp,
    flags: [...new Set(options?.initialFlags ?? [])].sort(),
    reputation: { ...actor.reputation },
    inventory: [...new Set([...actor.startingItems, ...(options?.extraItems ?? [])])],
    quests: {},
    visitedNodeIds: [startNode.id],
    consumedChoiceIds: [],
    history: [],
    ended: Boolean(startNode.isTerminal),
    outcomeTag: startNode.outcomeTag,
  };

  return applyEffectsPure(baseState, startNode.onEnterEffects).next;
}

export function evaluateConditions(
  conditions: readonly DialogueCondition[] | undefined,
  state: DialogueState
): { readonly met: boolean; readonly reasons: readonly string[] } {
  if (!conditions || conditions.length === 0) {
    return { met: true, reasons: [] };
  }

  const reasons: string[] = [];
  for (const cond of conditions) {
    switch (cond.type) {
      case "flag_set":
        if (!state.flags.includes(cond.flag)) reasons.push(`Flag '${cond.flag}' fehlt`);
        break;
      case "flag_unset":
        if (state.flags.includes(cond.flag)) reasons.push(`Flag '${cond.flag}' bereits gesetzt`);
        break;
      case "min_reputation":
        if (state.reputation[cond.factionId] < cond.value) {
          reasons.push(`Ruf bei ${cond.factionId} < ${cond.value}`);
        }
        break;
      case "max_reputation":
        if (state.reputation[cond.factionId] > cond.value) {
          reasons.push(`Ruf bei ${cond.factionId} > ${cond.value}`);
        }
        break;
      case "min_attribute":
        if (state.actor.attributes[cond.attribute] < cond.value) {
          reasons.push(`Attribut ${cond.attribute} < ${cond.value}`);
        }
        break;
      case "min_skill":
        if (state.actor.skills[cond.skill] < cond.value) {
          reasons.push(`Fertigkeit ${cond.skill} < ${cond.value}`);
        }
        break;
      case "has_tag":
        if (!state.actor.tags.includes(cond.tag)) reasons.push(`Tag '${cond.tag}' fehlt`);
        break;
      case "has_item":
        if (!state.inventory.includes(cond.itemId)) reasons.push(`Gegenstand '${cond.itemId}' fehlt`);
        break;
    }
  }

  return { met: reasons.length === 0, reasons };
}

function resolveCheckModifiers(
  check: SkillCheckSpec,
  actor: CharacterSheet
): {
  readonly rollMode: "normal" | "advantage" | "disadvantage" | "auto_pass";
  readonly attributeKey?: CoreAttributeKey;
  readonly attributeBonus: number;
  readonly skillKey?: SkillKey;
  readonly skillBonus: number;
  readonly totalBonus: number;
} {
  const autoPass = Boolean(check.autoPassTag && actor.tags.includes(check.autoPassTag));
  const hasAdv = Boolean(check.advantageTag && actor.tags.includes(check.advantageTag));
  const hasDisadv = Boolean(check.disadvantageTag && actor.tags.includes(check.disadvantageTag));

  const rollMode: "normal" | "advantage" | "disadvantage" | "auto_pass" = autoPass
    ? "auto_pass"
    : hasAdv && !hasDisadv
      ? "advantage"
      : hasDisadv && !hasAdv
        ? "disadvantage"
        : "normal";

  if (check.skill) {
    const governing = check.attribute ?? SKILL_GOVERNING_ATTRIBUTE[check.skill];
    // actor.skills[skill] enthaelt bereits den Basis-Attributmodifikator; fuer Transparenz aufschluesseln:
    const attrMod = actor.attributeModifiers[governing];
    const skillRank = actor.skills[check.skill] - attrMod;
    return {
      rollMode,
      attributeKey: governing,
      attributeBonus: attrMod,
      skillKey: check.skill,
      skillBonus: skillRank,
      totalBonus: actor.skills[check.skill],
    };
  }

  if (check.attribute) {
    const attrMod = actor.attributeModifiers[check.attribute];
    return {
      rollMode,
      attributeKey: check.attribute,
      attributeBonus: attrMod,
      skillBonus: 0,
      totalBonus: attrMod,
    };
  }

  return {
    rollMode,
    attributeBonus: 0,
    skillBonus: 0,
    totalBonus: 0,
  };
}

/** Erfolgsaussicht einer Probe in Prozent, nach denselben Regeln wie `performSkillCheck` (1 scheitert, 20 gelingt immer). */
export function successChancePct(check: { dc: number; totalBonus: number; rollMode: "normal" | "advantage" | "disadvantage" | "auto_pass" }): number {
  if (check.rollMode === "auto_pass") return 100;
  let hits = 1;
  for (let d = 2; d < 20; d++) if (d + check.totalBonus >= check.dc) hits++;
  const p = hits / 20;
  return Math.round(100 * (check.rollMode === "advantage" ? 1 - (1 - p) ** 2 : check.rollMode === "disadvantage" ? p * p : p));
}

export function performSkillCheck(
  check: SkillCheckSpec,
  state: DialogueState,
  stepIndex: number
): SkillCheckBreakdown {
  const mods = resolveCheckModifiers(check, state.actor);
  const seedSalt = `${state.sceneId}:${state.currentNodeId}:${check.id}:step${stepIndex}`;

  if (mods.rollMode === "auto_pass") {
    const total = Math.max(check.dc, 20 + mods.totalBonus);
    return {
      checkId: check.id,
      label: check.label,
      dc: check.dc,
      rollMode: "auto_pass",
      rawRolls: [20],
      selectedRoll: 20,
      attributeKey: mods.attributeKey,
      attributeBonus: mods.attributeBonus,
      skillKey: mods.skillKey,
      skillBonus: mods.skillBonus,
      total,
      passed: true,
      margin: total - check.dc,
      seedSalt,
    };
  }

  const r1 = deterministicD20(state.seed, `${seedSalt}:r1`);
  let rawRolls: number[] = [r1];
  let selectedRoll = r1;

  if (mods.rollMode === "advantage" || mods.rollMode === "disadvantage") {
    const r2 = deterministicD20(state.seed, `${seedSalt}:r2`);
    rawRolls = [r1, r2];
    selectedRoll = mods.rollMode === "advantage" ? Math.max(r1, r2) : Math.min(r1, r2);
  }

  const total = selectedRoll + mods.totalBonus;
  const passed = selectedRoll === 20 || (selectedRoll !== 1 && total >= check.dc);

  return {
    checkId: check.id,
    label: check.label,
    dc: check.dc,
    rollMode: mods.rollMode,
    rawRolls,
    selectedRoll,
    attributeKey: mods.attributeKey,
    attributeBonus: mods.attributeBonus,
    skillKey: mods.skillKey,
    skillBonus: mods.skillBonus,
    total,
    passed,
    margin: total - check.dc,
    seedSalt,
  };
}

export function getAvailableChoices(
  scene: DialogueScene,
  state: DialogueState
): readonly EvaluatedChoice[] {
  const node = scene.nodes[state.currentNodeId];
  if (!node || state.ended) return [];

  return node.choices.map((choice) => {
    const condEval = evaluateConditions(choice.conditions, state);
    const lockReasons = [...condEval.reasons];
    if (choice.onceOnly && state.consumedChoiceIds.includes(choice.id)) {
      lockReasons.push("Option bereits genutzt");
    }

    let checkPreview: EvaluatedChoice["checkPreview"];
    if (choice.skillCheck) {
      const mods = resolveCheckModifiers(choice.skillCheck, state.actor);
      checkPreview = {
        label: choice.skillCheck.label,
        dc: choice.skillCheck.dc,
        totalBonus: mods.totalBonus,
        rollMode: mods.rollMode,
      };
    }

    return {
      choice,
      available: lockReasons.length === 0,
      lockReasons,
      checkPreview,
    };
  });
}

export function advanceDialogue(
  scene: DialogueScene,
  state: DialogueState,
  choiceId: string
): AdvanceDialogueResult {
  if (state.ended) {
    throw new Error(`Szene '${scene.id}' ist bereits beendet (Outcome: ${state.outcomeTag ?? "none"}).`);
  }

  const currentNode = scene.nodes[state.currentNodeId];
  if (!currentNode) {
    throw new Error(`Aktueller Knoten '${state.currentNodeId}' nicht gefunden.`);
  }

  const evaluated = getAvailableChoices(scene, state).find((entry) => entry.choice.id === choiceId);
  if (!evaluated) {
    throw new Error(`Auswahl '${choiceId}' existiert im Knoten '${currentNode.id}' nicht.`);
  }
  if (!evaluated.available) {
    throw new Error(
      `Auswahl '${choiceId}' ist gesperrt: ${evaluated.lockReasons.join(", ")}`
    );
  }

  const { choice } = evaluated;
  let checkResult: SkillCheckBreakdown | undefined;
  let targetNodeId = choice.nextNodeId;
  let choiceEffects = choice.effects;

  if (choice.skillCheck) {
    checkResult = performSkillCheck(choice.skillCheck, state, state.stepIndex);
    if (!checkResult.passed) {
      targetNodeId = choice.failNodeId ?? choice.nextNodeId;
      choiceEffects = choice.failEffects;
    }
  }

  const targetNode = scene.nodes[targetNodeId];
  if (!targetNode) {
    throw new Error(`Zielknoten '${targetNodeId}' existiert in Szene '${scene.id}' nicht.`);
  }

  const afterChoice = applyEffectsPure(state, choiceEffects);
  const afterEnter = applyEffectsPure(afterChoice.next, targetNode.onEnterEffects);
  const allApplied = [...afterChoice.applied, ...afterEnter.applied];

  const historyEntry: DialogueHistoryEntry = {
    stepIndex: state.stepIndex,
    fromNodeId: currentNode.id,
    choiceId: choice.id,
    choiceText: choice.text,
    toNodeId: targetNode.id,
    checkResult,
    appliedEffects: allApplied,
  };

  const nextState: DialogueState = {
    ...afterEnter.next,
    currentNodeId: targetNode.id,
    stepIndex: state.stepIndex + 1,
    visitedNodeIds: [...state.visitedNodeIds, targetNode.id],
    consumedChoiceIds: choice.onceOnly
      ? [...state.consumedChoiceIds, choice.id]
      : state.consumedChoiceIds,
    history: [...state.history, historyEntry],
    ended: Boolean(targetNode.isTerminal),
    outcomeTag: targetNode.isTerminal ? targetNode.outcomeTag : undefined,
  };

  return {
    state: nextState,
    checkResult,
    appliedEffects: allApplied,
    transitionedTo: targetNode.id,
  };
}

// ---------------------------------------------------------------------------
// Beispielszene: Sektor Münster — Prinzipalmarkt-Relais / St.-Paulus-Dom-Bunker
// ---------------------------------------------------------------------------

export const SEKTOR_MUENSTER_RELAIS_SCENE: DialogueScene = {
  id: "scene_sektor_muenster_dom_bunker",
  title: "St.-Paulus-Dom-Bunker: Drei Parteien, eine Blackbox",
  zoneId: "sektor_muenster",
  defaultSeed: "kronmark-muenster-relais-01",
  startNodeId: "bunker_entry",
  speakers: {
    hero_max: {
      id: "hero_max",
      name: "Max",
      title: "Eiserner Kommandant",
      factionId: "ironcrown",
      portrait: HERO_MAX_PORTRAIT_PATH,
    },
    klara_voss: {
      id: "klara_voss",
      name: "Klara 'Kabel' Voss",
      title: "Datenhehlerin des Cyber-Syndikats",
      factionId: "cyber_syndicate",
    },
    kommissar_dorn: {
      id: "kommissar_dorn",
      name: "Beichtvater Albrecht Dorn",
      title: "Sanktions-Kommissar der Inquisition",
      factionId: "inquisition",
    },
    relais_pa: {
      id: "relais_pa",
      name: "Prinzipalmarkt-Relais (Durchsage)",
      title: "Automatisierte Zivilschutz-Schleife",
      factionId: "archon",
    },
  },
  nodes: {
    bunker_entry: {
      id: "bunker_entry",
      speakerId: "klara_voss",
      locationTag: "Sektor Münster — St.-Paulus-Dom-Bunker (Untergeschoss II)",
      stageDirection:
        "Regenwasser tropft durch zerschossene Sandsteinrippen auf ein surrendes Orbital-Relais. Hinter dem Panzerschott frisst sich ein Thermit-Schneidbrenner durch den Stahl. Zwischen Max und Klara Voss liegt ein toter Eisenkrone-Kurier — seine schwarze Äther-Blackbox brummt im Takt der Funkstörungen.",
      text:
        "Langsam mit dem Spulenkarabiner, Kommandant. Wenn du abdrückst, fliegt das Prinzipalmarkt-Relais in die Luft und wir beide kriegen einen kostenlosen Freiflug bis zur Promenade. Ach ja — die nette Kirche draußen? Die hat noch vier Minuten, bis das Schott schmilzt. Also: kaufen wir uns Zeit, oder reden wir über den toten Jungen zu deinen Füßen?",
      onEnterEffects: [
        { type: "start_quest", questId: "q_muenster_blackbox", stage: "confrontation_dom_bunker" },
      ],
      choices: [
        {
          id: "inspect_courier_blunt",
          text: "„Spar dir die Verkaufsrede. Wer hat den Kurier abgeknallt — du oder die frommen Pyromanen draußen?“",
          toneTag: "blunt",
          onceOnly: true,
          skillCheck: {
            id: "chk_voss_interrogation",
            label: "Verhör (Kaltschnäuzigkeit)",
            skill: "interrogation",
            dc: 12,
            advantageTag: "perk_deadpan_nerves",
          },
          nextNodeId: "voss_cracks",
          failNodeId: "voss_deflects",
          effects: [{ type: "set_flag", flag: "voss_admitted_archon_buyer" }],
        },
        {
          id: "seize_bunker_grid",
          text: "[Taktik] Die Bunker-Geschützsteuerung am Prinzipalmarkt-Terminal übernehmen, bevor das Schott fällt.",
          toneTag: "tactical",
          skillCheck: {
            id: "chk_bunker_command",
            label: "Kommando (Bunker-Verteidigung)",
            skill: "command",
            dc: 13,
            advantageTag: "perk_trench_command",
          },
          nextNodeId: "bunker_turrets_online",
          failNodeId: "turrets_jammed",
          effects: [
            { type: "set_flag", flag: "dom_turrets_armed" },
            { type: "adjust_reputation", factionId: "ironcrown", delta: 8 },
          ],
          failEffects: [{ type: "modify_hp", delta: -4 }],
        },
        {
          id: "splice_blackbox_direct",
          text: "[Psionik / Tech] Die summende Blackbox direkt anzapfen, während Voss noch plaudert.",
          toneTag: "occult",
          skillCheck: {
            id: "chk_blackbox_splice",
            label: "Technik (Äther-Blackbox)",
            skill: "tech_splice",
            dc: 14,
            advantageTag: "origin_muenster",
          },
          nextNodeId: "blackbox_breach_ending",
          failNodeId: "voss_deflects",
          effects: [
            { type: "set_flag", flag: "blackbox_decoded_by_max" },
            { type: "grant_item", itemId: "muenster_orbital_cipher" },
            { type: "adjust_reputation", factionId: "void_minds", delta: 10 },
          ],
          failEffects: [
            { type: "modify_hp", delta: -5 },
            { type: "set_flag", flag: "aether_feedback_burn" },
          ],
        },
        {
          id: "cut_syndicate_deal",
          text: "„Klingt nach einem schlechten Tag für Patriotismus. Was zahlt das Syndikat für stillen Abzug durch die Krypta?“",
          toneTag: "syndicate",
          nextNodeId: "syndicate_pact_ending",
          effects: [
            { type: "set_flag", flag: "deal_with_voss" },
            { type: "adjust_reputation", factionId: "cyber_syndicate", delta: 15 },
            { type: "adjust_reputation", factionId: "ironcrown", delta: -10 },
            { type: "grant_item", itemId: "syndicate_backdoor_token" },
          ],
        },
      ],
    },

    voss_cracks: {
      id: "voss_cracks",
      speakerId: "klara_voss",
      locationTag: "Sektor Münster — St.-Paulus-Dom-Bunker",
      stageDirection:
        "Voss' künstliche Iris zuckt einen Takt zu spät. Sie hebt die Hände einen Zentimeter höher, während hinter dem Schott Funken wie Schwefelregen auf den Basalt fallen.",
      text:
        "Verfluchte Veteranen-Augen... Gut: Ich habe ihn nicht erschossen. Er kam schon mit einem halben Lungenflügel hier runter. Das Archon-Direktorat will die Koordinaten der alten Orbitalbatterie unter dem Aasee löschen — und die Inquisition draußen soll gleich die Zeugen mit ausbrennen. Wenn du die Tür hältst, gehört der Kasten dir.",
      choices: [
        {
          id: "take_control_with_intel",
          text: "„Dann arbeitest du ab sofort für die Eisenkrone. Relais sperren, Geschütze scharf — wir lassen Kommissar Dorn anklopfen.“",
          toneTag: "tactical",
          nextNodeId: "ironcrown_victory_ending",
          effects: [
            { type: "grant_item", itemId: "aasee_orbital_blackbox" },
            { type: "adjust_reputation", factionId: "ironcrown", delta: 15 },
            { type: "adjust_reputation", factionId: "inquisition", delta: -12 },
          ],
        },
        {
          id: "lure_inquisition_ambush",
          text: "„Noch besser: Wir öffnen das Schott drei Sekunden früher und servieren dem Beichtvater eine Bunkerladung.“",
          toneTag: "cynical",
          nextNodeId: "inquisition_ambush_ending",
          effects: [
            { type: "grant_item", itemId: "aasee_orbital_blackbox" },
            { type: "set_flag", flag: "dorn_ambushed_at_dom" },
            { type: "adjust_reputation", factionId: "inquisition", delta: -20 },
            { type: "adjust_reputation", factionId: "ashguild", delta: 10 },
          ],
        },
      ],
    },

    voss_deflects: {
      id: "voss_deflects",
      speakerId: "kommissar_dorn",
      locationTag: "Sektor Münster — St.-Paulus-Dom-Bunker (Schott bricht)",
      stageDirection:
        "Voss grinst kalt und tritt hinter einen Pfeiler. Im selben Moment knallt die Durchsage über die Lautsprecher: 'Das Oberkommando garantiert 14 Prozent Überlebenschance — melden Sie Zweifel Ihrem Blockwart.' Dann scheppert Beichtvater Dorns Stimme durch die Gegensprechanlage.",
      text:
        "Kommandant Max. Laut Dienstakte sind Sie seit dem Aschegrat vermisst — was bürokratisch fast so schlimm ist wie Ketzerei. Übergeben Sie die Datenhehlerin und die Blackbox, dann überleben Sie das Verhör vielleicht mit beiden Kniescheiben.",
      choices: [
        {
          id: "ambush_dorn_now",
          text: "„Richten Sie dem Oberkommando aus, meine Kniescheiben stehen nicht zur Debatte.“ [Schott sprengen & Hinterhalt]",
          toneTag: "cynical",
          nextNodeId: "inquisition_ambush_ending",
          effects: [
            { type: "set_flag", flag: "dorn_ambushed_at_dom" },
            { type: "grant_item", itemId: "aasee_orbital_blackbox" },
            { type: "adjust_reputation", factionId: "inquisition", delta: -18 },
          ],
        },
        {
          id: "escape_with_syndicate",
          text: "Mit Voss durch den überfluteten Krypta-Abfluss verschwinden und die Inquisition ins Leere stürmen lassen.",
          toneTag: "syndicate",
          nextNodeId: "syndicate_pact_ending",
          effects: [
            { type: "set_flag", flag: "deal_with_voss" },
            { type: "adjust_reputation", factionId: "cyber_syndicate", delta: 12 },
            { type: "adjust_reputation", factionId: "inquisition", delta: -10 },
          ],
        },
      ],
    },

    bunker_turrets_online: {
      id: "bunker_turrets_online",
      speakerId: "hero_max",
      locationTag: "Sektor Münster — Dom-Bunker Kommandopult",
      stageDirection:
        "Zwei verstaubte Eisenkrone-Selbstschusslaffetten fahren aus den neogotischen Bögen herunter und rasten klackend auf den Eingang ein. Voss pfeift leise durch die Zähne.",
      text:
        "Alte Kronmark-Hardware. Rostet seit zwanzig Jahren, schießt aber immer noch sauberer als die neuen Archon-Spielzeuge. Die Tür gehört uns, Voss — und die Blackbox auch. Entweder du gibst jetzt den Entschlüsselungscode raus, oder du klärst deine Gewerkschaftsfragen draußen mit dem Flammenwerfer.",
      choices: [
        {
          id: "claim_for_ironcrown",
          text: "Bunker für die Eisenkrone sichern und die Aasee-Koordinaten direkt an das Kronmark-Netz senden.",
          toneTag: "tactical",
          nextNodeId: "ironcrown_victory_ending",
          effects: [
            { type: "grant_item", itemId: "aasee_orbital_blackbox" },
            { type: "adjust_reputation", factionId: "ironcrown", delta: 12 },
          ],
        },
        {
          id: "open_fire_on_dorn",
          text: "Das Schott halb öffnen und die Selbstschusslaffetten die Diskussion mit Beichtvater Dorn beenden lassen.",
          toneTag: "blunt",
          nextNodeId: "inquisition_ambush_ending",
          effects: [
            { type: "grant_item", itemId: "aasee_orbital_blackbox" },
            { type: "set_flag", flag: "dorn_ambushed_at_dom" },
            { type: "adjust_reputation", factionId: "inquisition", delta: -20 },
          ],
        },
      ],
    },

    turrets_jammed: {
      id: "turrets_jammed",
      speakerId: "relais_pa",
      locationTag: "Sektor Münster — Dom-Bunker Kommandopult",
      stageDirection:
        "Ein Kurzschluss schießt aus der Konsole und versengt Max' Handschuh. Die Lautsprecher knacken stoisch.",
      text:
        "WARTUNGSFEHLER 409: Munitionszufuhr gesperrt. Bitte reichen Sie Formular 12-B im Bürgeramt Prinzipalmarkt ein. Schön, dass Sie heute für die Kronmark sterben!",
      choices: [
        {
          id: "improvise_ambush",
          text: "„Bürokratie überlebt selbst den Weltuntergang.“ Richtladung an die Tür und raus hier.",
          toneTag: "cynical",
          nextNodeId: "inquisition_ambush_ending",
          effects: [
            { type: "grant_item", itemId: "aasee_orbital_blackbox" },
            { type: "adjust_reputation", factionId: "inquisition", delta: -15 },
          ],
        },
        {
          id: "take_voss_exit",
          text: "Voss' Fluchtweg durch die Dom-Krypta annehmen — Überleben schlägt Heldentod.",
          toneTag: "pragmatic",
          nextNodeId: "syndicate_pact_ending",
          effects: [
            { type: "set_flag", flag: "deal_with_voss" },
            { type: "adjust_reputation", factionId: "cyber_syndicate", delta: 10 },
          ],
        },
      ],
    },

    ironcrown_victory_ending: {
      id: "ironcrown_victory_ending",
      speakerId: "hero_max",
      locationTag: "Sektor Münster — Prinzipalmarkt-Relais (Gesichert)",
      stageDirection:
        "Die schweren Riegel rasten ein, das Relais fährt auf volle Sendeleistung hoch, und draußen zieht sich der Inquisitions-Trupp fluchend in den Regen zurück.",
      text:
        "Prinzipalmarkt-Relais steht. Die Blackbox ist gesichert, und niemand musste heute ein Gebet sprechen. Melde Sektor Münster als einsatzbereit — und sag der Logistik, sie sollen Kaffee schicken, keine Orden.",
      onEnterEffects: [
        { type: "advance_quest", questId: "q_muenster_blackbox", stage: "secured_for_ironcrown" },
        { type: "set_flag", flag: "muenster_relais_ironcrown" },
      ],
      choices: [],
      isTerminal: true,
      outcomeTag: "bunker_secured_ironcrown",
    },

    syndicate_pact_ending: {
      id: "syndicate_pact_ending",
      speakerId: "klara_voss",
      locationTag: "Sektor Münster — Überflutete Dom-Krypta",
      stageDirection:
        "Kniehoch im schwarzen Grundwasser öffnet Voss eine versteckte Wartungsluke Richtung Aa-Kanal. Über ihnen grollt die Explosion des gesprengten Schotts.",
      text:
        "Gute Entscheidung, Kommandant. Die Eisenkrone zahlt in Fahnen, wir zahlen in funktionierenden Waffen und offenen Türen. Wenn du das nächste Mal in Münster untertauchen musst — das Syndikat lässt das Licht an.",
      onEnterEffects: [
        { type: "advance_quest", questId: "q_muenster_blackbox", stage: "syndicate_extraction" },
        { type: "set_flag", flag: "muenster_syndicate_contact" },
      ],
      choices: [],
      isTerminal: true,
      outcomeTag: "syndicate_pact_sealed",
    },

    inquisition_ambush_ending: {
      id: "inquisition_ambush_ending",
      speakerId: "hero_max",
      locationTag: "Sektor Münster — Prinzipalmarkt-Arkaden (Nach dem Gefecht)",
      stageDirection:
        "Rauch zieht durch die zerschossenen Giebelhäuser. Die Inquisition leckt ihre Wunden hinter einem ausgebrannten Transporter, während Max die Blackbox im Pelzmantel verstaut.",
      text:
        "Beichtvater Dorn wird einen wütenden Bericht schreiben. Zum Glück liest hier unten niemand mehr Akten. Weiter — der Aasee wartet nicht.",
      onEnterEffects: [
        { type: "advance_quest", questId: "q_muenster_blackbox", stage: "inquisition_repelled" },
        { type: "set_flag", flag: "muenster_inquisition_hostile" },
      ],
      choices: [],
      isTerminal: true,
      outcomeTag: "inquisition_purge_ambush",
    },

    blackbox_breach_ending: {
      id: "blackbox_breach_ending",
      speakerId: "hero_max",
      locationTag: "Sektor Münster — St.-Paulus-Dom-Bunker (Äther-Uplink)",
      stageDirection:
        "Die Blackbox klappt mit einem kalten blauen Lichtbogen auf. Auf dem zersprungenen Display erscheinen nicht nur Orbitalkoordinaten — sondern eine aktive Riss-Signatur tief unter dem Dom.",
      text:
        "Das ist kein Archon-Befehl. Da unten schläft etwas, das älter ist als die ganze Mark — und jemand am Prinzipalmarkt füttert es mit Strom. Vergesst die Inquisition. Wir haben ein größeres Problem.",
      onEnterEffects: [
        { type: "advance_quest", questId: "q_muenster_blackbox", stage: "pleroma_signal_discovered" },
        { type: "set_flag", flag: "dom_rift_anomaly_revealed" },
      ],
      choices: [],
      isTerminal: true,
      outcomeTag: "blackbox_psionic_breach",
    },
  },
};
