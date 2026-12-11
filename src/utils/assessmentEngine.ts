import {
  AssessmentAnswers,
  AssessmentInterpretation,
  InterpretedArea,
  SupportAreaId,
} from '../types/wellness';
import { AREA_KNOWLEDGE, STRATEGIES } from '../data/supportContent';

function activeList(items?: string[]): string[] {
  if (!Array.isArray(items)) return [];
  return items.filter((item) => item !== 'none');
}

function durationWeight(dur?: string): number {
  if (dur === 'lifelong' || dur === 'months') return 1.45;
  if (dur === 'year_plus' || dur === 'two_weeks') return 1.25;
  return 1.0;
}

function frequencyWeight(freq?: string): number {
  if (freq === 'nearly_daily') return 1.4;
  if (freq === 'several_days') return 1.2;
  return 1.0;
}

const ITEM_LABELS: Record<string, string> = {
  concentration: 'Difficulty sustaining concentration',
  distractible: 'Getting distracted easily',
  starting_tasks: 'Difficulty starting tasks even when you want to',
  finishing: 'Finishing tasks once started',
  forgetting: 'Forgetting important items or deadlines',
  procrastination: 'Urgency-driven procrastination',
  organizing: 'Organizing steps or schedules',
  restlessness: 'Mental restlessness or impulsivity',
  worrying: 'Persistent worrying',
  overthinking: 'Replaying conversations or overthinking',
  mistakes: 'Fear of making mistakes',
  relaxing: 'Difficulty relaxing',
  tension: 'Physical tension',
  future_fear: 'Dreading future or uncertain situations',
  social_anxiety: 'Self-consciousness in social settings',
  reassurance: 'Repeatedly seeking reassurance',
  intrusive_thoughts: 'Unwanted intrusive thoughts',
  checking: 'Repetitive checking',
  mental_rituals: 'Silent mental rituals',
  repeat_actions: 'Compelled to repeat actions',
  not_just_right: 'Distress when things feel "not just right"',
  sadness: 'Persistent sadness',
  loss_interest: 'Loss of interest in enjoyable things',
  emotional_exhaustion: 'Emotional exhaustion or flatness',
  irritability: 'Increased irritability',
  low_happiness: 'Difficulty feeling happiness',
  worthlessness: 'Feelings of worthlessness or guilt',
  hopelessness: 'Feelings of hopelessness',
  functioning_change: 'Drop in everyday functioning',
  negative_selftalk: 'Harsh inner self-talk',
  comparing: 'Unfavorable social comparison',
  fear_judgment: 'Fear of judgment',
  compliments: 'Difficulty accepting compliments',
  inadequacy: 'Feeling inadequate',
  boundaries: 'Difficulty setting boundaries',
  low_confidence: 'Low day-to-day confidence',
  academic_work: 'Academic or workplace pressure',
  family_relationship: 'Family or household strain',
  overwhelmed: 'Feeling behind on responsibilities',
  switching_off: 'Difficulty switching off',
  exhaustion: 'Burnout / depleted reserves',
  falling_asleep: 'Difficulty falling asleep',
  waking_up: 'Waking frequently at night',
  irregular_schedule: 'Irregular sleep schedule',
  screen_time: 'Late-night screen use',
  daytime_tired: 'Daytime fatigue',
  routine_consistency: 'Inconsistent daily routine',
  loneliness: 'Feeling lonely or isolated',
  communication: 'Difficulty expressing feelings',
  relationship_stress: 'Relationship conflict or tension',
  fear_rejection: 'Fear of rejection',
  asking_help: 'Difficulty asking for help',
};

function buildArea(
  areaId: SupportAreaId,
  severityLevel: InterpretedArea['severityLevel'],
  reported: string[]
): InterpretedArea {
  const knowledge = AREA_KNOWLEDGE[areaId];
  return {
    areaId,
    title: knowledge.title,
    cautiousSubtitle: knowledge.cautiousSubtitle,
    severityLevel,
    whatYouReported: reported,
    patternsSuggested: knowledge.patternsSuggested,
    everydayImpact: knowledge.everydayImpact,
    selfHelpApproaches: knowledge.selfHelpApproaches,
    professionalResources: knowledge.professionalResources,
    nonDiagnosticNote:
      'This summary reflects your self-reported experiences to guide practical support. It is not a medical diagnosis.',
  };
}

