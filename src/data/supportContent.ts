import { LearningArticle, StrategyDefinition, SupportAreaId } from '../types/wellness';

export interface AreaKnowledge {
  areaId: SupportAreaId;
  title: string;
  cautiousSubtitle: string;
  patternsSuggested: string;
  everydayImpact: string;
  selfHelpApproaches: string[];
  professionalResources: string;
}

export const AREA_KNOWLEDGE: Record<SupportAreaId, AreaKnowledge> = {
  attention: {
    areaId: 'attention',
    title: 'Attention & task management',
    cautiousSubtitle: 'Attention and organization difficulties',
    patternsSuggested:
      'Your answers point toward friction in executive functioning — things like starting tasks without external urgency, filtering distractions, or holding multi-step plans in working memory. Stress, poor sleep, and lifelong neurodevelopmental traits (including ADHD) can all create similar patterns.',
    everydayImpact:
      'Everyday tasks can feel unexpectedly heavy before they begin, leading to late-night catch-up cycles, forgotten details, and self-criticism that misreads executive friction as laziness.',
    selfHelpApproaches: [
      'Lower task-initiation friction by defining a tiny, concrete 2-minute physical first step.',
      'Externalize memory onto visible paper lists or calendar anchors instead of holding everything mentally.',
      'Use brief 15-minute protected focus blocks with intentional transitions rather than marathon sessions.',
    ],
    professionalResources:
      'If these patterns have been present since childhood and consistently affect work, school, or daily life, consider discussing a formal ADHD or executive-function evaluation with a primary care physician, licensed psychologist, or school/campus learning specialist.',
  },
  anxiety: {
    areaId: 'anxiety',
    title: 'Anxiety & overthinking',
    cautiousSubtitle: 'Anxiety-related experiences',
    patternsSuggested:
      'Your responses suggest a nervous system working overtime to scan for mistakes, social judgment, or uncertain outcomes. When worry feels continuous, the mind tries to create certainty by replaying scenarios.',
    everydayImpact:
      'Persistent rumination drains cognitive bandwidth, creates physical muscle tension or restlessness, and can make simple decisions feel exhausting.',
    selfHelpApproaches: [
      'Contain rumination inside a scheduled 15-minute daily "Worry Window" instead of negotiating with thoughts all day.',
      'Practice sorting worries into controllable actions versus unchangeable uncertainty.',
      'Use slow exhale-extended breathing (4s inhale, 6s exhale) to cue physiological down-regulation.',
    ],
    professionalResources:
      'If worry regularly limits work, relationships, or sleep, Cognitive Behavioral Therapy (CBT) or Acceptance and Commitment Therapy (ACT) with a licensed therapist offers well-studied, structured relief.',
  },
  ocd_patterns: {
    areaId: 'ocd_patterns',
    title: 'Repetitive thoughts & urges',
    cautiousSubtitle: 'Repetitive thoughts or behaviors',
    patternsSuggested:
      'You noted unwanted intrusive thoughts or urges to repeat actions, mental checks, or adjustments until distress settles. Note that enjoying neatness or high standards is not OCD — what matters is whether unwanted thoughts or rituals feel intrusive and hard to resist.',
    everydayImpact:
      'Checking, mental reviewing, or seeking reassurance brings brief relief, which unintentionally teaches the brain that the thought was dangerous — gradually consuming more time and peace of mind.',
    selfHelpApproaches: [
      'Practice labeling intrusive thoughts neutrally ("Here is an unwanted thought / false alarm") without arguing with or proving them wrong.',
      'Experiment with delaying a checking or reassurance urge by 5–10 minutes to observe the distress crest and fade on its own.',
      'Avoid using repeated reassurance-seeking as a long-term coping strategy, as it tends to keep the cycle active.',
    ],
    professionalResources:
      'If intrusive thoughts or compulsive rituals cause daily distress or take significant time, a therapist trained specifically in Exposure and Response Prevention (ERP) — the gold-standard evidence-based care for OCD — is strongly recommended.',
  },
  low_mood: {
    areaId: 'low_mood',
    title: 'Mood & reduced motivation',
    cautiousSubtitle: 'Low mood and reduced motivation',
    patternsSuggested:
      'Your answers reflect dampened emotional energy, lowered enjoyment, or heaviness. When mood drops, motivation typically follows *after* gentle action rather than showing up beforehand.',
    everydayImpact:
      'Routine tasks feel steeper, social contact can feel tiring, and harsh self-judgment often creeps in when energy does not match expectations.',
    selfHelpApproaches: [
      'Use Behavioral Activation: schedule one small, values-aligned 5-to-10-minute activity before waiting to "feel ready."',
      'Keep expectations right-sized to your current energy — protect sleep, daylight exposure, and regular nourishment.',
      'Track subtle mood shifts alongside activities to notice what gently lifts or drains your baseline.',
    ],
    professionalResources:
      'If low mood, loss of interest, or hopelessness lasts two weeks or longer, reaching out to a doctor, licensed mental health clinician, or (for teens/students) a trusted adult or school counselor provides safe, structured support.',
  },
  self_esteem: {
    areaId: 'self_esteem',
    title: 'Self-confidence & boundaries',
    cautiousSubtitle: 'Self-criticism and boundary strain',
    patternsSuggested:
      'Your responses point to a harsh internal critic, social comparison, or saying yes to protect belonging at the expense of your own capacity.',
    everydayImpact:
      'Over-apologizing, avoiding visibility, or absorbing unspoken responsibility gradually erodes confidence and creates quiet resentment.',
    selfHelpApproaches: [
      'Practice compassionate cognitive reframing: respond to self-criticism with the balanced standard you would offer a close friend.',
      'Use concise, respectful boundary scripts ("I cannot take that on this week, though I can help on Friday").',
      'Keep a factual log of small promises kept to yourself rather than relying on external approval.',
    ],
    professionalResources:
      'A counselor or therapist using CBT or Compassion-Focused approaches can help untangle long-standing perfectionism or fear of rejection.',
  },
  stress_burnout: {
    areaId: 'stress_burnout',
    title: 'Stress & emotional exhaustion',
    cautiousSubtitle: 'Stress and emotional exhaustion',
    patternsSuggested:
      'Your responses indicate sustained external pressure without enough psychological recovery time — making it hard to mentally clock out even when tasks pause.',
    everydayImpact:
      'Chronic overload blunts patience, disrupts sleep depth, and shrinks capacity for everyday problem-solving.',
    selfHelpApproaches: [
      'Create a clear 5-minute shutdown ritual separating school/work from personal rest.',
      'Audit current commitments into Must-Do, Delegate/Defer, and Drop to reclaim breathing room.',
      'Protect brief non-screen recovery breaks during the day before exhaustion peaks.',
    ],
    professionalResources:
      'Consider speaking with a supervisor, academic advisor, or counselor about workload pacing if exhaustion persists despite rest.',
  },
  sleep: {
    areaId: 'sleep',
    title: 'Sleep & daily rhythm',
    cautiousSubtitle: 'Sleep-related difficulties',
    patternsSuggested:
      'Your answers highlight irregular timing, late-night stimulation, or difficulty settling into restorative sleep — which closely amplifies attention, worry, and mood strain the next day.',
    everydayImpact:
      'Fragmented or delayed sleep reduces emotional buffering, sharpens stress reactivity, and creates afternoon energy crashes.',
    selfHelpApproaches: [
      'Anchor your wake-up time within a 45-minute window each morning to stabilize your circadian clock.',
      'Build a predictable 25-minute low-light wind-down routine away from stimulating feeds.',
      'Reserve your bed primarily for sleep (stimulus control) — if awake and frustrated after ~20 minutes, step out briefly in dim light.',
    ],
    professionalResources:
      'If insomnia persists for months or includes heavy daytime sleepiness/snoring, consult a primary care clinician or explore CBT-I (Cognitive Behavioral Therapy for Insomnia).',
  },
  relationships: {
    areaId: 'relationships',
    title: 'Relationships & communication',
    cautiousSubtitle: 'Social and communication strain',
    patternsSuggested:
      'Your answers reflect friction around expressing feelings, loneliness, or hesitation to ask for help when carrying heavy things alone.',
    everydayImpact:
      'Holding emotions back to keep the peace can leave you feeling unseen even among people who care about you.',
    selfHelpApproaches: [
      'Use clear "I feel / I need" statements focused on a single concrete request rather than broad critique.',
      'Schedule one low-pressure social touchpoint this week (a walk, shared coffee, or brief check-in call).',
      'Practice asking for one small, specific piece of help to build trust in mutual support.',
    ],
    professionalResources:
      'Interpersonal therapy, family/relationship counseling, or peer support groups can offer safe practice space for healthier communication.',
  },
  life_uncertainty: {
    areaId: 'life_uncertainty',
    title: 'Clarifying what you are experiencing',
    cautiousSubtitle: 'Navigating mixed or unclear signals',
    patternsSuggested:
      'It is completely normal not to have a single neat label for what feels off. Subtle stress, life transitions, sleep debt, and emotional fatigue often blend together.',
    everydayImpact:
      'When everything feels vaguely off, tracking patterns for 7–14 days brings surprising clarity without forcing premature conclusions.',
    selfHelpApproaches: [
      'Use brief daily check-ins (mood, stress, energy, sleep) for two weeks to spot patterns objectively.',
      'Experiment with one low-effort foundational habit at a time and note whether it actually helps.',
      'Use the AI companion to talk through ambiguous situations at your own pace.',
    ],
    professionalResources:
      'An initial conversation with a primary care doctor, campus counselor, or general therapist can help sort through overlapping physical and emotional factors.',
  },
  thriving_growth: {
    areaId: 'thriving_growth',
    title: 'Well-being maintenance & growth',
    cautiousSubtitle: 'Protective habits and personal development',
    patternsSuggested:
      'Your responses indicate steady baseline well-being right now. Preventive routines and intentional self-awareness keep that foundation resilient during future busy seasons.',
    everydayImpact:
      'Even steady periods benefit from purposeful goals, restorative rhythms, and honest reflection on what keeps you grounded.',
    selfHelpApproaches: [
      'Clarify 1–2 personal growth goals aligned with your core values rather than external pressure.',
      'Maintain preventive pillars: consistent sleep, meaningful connection, and weekly reflection.',
      'Notice early warning signs of overload before burnout builds.',
    ],
    professionalResources:
      'Coaching, mentorship, or periodic reflective journaling supports sustained personal development; therapy remains welcome anytime for deeper self-understanding.',
  },
};

