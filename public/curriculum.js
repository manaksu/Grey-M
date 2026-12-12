const CURRICULUM = [
  {
    unit: 'Foundations',
    weeks: [
      { title: 'What neuroscience studies', focus: 'Get the map before the territory: the levels of analysis, from molecules to behaviour, and how the nervous system divides into central and peripheral parts.', concepts: ['Levels of analysis', 'CNS vs PNS', 'Brain, spinal cord, nerves', 'How to read a neuroscience paper'] },
      { title: 'Orienting in the brain', focus: 'Learn the vocabulary of direction and the major divisions so later anatomy has somewhere to land.', concepts: ['Anatomical planes and directions', 'Forebrain, midbrain, hindbrain', 'Grey vs white matter', 'Ventricles and CSF'] },
      { title: 'Neurons and glia', focus: 'Meet the cells. Learn the parts of a neuron and what each kind of glial cell does.', concepts: ['Soma, dendrites, axon, terminals', 'Neuron classes by shape and function', 'Astrocytes, oligodendrocytes, microglia', 'Blood-brain barrier'] },
      { title: 'The neuron doctrine', focus: 'Study how Cajal and Golgi argued over whether the brain is a web or separate cells, and how staining settled it.', concepts: ['Golgi stain', 'Reticular theory vs neuron doctrine', 'Dynamic polarisation', 'Reading Cajal\'s drawings'] },
      { title: 'The resting membrane potential', focus: 'Understand why a neuron at rest is electrically charged: ion gradients, pumps and selective permeability.', concepts: ['Na⁺/K⁺ pump', 'Equilibrium potential', 'Nernst equation', 'Goldman equation'] },
      { title: 'The action potential', focus: 'Follow a spike step by step, and why it is all-or-none.', concepts: ['Threshold', 'Voltage-gated Na⁺ and K⁺ channels', 'Refractory periods', 'Hodgkin–Huxley experiments'] },
      { title: 'Propagation and myelin', focus: 'See how a spike travels down an axon and why myelin makes it faster.', concepts: ['Cable properties', 'Saltatory conduction', 'Nodes of Ranvier', 'Demyelinating disease (MS)'] },
      { title: 'Review: foundations', focus: 'Consolidate weeks 1–7. Redraw a neuron from memory and explain a spike out loud without notes.', concepts: ['Self-quiz', 'Concept map', 'Revisit low-confidence entries'] }
    ]
  },
  {
    unit: 'Synapses and signalling',
    weeks: [
      { title: 'The synapse', focus: 'Compare electrical and chemical synapses and learn the anatomy of the gap between cells.', concepts: ['Gap junctions', 'Presynaptic and postsynaptic sides', 'Synaptic cleft', 'Sherrington and the synapse'] },
      { title: 'Neurotransmitter release', focus: 'Trace how calcium entry turns an electrical signal into vesicles fusing with the membrane.', concepts: ['Voltage-gated Ca²⁺ channels', 'Vesicle cycle', 'SNARE proteins', 'Quantal release (Katz)'] },
      { title: 'Receptors and integration', focus: 'Learn how the receiving neuron adds up thousands of inputs to decide whether to fire.', concepts: ['Ionotropic vs metabotropic', 'EPSPs and IPSPs', 'Spatial and temporal summation', 'Axon hillock'] },
      { title: 'Glutamate and GABA', focus: 'Study the brain\'s main excitatory and inhibitory transmitters and why their balance matters.', concepts: ['AMPA, NMDA receptors', 'GABA-A, GABA-B', 'Excitotoxicity', 'Excitation–inhibition balance'] },
      { title: 'Modulatory systems', focus: 'Map the diffuse systems that set the brain\'s overall state: where they start and what they tune.', concepts: ['Dopamine', 'Serotonin', 'Noradrenaline', 'Acetylcholine'] },
      { title: 'Hormones and the brain', focus: 'Connect the nervous and endocrine systems through the hypothalamus and pituitary.', concepts: ['Neuropeptides', 'HPA axis and stress', 'Oxytocin and vasopressin', 'Feedback loops'] },
      { title: 'Drugs and the synapse', focus: 'Use pharmacology to test what you know: how common drugs act on release, receptors and reuptake.', concepts: ['Agonists and antagonists', 'Reuptake inhibitors (SSRIs)', 'Caffeine, nicotine, alcohol', 'Tolerance'] },
      { title: 'Review: synapses', focus: 'Consolidate weeks 9–15. Explain one drug\'s effect from vesicle to behaviour.', concepts: ['Self-quiz', 'Trace a signal across a synapse', 'Revisit low-confidence entries'] }
    ]
  },
  {
    unit: 'Neuroanatomy and development',
    weeks: [
      { title: 'The cerebral cortex', focus: 'Learn the lobes, the six cortical layers and how areas are mapped.', concepts: ['Frontal, parietal, temporal, occipital', 'Cortical layers', 'Brodmann areas', 'Primary vs association cortex'] },
      { title: 'Below the cortex', focus: 'Study the structures under the cortex that relay, select and regulate.', concepts: ['Thalamus', 'Basal ganglia', 'Hypothalamus', 'Limbic structures'] },
      { title: 'Brainstem and cranial nerves', focus: 'Cover the structures that keep you alive and the twelve cranial nerves.', concepts: ['Midbrain, pons, medulla', 'Reticular formation', 'Cranial nerves I–XII', 'Vital reflexes'] },
      { title: 'Spinal cord and autonomic system', focus: 'Learn the spinal cord\'s organisation and the sympathetic and parasympathetic divisions.', concepts: ['Dorsal and ventral roots', 'Spinal tracts', 'Sympathetic vs parasympathetic', 'Enteric nervous system'] },
      { title: 'How a brain is built', focus: 'Follow development from neural tube to wired circuits.', concepts: ['Neurulation', 'Neurogenesis and migration', 'Axon guidance', 'Synaptic pruning and critical periods'] },
      { title: 'Review: anatomy', focus: 'Consolidate weeks 17–21. Label a blank brain diagram and a spinal cross-section.', concepts: ['Self-quiz', 'Blank-diagram drills', 'Revisit low-confidence entries'] }
    ]
  },
  {
    unit: 'Sensory systems',
    weeks: [
      { title: 'Principles of sensation', focus: 'Learn the shared logic of every sense: transduction, receptive fields and coding.', concepts: ['Transduction', 'Receptive fields', 'Labelled lines vs population codes', 'Adaptation'] },
      { title: 'Vision I: the retina', focus: 'Start with the eye: photoreceptors and the first processing in the retina.', concepts: ['Rods and cones', 'Phototransduction', 'Ganglion cells, ON/OFF', 'Centre–surround'] },
      { title: 'Vision II: the visual cortex', focus: 'Follow the signal through thalamus to cortex and into the two visual streams.', concepts: ['LGN', 'V1 and orientation tuning (Hubel & Wiesel)', 'Ventral "what" stream', 'Dorsal "where/how" stream'] },
      { title: 'Hearing and balance', focus: 'See how the inner ear turns vibration and head movement into neural signals.', concepts: ['Cochlea and hair cells', 'Tonotopy', 'Sound localisation', 'Vestibular system'] },
      { title: 'Touch and pain', focus: 'Study the body\'s map of itself and how pain is signalled and modulated.', concepts: ['Mechanoreceptors', 'Somatosensory cortex and homunculus', 'Nociceptors', 'Gate control theory'] },
      { title: 'Taste and smell', focus: 'Cover the chemical senses and their direct links to emotion and memory.', concepts: ['Taste receptors', 'Olfactory receptors and bulb', 'Flavour', 'Smell and memory'] },
      { title: 'Review: senses', focus: 'Consolidate weeks 23–28. Compare transduction across three senses in one table.', concepts: ['Self-quiz', 'Comparison table', 'Revisit low-confidence entries'] }
    ]
  },
  {
    unit: 'Motor systems',
    weeks: [
      { title: 'Spinal motor control', focus: 'Begin with movement at its simplest: motor neurons, muscles and reflexes.', concepts: ['Motor units', 'Stretch reflex', 'Central pattern generators', 'Neuromuscular junction'] },
      { title: 'Motor cortex', focus: 'Learn how the cortex plans and commands voluntary movement.', concepts: ['Primary motor cortex', 'Premotor and supplementary areas', 'Corticospinal tract', 'Population coding of direction'] },
      { title: 'Basal ganglia', focus: 'Study how the basal ganglia select actions, and what goes wrong in Parkinson\'s.', concepts: ['Direct and indirect pathways', 'Dopamine and the striatum', 'Parkinson\'s disease', 'Huntington\'s disease'] },
      { title: 'Cerebellum', focus: 'Learn how the cerebellum fine-tunes movement, starting with the Purkinje cell Cajal drew.', concepts: ['Purkinje cells', 'Climbing and mossy fibres', 'Error correction', 'Motor learning'] },
      { title: 'Review: movement', focus: 'Consolidate weeks 30–33. Trace one reach from intention to muscle.', concepts: ['Self-quiz', 'Pathway tracing', 'Revisit low-confidence entries'] }
    ]
  },
  {
    unit: 'Brain and behaviour',
    weeks: [
      { title: 'Homeostasis and drives', focus: 'See how the hypothalamus keeps the body in balance and drives hunger and thirst.', concepts: ['Set points', 'Feeding circuits', 'Leptin and ghrelin', 'Thermoregulation'] },
      { title: 'Sleep and circadian rhythms', focus: 'Learn the stages of sleep, the body clock and why sleep matters for the brain.', concepts: ['Suprachiasmatic nucleus', 'NREM and REM', 'Sleep–wake switch', 'Sleep and memory'] },
      { title: 'Emotion', focus: 'Study how the brain generates and regulates emotion, centred on the amygdala.', concepts: ['Amygdala and fear', 'Fear conditioning', 'Prefrontal regulation', 'Theories of emotion'] },
      { title: 'Reward and motivation', focus: 'Follow the dopamine reward system and how addiction hijacks it.', concepts: ['Mesolimbic pathway', 'Reward prediction error', 'Wanting vs liking', 'Addiction'] },
      { title: 'Memory systems', focus: 'Learn the kinds of memory and the role of the hippocampus, starting with patient H.M.', concepts: ['Declarative vs procedural', 'Patient H.M.', 'Hippocampus and consolidation', 'Working memory'] },
      { title: 'Synaptic plasticity', focus: 'Go down to the synapse to see how experience changes connections.', concepts: ['Hebb\'s rule', 'Long-term potentiation', 'NMDA receptor as coincidence detector', 'LTD'] },
      { title: 'Review: behaviour', focus: 'Consolidate weeks 35–40. Explain how a single bad experience becomes a lasting fear.', concepts: ['Self-quiz', 'Synthesis essay', 'Revisit low-confidence entries'] }
    ]
  },
  {
    unit: 'Cognition',
    weeks: [
      { title: 'Attention', focus: 'Study how the brain selects what to process and ignore.', concepts: ['Bottom-up vs top-down', 'Spatial neglect', 'Frontoparietal network', 'Attentional blink'] },
      { title: 'Language', focus: 'Learn the language networks and what aphasias reveal about them.', concepts: ['Broca\'s and Wernicke\'s areas', 'Aphasias', 'Lateralisation', 'Split-brain studies'] },
      { title: 'Executive function', focus: 'Explore the prefrontal cortex: planning, inhibition and flexible control.', concepts: ['Prefrontal cortex', 'Phineas Gage', 'Inhibitory control', 'Task switching'] },
      { title: 'Decision-making', focus: 'See how the brain weighs evidence and value to choose.', concepts: ['Evidence accumulation', 'Value signals', 'Orbitofrontal cortex', 'Biases and heuristics'] },
      { title: 'Consciousness', focus: 'Survey what neuroscience can and cannot yet say about awareness.', concepts: ['Neural correlates of consciousness', 'Global workspace theory', 'Blindsight', 'Anaesthesia and coma'] },
      { title: 'Review: cognition', focus: 'Consolidate weeks 42–46. Pick one cognitive ability and map every region involved.', concepts: ['Self-quiz', 'Region map', 'Revisit low-confidence entries'] }
    ]
  },
  {
    unit: 'Disease, methods and synthesis',
    weeks: [
      { title: 'Neurodegeneration', focus: 'Study the diseases where neurons die, and the common threads between them.', concepts: ['Alzheimer\'s disease', 'Parkinson\'s disease', 'ALS', 'Protein misfolding'] },
      { title: 'Psychiatric disorders', focus: 'Look at what is known about the biology of mental illness and its treatment.', concepts: ['Depression', 'Schizophrenia', 'Anxiety disorders', 'Mechanisms of treatment'] },
      { title: 'Injury and recovery', focus: 'Learn what stroke and trauma do to the brain, and how plasticity supports recovery.', concepts: ['Stroke', 'Traumatic brain injury', 'Neuroplasticity in recovery', 'Rehabilitation'] },
      { title: 'How we study the brain', focus: 'Survey the tools behind everything you have read this year, and what each can and cannot show.', concepts: ['EEG and MEG', 'fMRI', 'Optogenetics', 'Connectomics'] },
      { title: 'Year in review', focus: 'Look back across the year. Revisit your weakest topics and write a one-page summary of how the brain works.', concepts: ['Revisit low-confidence entries', 'One-page synthesis', 'Plan your next year'] }
    ]
  }
];

const PLAN_WEEKS = CURRICULUM.flatMap((unit, unitIndex) =>
  unit.weeks.map(week => ({ ...week, unit: unit.unit, unitIndex }))
);