export function interpretAssessment(answers: AssessmentAnswers): AssessmentInterpretation {
  const candidates: Array<{ areaId: SupportAreaId; score: number; severity: InterpretedArea['severityLevel']; reported: string[] }> = [];

  // B. Attention
  const att = activeList(answers.attentionItems);
  if (att.length > 0) {
    const interference = answers.attentionInterference ?? 2;
    const score = (att.length * 0.7 + interference * 1.4) * durationWeight(answers.attentionDuration);
    if (interference >= 2 || att.length >= 2) {
      const reported = att.map((k) => ITEM_LABELS[k] || k);
      if (answers.attentionDuration) {
        const durMap: Record<string, string> = {
          recent: 'Duration: recent (weeks or months)',
          year_plus: 'Duration: a year or longer',
          lifelong: 'Duration: lifelong / since childhood',
        };
        reported.push(durMap[answers.attentionDuration] || '');
      }
      reported.push(`Daily interference rated ${interference}/4`);
      candidates.push({
        areaId: 'attention',
        score,
        severity: score >= 6.5 ? 'elevated' : score >= 4 ? 'moderate' : 'mild',
        reported: reported.filter(Boolean),
      });
    }
  }

  // C. Anxiety
  const anx = activeList(answers.anxietyItems);
  if (anx.length > 0) {
    const interference = answers.anxietyInterference ?? 2;
    const score = (anx.length * 0.65 + interference * 1.4) * frequencyWeight(answers.anxietyFrequency);
    if (interference >= 2 || anx.length >= 2) {
      const reported = anx.map((k) => ITEM_LABELS[k] || k);
      if (answers.anxietyFrequency) {
        const freqMap: Record<string, string> = {
          occasionally: 'Frequency: a few days a month',
          several_days: 'Frequency: several days a week',
          nearly_daily: 'Frequency: almost every day',
        };
        reported.push(freqMap[answers.anxietyFrequency] || '');
      }
      reported.push(`Daily interference rated ${interference}/4`);
      candidates.push({
        areaId: 'anxiety',
        score,
        severity: score >= 6.5 ? 'elevated' : score >= 4 ? 'moderate' : 'mild',
        reported: reported.filter(Boolean),
      });
    }
  }

  // D. OCD-related experiences
  const ocd = activeList(answers.ocdItems);
  if (ocd.length > 0) {
    const interference = answers.ocdInterference ?? 2;
    const score = ocd.length * 0.9 + interference * 1.6;
    if (interference >= 2 || ocd.length >= 2) {
      const reported = ocd.map((k) => ITEM_LABELS[k] || k);
      reported.push(`Time / distress interference rated ${interference}/4`);
      candidates.push({
        areaId: 'ocd_patterns',
        score,
        severity: interference >= 3 ? 'elevated' : 'moderate',
        reported,
      });
    }
  }

  // E. Mood
  const mood = activeList(answers.moodItems);
  const safeguardingAlert =
    mood.includes('hopelessness') ||
    mood.includes('worthlessness') ||
    (mood.length >= 4 && (answers.moodInterference ?? 1) >= 3);

  if (mood.length > 0) {
    const interference = answers.moodInterference ?? 2;
    const score = (mood.length * 0.7 + interference * 1.5) * durationWeight(answers.moodDuration);
    if (interference >= 2 || mood.length >= 2 || mood.includes('hopelessness')) {
      const reported = mood.map((k) => ITEM_LABELS[k] || k);
      if (answers.moodDuration) {
        const durMap: Record<string, string> = {
          few_days: 'Duration: a few days',
          two_weeks: 'Duration: two weeks or longer',
          months: 'Duration: several months or recurring',
        };
        reported.push(durMap[answers.moodDuration] || '');
      }
      reported.push(`Daily functioning impact rated ${interference}/4`);
      candidates.push({
        areaId: 'low_mood',
        score,
        severity: score >= 6.5 || safeguardingAlert ? 'elevated' : score >= 4 ? 'moderate' : 'mild',
        reported: reported.filter(Boolean),
      });
    }
  }

  // F. Self-esteem
  const esteem = activeList(answers.esteemItems);
  if (esteem.length >= 2) {
    const score = esteem.length * 0.9;
    candidates.push({
      areaId: 'self_esteem',
      score,
      severity: esteem.length >= 4 ? 'moderate' : 'mild',
      reported: esteem.map((k) => ITEM_LABELS[k] || k),
    });
  }

  // G. Stress & burnout
  const stressList = activeList(answers.stressItems);
  const generalStress = answers.currentStress ?? 3;
  if (stressList.length > 0 || generalStress >= 4) {
    const intensity = answers.stressIntensity ?? (generalStress >= 4 ? 3 : 2);
    const score = stressList.length * 0.8 + intensity * 1.3;
    const reported = stressList.map((k) => ITEM_LABELS[k] || k);
    if (generalStress >= 4) reported.push(`Overall weekly stress rated ${generalStress}/5`);
    if (answers.stressIntensity) reported.push(`Daily pressure intensity rated ${intensity}/4`);
    candidates.push({
      areaId: 'stress_burnout',
      score,
      severity: score >= 6 ? 'elevated' : score >= 3.5 ? 'moderate' : 'mild',
      reported,
    });
  }

  // H. Sleep
  const sleep = activeList(answers.sleepItems);
  if (sleep.length >= 2 || (sleep.length === 1 && (answers.energyMotivation ?? 3) <= 2)) {
    const score = sleep.length * 1.05;
    candidates.push({
      areaId: 'sleep',
      score,
      severity: sleep.length >= 4 ? 'elevated' : sleep.length >= 2 ? 'moderate' : 'mild',
      reported: sleep.map((k) => ITEM_LABELS[k] || k),
    });
  }

  // I. Relationships
  const rel = activeList(answers.relationshipItems);
  if (rel.length >= 2) {
    const score = rel.length * 0.95;
    candidates.push({
      areaId: 'relationships',
      score,
      severity: rel.length >= 3 ? 'moderate' : 'mild',
      reported: rel.map((k) => ITEM_LABELS[k] || k),
    });
  }

  candidates.sort((a, b) => b.score - a.score);

  const noteLower = (answers.personalNote || '').toLowerCase();
  const userExpressedUncertainty =
    answers.uncertaintyFlag === true ||
    noteLower.includes('unsure') ||
    noteLower.includes('not sure') ||
    noteLower.includes("don't know");

  let overallProfileType: AssessmentInterpretation['overallProfileType'] = 'thriving';
  let detectedAreas: InterpretedArea[] = [];

  if (candidates.length === 0 && !userExpressedUncertainty) {
    // Doing well / preventive profile
    overallProfileType = 'thriving';
    const generalReports = [
      answers.generalFeeling ? `Recent feeling: ${answers.generalFeeling}` : 'Feeling mostly steady recently',
      `Life satisfaction: ${answers.lifeSatisfaction ?? 4}/5`,
      `Routine control: ${answers.routineControl ?? 4}/5`,
    ];
    detectedAreas = [buildArea('thriving_growth', 'strength', generalReports)];
  } else if (candidates.length === 0 && userExpressedUncertainty) {
    overallProfileType = 'uncertain';
    detectedAreas = [
      buildArea('life_uncertainty', 'mild', [
        'You noted feeling unsure about what is driving recent shifts.',
        `Overall stress: ${answers.currentStress ?? 3}/5`,
      ]),
    ];
  } else if (candidates.length === 1 && candidates[0].areaId === 'stress_burnout' && candidates[0].severity !== 'elevated') {
    overallProfileType = 'general_stress';
    detectedAreas = [buildArea(candidates[0].areaId, candidates[0].severity, candidates[0].reported)];
  } else {
    overallProfileType = candidates.length >= 2 ? 'overlapping' : 'focused';
    detectedAreas = candidates.slice(0, 5).map((c) => buildArea(c.areaId, c.severity, c.reported));
    if (userExpressedUncertainty && detectedAreas.length < 5) {
      detectedAreas.push(
        buildArea('life_uncertainty', 'mild', ['You also mentioned uncertainty around what is driving these experiences.'])
      );
    }
  }

  // Pick 2-4 starter strategies matched to detected areas & goals
  const chosenStrategyIds: string[] = [];
  for (const area of detectedAreas) {
    const matching = STRATEGIES.filter((s) => s.areaId === area.areaId);
    if (matching.length > 0 && chosenStrategyIds.length < 4) {
      chosenStrategyIds.push(matching[0].id);
    }
  }

  // Fill up to 3 strategies using user goals if fewer than 2
  const goals = answers.selectedGoals || [];
  const goalStrategyMap: Record<string, string> = {
    concentration: 'attention_task_bridge',
    less_overthinking: 'anxiety_worry_container',
    better_sleep: 'sleep_wind_down',
    emotional_stability: 'anxiety_paced_breathing',
    confidence: 'esteem_boundary_practice',
    productivity: 'attention_external_capture',
    relationships: 'relationships_micro_reachout',
    maintain_wellbeing: 'growth_values_anchor',
    personal_growth: 'growth_values_anchor',
    self_understanding: 'uncertainty_pattern_log',
  };

  for (const g of goals) {
    if (chosenStrategyIds.length >= 3) break;
    const sid = goalStrategyMap[g];
    if (sid && !chosenStrategyIds.includes(sid)) {
      chosenStrategyIds.push(sid);
    }
  }

  if (chosenStrategyIds.length < 2) {
    for (const fallback of ['anxiety_paced_breathing', 'growth_values_anchor']) {
      if (!chosenStrategyIds.includes(fallback) && chosenStrategyIds.length < 2) {
        chosenStrategyIds.push(fallback);
      }
    }
  }

  let headline = 'Your Personal Well-Being Understanding';
  let summary = '';
  if (overallProfileType === 'thriving') {
    headline = 'A Steady Baseline With Room for Intentional Growth';
    summary =
      'Your responses suggest your day-to-day emotional well-being and functioning are largely steady right now. Your personalized plan focuses on protecting your routines, clarifying values, and building resilient habits.';
  } else if (overallProfileType === 'overlapping') {
    headline = 'Several Overlapping Patterns Are Showing Up Together';
    summary =
      'Experiences rarely stay inside one neat box — for example, disrupted sleep, stress, and attention friction often amplify each other. Below is how your reported patterns connect, along with practical starting steps.';
  } else if (overallProfileType === 'general_stress') {
    headline = 'Elevated Everyday Pressure Without a Single Deep Pattern';
    summary =
      'Your answers point mainly toward current external stress and recovery strain rather than a deeper clinical pattern. Small boundaries and recovery cues can bring quick relief.';
  } else if (overallProfileType === 'uncertain') {
    headline = 'Exploring Mixed Signals Gently';
    summary =
      'You do not need an immediate label to take helpful care of yourself. Tracking your daily energy, stress, and sleep for a couple of weeks will make patterns much clearer.';
  } else {
    headline = `Focus Area: ${detectedAreas[0]?.title || 'Personal Support'}`;
    summary =
      'Your responses point clearly toward one primary area affecting your everyday rhythm. Starting with 2–3 manageable actions gives you a calm, realistic path forward.';
  }

  return {
    overallProfileType,
    headline,
    summary,
    safeguardingAlert,
    detectedAreas,
    recommendedStrategyIds: chosenStrategyIds.slice(0, 4),
  };
}

export function buildAreaCard(areaId: SupportAreaId): InterpretedArea {
  return buildArea(areaId, 'moderate', ['Added manually by you to focus on in your plan']);
}