export const STRATEGIES: StrategyDefinition[] = [
  {
    id: 'attention_task_bridge',
    areaId: 'attention',
    title: '3-Step Task Start & 15-Minute Focus Block',
    durationLabel: '15 min',
    whySuggested: 'Suggested because starting tasks and sustaining attention felt challenging in your responses.',
    intendedToHelpWith: 'Overcoming task paralysis by shrinking the starting threshold and protecting one short distraction-free window.',
    howToComplete: [
      'Pick ONE avoided task — not your entire list.',
      'Break the first 5 minutes into 3 tiny physical actions (e.g., "Open document, write messy 3-bullet outline").',
      'Run the built-in 15-minute timer with notifications muted, stopping or continuing freely when it ends.',
    ],
    reflectionPrompt: 'Did shrinking the first step make starting easier today?',
    toolId: 'task_breakdown',
  },
  {
    id: 'attention_external_capture',
    areaId: 'attention',
    title: 'Evening Brain-Dump & Top-2 Anchor',
    durationLabel: '6 min',
    whySuggested: 'Suggested to reduce mental clutter, forgetting, and next-day decision fatigue.',
    intendedToHelpWith: 'Offloading working memory onto paper so mornings start with clarity instead of overwhelm.',
    howToComplete: [
      'Write down every loose errand, assignment, or thought still looping in your head.',
      'Circle at most TWO items that genuinely matter tomorrow.',
      'Put the rest into a "Later this week" column so your brain knows they are safe.',
    ],
    reflectionPrompt: 'Did offloading tasks onto a short list ease mental restlessness?',
  },
  {
    id: 'anxiety_worry_container',
    areaId: 'anxiety',
    title: 'Structured Worry Container & Control Sort',
    durationLabel: '10 min',
    whySuggested: 'Suggested because persistent worry and overthinking showed up in your check-in.',
    intendedToHelpWith: 'Interrupting all-day rumination by sorting controllable steps from unchangeable uncertainty.',
    howToComplete: [
      'Write down the specific worry looping right now.',
      'Separate what is within your direct control today from what is out of your hands.',
      'Draft one balanced, realistic perspective and choose one small concrete step if controllable.',
    ],
    reflectionPrompt: 'Did putting the worry onto paper reduce how loud it felt?',
    toolId: 'worry_container',
  },
  {
    id: 'anxiety_paced_breathing',
    areaId: 'anxiety',
    title: '4-4-6 Nervous System Reset & Grounding',
    durationLabel: '5 min',
    whySuggested: 'Suggested to help ease physical tension and difficulty switching off.',
    intendedToHelpWith: 'Physiologically signaling safety through extended exhales and sensory grounding.',
    howToComplete: [
      'Sit comfortably with your shoulders dropped and feet flat on the floor.',
      'Follow the guided 4s inhale, 4s hold, 6s slow exhale pacer for 6 cycles.',
      'Name 3 physical objects you can see and 2 textures you can feel right now.',
    ],
    reflectionPrompt: 'Did your body tension or heart rate settle slightly afterward?',
    toolId: 'paced_breathing',
  },
  {
    id: 'ocd_urge_delay',
    areaId: 'ocd_patterns',
    title: 'Thought Labeling & 10-Minute Urge Delay',
    durationLabel: '10 min',
    whySuggested: 'Suggested because you noted intrusive thoughts or urges to check/repeat actions.',
    intendedToHelpWith: 'Weakening the anxiety-ritual loop by riding out the urge without performing a checking or reassurance ritual.',
    howToComplete: [
      'Notice the urge or intrusive thought and label it neutrally: "My alarm bell is ringing, not an emergency."',
      'Start the 10-minute delay timer instead of immediately checking, repeating, or asking for reassurance.',
      'Shift attention gently to whatever you were doing beforehand and notice how the urge fluctuates.',
    ],
    reflectionPrompt: 'What happened to the intensity of the urge after waiting 10 minutes?',
    toolId: 'urge_delay',
  },
  {
    id: 'mood_behavioral_activation',
    areaId: 'low_mood',
    title: 'Low-Energy Tiny Activation Step',
    durationLabel: '8 min',
    whySuggested: 'Suggested because lowered energy, sadness, or loss of momentum appeared in your responses.',
    intendedToHelpWith: 'Rebuilding gentle momentum through small, doable actions rather than waiting for motivation first.',
    howToComplete: [
      'Open the Tiny-Step Planner and pick an energy-matched action (5–10 minutes max).',
      'Complete just the smallest version (step outside for daylight, drink water, text one friend, or tidy one surface).',
      'Notice any tiny 1-point shift in mood or clarity afterward without judging.',
    ],
    reflectionPrompt: 'How did your energy feel immediately after taking the small step?',
    toolId: 'behavioral_activation',
  },
  {
    id: 'esteem_boundary_practice',
    areaId: 'self_esteem',
    title: 'Compassionate Reframe & Boundary Builder',
    durationLabel: '8 min',
    whySuggested: 'Suggested to counter harsh self-talk or difficulty saying no.',
    intendedToHelpWith: 'Replacing automatic self-criticism with realistic fairness and clear interpersonal boundaries.',
    howToComplete: [
      'Write down one harsh thought or overwhelming request you are carrying today.',
      'Draft a calm, respectful response or balanced self-statement using the guided script builder.',
      'Acknowledge one concrete effort you made today regardless of perfection.',
    ],
    reflectionPrompt: 'Did practicing a clear boundary or balanced statement ease guilt?',
    toolId: 'boundary_script',
  },
  {
    id: 'stress_shutdown_ritual',
    areaId: 'stress_burnout',
    title: '5-Minute Workday / Study Shutdown Ritual',
    durationLabel: '5 min',
    whySuggested: 'Suggested because switching off from academic, work, or family pressure felt difficult.',
    intendedToHelpWith: 'Creating a psychological boundary between effort and genuine rest.',
    howToComplete: [
      'Close open work/study tabs and jot down tomorrow’s single starting point.',
      'Physically change your environment or lighting (step away from the desk, wash hands, change clothes).',
      'Declare the workday closed out loud or mentally so rest does not carry guilt.',
    ],
    reflectionPrompt: 'Did a deliberate closing cue help you switch off more cleanly?',
  },
  {
    id: 'sleep_wind_down',
    areaId: 'sleep',
    title: '25-Minute Screen-Off Wind-Down Anchor',
    durationLabel: '15 min',
    whySuggested: 'Suggested to support deeper sleep onset and steadier next-day energy.',
    intendedToHelpWith: 'Lowering cognitive and blue-light stimulation before bed while keeping wake times consistent.',
    howToComplete: [
      'Set a calm alarm 30 minutes before your target sleep time to park screens across the room.',
      'Use the Wind-Down Builder to check off dim lighting, a warm drink or stretch, and tomorrow’s clothes/bag.',
      'Keep your wake time anchored within 45 minutes tomorrow morning.',
    ],
    reflectionPrompt: 'Did stepping away from screens earlier make falling asleep smoother?',
    toolId: 'sleep_wind_down',
  },
  {
    id: 'relationships_micro_reachout',
    areaId: 'relationships',
    title: 'Honest Low-Pressure Check-In',
    durationLabel: '7 min',
    whySuggested: 'Suggested to ease isolation or difficulty expressing needs with people you trust.',
    intendedToHelpWith: 'Building safe, authentic connection in small, low-stakes moments.',
    howToComplete: [
      'Think of one trusted friend, family member, or peer.',
      'Send a brief, honest message without needing to fix anything ("Thinking of you today — how has your week been?").',
      'If asking for help, keep the request concrete and small.',
    ],
    reflectionPrompt: 'Did reaching out gently lighten the sense of carrying things alone?',
  },
  {
    id: 'uncertainty_pattern_log',
    areaId: 'life_uncertainty',
    title: '2-Minute Daily Pattern Check-In',
    durationLabel: '2 min',
    whySuggested: 'Suggested so you can observe mood, sleep, and stress objectively before drawing conclusions.',
    intendedToHelpWith: 'Turning vague overwhelm into clear, observable daily patterns over 7–14 days.',
    howToComplete: [
      'Log your mood, stress, energy, and sleep ratings once today.',
      'Add one short sentence about what happened right before your energy shifted.',
      'Review the week view on Sunday with curiosity rather than self-judgment.',
    ],
    reflectionPrompt: 'Did tracking your baseline reveal anything surprising today?',
  },
  {
    id: 'growth_values_anchor',
    areaId: 'thriving_growth',
    title: 'Weekly Values & Preventive Habit Check',
    durationLabel: '10 min',
    whySuggested: 'Suggested to protect your steady baseline and support intentional personal growth.',
    intendedToHelpWith: 'Keeping habits aligned with what matters most to you before busy seasons arrive.',
    howToComplete: [
      'Choose one value you want to embody this week (curiosity, steadiness, generosity, craft).',
      'Pick one concrete 10-minute action that expresses that value today.',
      'Note what protects your energy best right now.',
    ],
    reflectionPrompt: 'Did investing 10 minutes in a core value feel energizing?',
  },
];

export const LEARNING_ARTICLES: LearningArticle[] = [
  {
    id: 'learn_adhd_executive',
    areaId: 'attention',
    title: 'Task Paralysis vs. Laziness: How Executive Function Works',
    readTime: '4 min read',
    summary: 'Why wanting to do a task and being able to initiate it are handled by different brain systems — and practical ways to bridge the gap.',
    keyUnderstanding: [
      'Executive functioning governs planning, working memory, emotional regulation, and task initiation.',
      'When a task feels ambiguous or emotionally loaded, the brain treats it like a threat and stalls — this is friction, not a character flaw.',
      'Temporary sleep loss, high stress, and lifelong ADHD traits can all produce executive bottlenecks.',
    ],
    practicalShift:
      'Stop trying to motivate yourself to finish the whole project. Define only the physical micro-action that takes under 90 seconds, then pair it with a 15-minute timer.',
    careBoundary:
      'If distractibility, restlessness, or disorganization began in childhood and persistently impairs school, work, or relationships, a licensed clinician can conduct a comprehensive ADHD evaluation.',
    suggestedStrategyId: 'attention_task_bridge',
  },
  {
    id: 'learn_ocd_intrusive',
    areaId: 'ocd_patterns',
    title: 'Intrusive Thoughts vs. Everyday Perfectionism',
    readTime: '5 min read',
    summary: 'Understanding why unwanted thoughts spike when we fight them, and why reassurance loops keep repetitive urges alive.',
    keyUnderstanding: [
      'Almost everyone experiences random weird or unwanted thoughts; OCD-related patterns happen when the brain mislabels a random thought as urgent danger.',
      'Liking an organized desk or clean notes is preference — OCD involves unwanted distress and rituals performed to reduce fear or a "not just right" feeling.',
      'Checking, counting, or repeatedly asking others for reassurance lowers anxiety for minutes, which reinforces the alarm long-term.',
    ],
    practicalShift:
      'Practice delaying the checking or reassurance urge by 5–10 minutes while reminding yourself: "An uncomfortable thought is not a command."',
    careBoundary:
      'Exposure and Response Prevention (ERP) with a therapist trained in OCD is the most effective clinical treatment when repetitive thoughts or rituals interfere with daily life.',
    suggestedStrategyId: 'ocd_urge_delay',
  },
  {
    id: 'learn_anxiety_worry',
    areaId: 'anxiety',
    title: 'Why Overthinking Feels Protective (and How to Contain It)',
    readTime: '4 min read',
    summary: 'How the mind uses rumination to chase certainty, and why scheduled worry containment outperforms "just stop worrying."',
    keyUnderstanding: [
      'Rumination tricks us into believing that replaying a problem 20 times equals preparing for it.',
      'Suppressing anxious thoughts usually makes them rebound stronger; giving them a designated time boundary lowers background noise.',
      'Somatic signals (tight chest, shallow breath) amplify cognitive worry — calming the body often quiets the mind faster than debate.',
    ],
    practicalShift:
      'Keep a small notepad or Worry Container for recurring "what if" loops, and revisit them only during one 15-minute afternoon window.',
    careBoundary:
      'Evidence-based therapies such as CBT and ACT are well suited when anxiety limits work, social life, or sleep.',
    suggestedStrategyId: 'anxiety_worry_container',
  },
  {
    id: 'learn_mood_activation',
    areaId: 'low_mood',
    title: 'Action Before Motivation: Behavioral Activation Basics',
    readTime: '4 min read',
    summary: 'During low mood, waiting to feel motivated keeps people stuck. Small, structured activity gently restarts emotional momentum.',
    keyUnderstanding: [
      'Low mood naturally shrinks activity, which removes daily sources of mastery and connection — deepening the slump.',
      'Behavioral Activation reverses the loop by choosing tiny, values-aligned actions matched to real current energy.',
      'The goal is contact with life (a 5-minute walk, sunlight, warm meal), not forced cheerfulness.',
    ],
    practicalShift:
      'Rate a tiny action before and after doing it for 8 minutes — notice subtle shifts rather than demanding instant joy.',
    careBoundary:
      'Persistent sadness, hopelessness, or loss of interest lasting two weeks or more deserves warm support from a doctor, counselor, or trusted adult.',
    suggestedStrategyId: 'mood_behavioral_activation',
  },
  {
    id: 'learn_sleep_rhythm',
    areaId: 'sleep',
    title: 'Sleep Architecture, Wake Anchors, and Stimulus Control',
    readTime: '4 min read',
    summary: 'Two evidence-based CBT-I principles that repair sleep quality more reliably than chasing an early bedtime.',
    keyUnderstanding: [
      'Sleep drive builds from the moment you wake up; varying wake times by 3+ hours on weekends creates social jetlag.',
      'Lying awake frustrated in bed trains your brain to associate the mattress with alertness.',
      'Late-night scrolling delays melatonin and keeps emotional processing unresolved until lights-out.',
    ],
    practicalShift:
      'Anchor your wake-up time first, and build a consistent 25-minute low-light transition before bed.',
    careBoundary:
      'Chronic insomnia or persistent unrefreshing sleep warrants checking with a physician or CBT-I specialist.',
    suggestedStrategyId: 'sleep_wind_down',
  },
  {
    id: 'learn_burnout_boundaries',
    areaId: 'stress_burnout',
    title: 'Recovering From Chronic Overload and Boundary Fatigue',
    readTime: '4 min read',
    summary: 'How chronic stress differs from acute busyness, and why psychological detachment matters even on busy weeks.',
    keyUnderstanding: [
      'Burnout builds when high effort continues without emotional closure or clear stopping cues.',
      'Passive scrolling rarely restores depleted attention; genuine rest involves closing mental loops and stepping out of performance mode.',
      'Setting clear, respectful boundaries protects both your health and the quality of your commitments.',
    ],
    practicalShift:
      'End each workday or study block with a 5-minute physical shutdown ritual so your nervous system registers safety.',
    careBoundary:
      'If chronic exhaustion persists alongside hopelessness or physical symptoms, consult a healthcare professional.',
    suggestedStrategyId: 'stress_shutdown_ritual',
  },
];
