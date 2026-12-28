import type { CourseMaterialRecord, FlashcardDeckRecord } from './types';

export const PREBUILT_MATERIALS: CourseMaterialRecord[] = [
  {
    id: 'prebuilt-mat-GES107',
    ownerId: 'local',
    courseId: 'GES107',
    courseCode: 'GES107',
    title: 'GES 107 Comprehensive Academic Study Guide',
    fileName: 'GES_107_Study_Guide.pdf',
    fileType: 'pdf',
    fileSizeBytes: 1192028,
    pageCount: 29,
    pdfUrl: '/assets/aistudio/GES_107_Study_Guide_b378c1ac.pdf',
    isPrebuilt: true,
    bookmarked: false,
    reviewed: false,
    keyPoints: [
      'WHO Health Definition & 3 Pillars',
      'Carbohydrates, Lipids & PEM (Kwashiorkor vs Marasmus)',
      'Vitamins, Minerals & Deficiencies',
      'Chain of Infection & Nosocomial Control',
      'Reproductive System, Cycles & Tanner Staging',
      'Adolescent Sexual Risk & Cervical Ectropion',
      'STIs, GUD Differential & PPNG Resistance',
      'HIV/AIDS Virology, 5 Cs & HAART Classes',
      'Sickle Cell Disease Genetics & 4 Crises',
      'Pharmacology, RDU & PCN/NAFDAC/NDLEA',
    ],
    excerptText:
      'Complete 29-page GES 107 academic study guide synthesizing Modules 1 through 9 plus Master Revision Matrix. Open the Original PDF tab to browse all tables, clinical matrices, and mechanism callouts directly.',
    summaryMarkdown: `# GES 107: Healthy Living, Nutrition, Microbiology, Reproductive Health & Pharmacology

## Module 1: Healthy Living & Lifestyle Determinants
- **WHO Definition of Health**: A complete state of physical, mental, and social well-being, not merely the absence of disease or infirmity.
- **Three Foundational Pillars**: **Eat well** (balanced meals, fiber, water), **Rest well** (~8 hours restorative sleep daily), and **Exercise well** (≥30 minutes moderate physical activity daily).
- **Chronic Stress Cascade**: Prolonged stressors activate the **HPA axis**, sustaining cortisol/catecholamine release that suppresses leukocyte proliferation, NK cell cytotoxicity, and immunity.

## Module 2: Human Nutrition & Metabolic Health
- **Carbohydrate Sweetness Hierarchy**: Fructose > Sucrose > Glucose > Lactose > Dextrin > Starch. Provides **4 kcal/g** (lipids **9 kcal/g**, proteins **4 kcal/g**).
- **Kwashiorkor vs. Marasmus**:
  - *Kwashiorkor*: Severe **protein deficit** with adequate calories → hypoalbuminemia → **pitting edema**, reddish hair, flaky paint dermatosis, apathy.
  - *Marasmus*: Severe deficit of **both protein and total calories** → extreme muscle/fat wasting, "old man" facies, **no edema**, alert/ravenous.
- **Vitamins**: Fat-soluble (**A, D, E, K** — stored in liver/adipose) vs. water-soluble (**B-complex, C** — daily intake). Key deficiencies: Vit A (night blindness), Vit D (rickets/osteomalacia), Vit K (bleeding), B1 (beriberi), B3 (pellagra: 3 Ds), B9 (megaloblastic anemia / neural tube defects), B12 (pernicious anemia), Vit C (scurvy).
- **Minerals**: Macro (>100 mg/day: Ca, K, Na, Mg, P) and Micro (<100 mg/day: Fe, I, Zn). Iodine deficiency causes goiter and neonatal cretinism.

## Module 3: Microbiology & Infection Control
- **Classes**: Bacteria (cocci/bacilli/vibrios/spirochetes), Fungi, Protozoa, Rickettsiae (intracellular, vector-borne), and Viruses (obligate intracellular, resistant to antibiotics).
- **8 Disease-Producing Characteristics**: Invasiveness, pathogenicity, virulence, infectious dose, viability in free state, host specificity, antigenic variation, antimicrobial resistance.
- **6-Link Chain of Infection**: Infectious Agent → Reservoir → Portal of Exit → Mode of Transmission → Portal of Entry → Susceptible Host. Hand hygiene is the single most effective control against **nosocomial infections**.

## Module 4: Human Reproductive System
- **Male Ducts & Fluids**: Seminiferous tubules → rete testis → epididymis → vas deferens → ejaculatory duct → urethra. Semen: 60% seminal vesicle, 30% prostatic fluid, 10% sperm.
- **Ovarian & Uterine Cycles**: Follicular (FSH), **Ovulation (Day 14 LH surge)**, Luteal (corpus luteum progesterone); Menstrual, Proliferative (estrogen), Secretory (progesterone).
- **Abnormal Menstrual Patterns**: Menorrhagia (>80 mL or >7 days), Metrorrhagia (intermenstrual), Polymenorrhea (<21 days), Oligomenorrhea (>35 days), Amenorrhea (>6 months).
- **Tanner Staging (1–5)**: First sign in girls = **thelarche** (breast budding, age 10–11); first sign in boys = scrotal thinning/enlargement (age 10–11). Menopause mean age = **51 years** (confirmed after 12 months amenorrhea).

## Module 5: Human Sexuality & Adolescent Risk
- **WHO Adolescence**: Ages **10–19 years** (Youth 15–24; Young Persons 10–24). AYP constitute **37.1%** of Nigeria's population.
- **Cervical Ectropion**: Delicate columnar epithelium on the outer ectocervix in adolescent females increases vulnerability to STIs (gonorrhea, chlamydia, HPV).
- **5 Major Risk Behaviors**: Early sexual debut, casual partners, multiple partners, inconsistent condom use, and psychoactive substance abuse (alcohol most common).

## Module 6: STIs & Clinical Management
- **Genital Ulcer Disease (GUD) Differential**:
  - *Primary Syphilis (T. pallidum)*: Single, clean, firm **painless chancre**.
  - *Chancroid (H. ducreyi)*: Multiple, soft, necrotic, **severely painful** ulcers + tender bubo.
  - *Genital Herpes (HSV-2)*: Clustered painful vesicles/shallow ulcers.
  - *LGV (C. trachomatis L1–L3)*: Transient small ulcer + Groove sign/large buboes.
- **PPNG Resistance**: **98.6%** of *N. gonorrhoeae* isolates in Ibadan resist penicillin via beta-lactamase. Treat with single-dose Ceftriaxone or Quinolones using **DOT (Directly Observed Therapy)**.
- **HIV Synergy**: Ulcerative STIs elevate HIV transmission risk up to **100-fold** via barrier disruption and CD4+ recruitment.

## Module 7: HIV/AIDS & HCT Protocols
- **Virology**: Enveloped retrovirus; **GP120** binds CD4 + CCR5/CXCR4, **GP41** mediates fusion, p24 capsid, RNA genome + Reverse Transcriptase, Integrase, Protease.
- **WHO Clinical Staging**: Stage I (asymptomatic/PGL), Stage II (minor mucocutaneous), Stage III (>10% weight loss, chronic diarrhea >1m, pulmonary TB), Stage IV (AIDS: PCP, toxoplasmosis, Kaposi's sarcoma, cryptococcal meningitis, HIV wasting).
- **5 Cs of HCT**: Informed **Consent**, **Confidentiality**, **Counseling**, **Correct** results, **Connection** to care. **Window period**: 4–6 weeks. Infants <18 months require **DNA PCR**.
- **HAART Classes**: NRTIs/NtRTIs (TDF, 3TC, FTC, AZT), NNRTIs (EFV, NVP), PIs (LPV/r, ATV/r), INSTIs (DTG, RAL). Standard regimen: 2 NRTIs + INSTI or NNRTI.

## Module 8: Sickle Cell Disease (SCD)
- **Molecular Defect**: Point mutation (**GAG → GTG**) on codon 6 of the beta-globin gene (chromosome 11), substituting hydrophobic **Valine** for hydrophilic **Glutamic Acid**.
- **Mendelian Cross**: HbAS × HbAS → **25% HbAA, 50% HbAS, 25% HbSS**. HbS persists via **balanced polymorphism** (malaria survival advantage for HbAS carriers).
- **4 Acute Crises**: **Vaso-occlusive** (pain/dactylitis/ACS/stroke), **Sequestration** (rapid splenic pooling/shock), **Aplastic** (Parvovirus B19, absent reticulocytes), and **Hemolytic** (deep jaundice/hemoglobinuria).
- **Key Drug**: **Hydroxyurea** induces fetal hemoglobin (**HbF**), reducing sickling frequency.

## Module 9: Pharmacology, RDU & Nigerian Regulators
- **Key Concepts**: Generic vs. Brand name; **POM** (prescription-only) vs. **OTC**; **ADME** (Absorption, Distribution, Metabolism via CYP450, Excretion); **ADR** vs. expected side effects; **Pharmacovigilance** (NPC under NAFDAC).
- **Nigerian Drug Regulators**:
  - **PCN (1992)**: Regulates pharmacy profession & ethics.
  - **NAFDAC (1993)**: Controls food, drugs, cosmetics & packaged water.
  - **NDLEA (CAP 253, 1989)**: Enforces illicit narcotics laws.`,
  },
  {
    id: 'prebuilt-mat-PSY292',
    ownerId: 'local',
    courseId: 'PSY292',
    courseCode: 'PSY292',
    title: 'PSY 292 Industrial & Personnel Psychology Guide',
    fileName: 'PSY_292_Study_Guide.pdf',
    fileType: 'pdf',
    fileSizeBytes: 516277,
    pageCount: 19,
    pdfUrl: '/assets/aistudio/PSY_292_Study_Guide_17c36c98.pdf',
    isPrebuilt: true,
    bookmarked: false,
    reviewed: false,
    keyPoints: [
      'Research vs Practice Duality & 7 Essential Duties',
      'IV/DV/EV & Internal vs Ecological Validity',
      'Recruitment, Selection & Placement Triad',
      'Criterion Relevance, Deficiency & Contamination',
      'Job Analysis: Description, Specification, Evaluation & KSAOs',
      'Selection Utility, Base Rate & 4 Multi-Instrument Models',
      'Training, Mentoring & Kirkpatrick 4 Levels',
      '6 Appraisal Methods & Rating Biases',
    ],
    excerptText:
      'Complete 19-page PSY 292 study guide covering Modules 1 through 9 (University of Ibadan DLC). Switch to Original PDF to read all comparison tables and callouts.',
    summaryMarkdown: `# PSY 292: Industrial and Personnel Psychology

## Module 1: Intro & Dual Contexts
- **Dual Contexts**: *Scientific Research* (validating theories, predictors, satisfaction scales) and *Applied Practice* (selection, training, appraisal, ergonomics).
- **7 Essential Duties**: Scientific selection/placement, employee training, performance evaluation & reward systems, ergonomic work environment design, positive employee-management relations, boosting morale/motivation, building productive human capital.

## Module 2: Research Methodologies
- **7-Step Pipeline**: Problem identification → operationalization/literature review → hypothesis → sound instruments → setting/sampling → data collection & stats → reporting & policy implementation.
- **Variables**: **IV** (manipulated cause), **DV** (measured outcome), **EV** (extraneous nuisance controlled via randomization/ANCOVA).
- **Validity Trade-off**: *Laboratory experiments* maximize **internal validity**; *field settings* maximize **external/ecological validity**.

## Module 3: Evolving Work Environment & Personnel Triad
- **6 Modern Features**: Workforce diversity, downsizing/lean structures, competition for top talent, global integration, short-term/contractual work, pervasive digitization/automation.
- **Recruitment → Selection → Placement**: Attracting applicant pool → filtering best candidates → matching hires to roles for optimal **Person-Job Fit**.

## Module 4: Criterion Dynamics
- **Ultimate vs. Actual Criterion**: *Relevance* (overlap), *Deficiency* (missed important dimensions), *Contamination* (external noise/bias corrupting the metric).
- **Composite vs. Independent**: Single combined score simplifies decisions but can mask severe weakness in one critical area (e.g. safety).

## Module 5: Job Analysis & HR Applications
- **3 Core Outcomes**:
  - **Job Description**: Tasks, tools, duties, reporting lines.
  - **Job Specification**: Required **KSAOs** (Knowledge, Skills, Abilities, Other attributes).
  - **Job Evaluation**: Relative monetary worth/pay grade of the role.
- **8 Methods**: Archival review, direct observation, work participation, electronic monitoring, task checklists, work diaries, structured interviews (SMEs), standardized questionnaires (PAQ, CMQ).

## Module 6: Selection Instruments & Utility Models
- **3 Utility Determinants**: Predictive validity (*r*), **Base rate** (utility peaks near moderate ~50%), and **Selection ratio** (openings / applicants; low ratio increases utility).
- **4 Multiple-Instrument Models**:
  - *Compensatory*: **Multiple Regression** (high score in one offsets low score in another).
  - *Non-Compensatory*: **Profile Matching**, **Multiple Cut-off** (minimum on all tests), **Multiple-Hurdle** (sequential stages; cost-effective).
- **6-Stage Hiring Sequence**: Preliminary screening → application blanks → selection testing → reference checks → selection interview → medical exam.

## Module 7: Training, Mentoring & Evaluation
- **Off-the-Job vs. OJT**: Off-the-job offers distraction-free focus (costly, transfer gap); OJT is low-cost and immediately relevant (disruptive, inconsistent).
- **Mentoring**: 5 benefits (onboarding, tacit knowledge, faster career mobility, succession pipeline, retention) vs. 5 pitfalls (favoritism, exploitation, displacement anxiety, mismatch, boundary issues).
- **Kirkpatrick's 4 Levels**: 1. **Reaction**, 2. **Learning**, 3. **Behavior** (transfer), 4. **Results** (ROI/productivity).
- **6-Stage Instructional Design**: TNA (organizational/task/person/demographic) → objectives → design → methods/trainers → implementation → evaluation.

## Module 8: Performance Evaluation & Biases
- **6 Methods**: 360-degree multi-rater, Work standard, Essay, **Forced-choice rating** (reduces leniency/halo biases), Graphic rating scale, Critical incidents.
- **4 Rating Biases**: **Leniency/severity**, **central tendency** (rating all "average"), **halo effect** (one trait colors all), **recency effect** (over-weighting recent events).`,
  },
  {
    id: 'prebuilt-mat-POS216',
    ownerId: 'local',
    courseId: 'POS216',
    courseCode: 'POS216',
    title: 'POS 216 International Political System & Africa II Guide',
    fileName: 'POS_216_Study_Guide.pdf',
    fileType: 'pdf',
    fileSizeBytes: 564708,
    pageCount: 29,
    pdfUrl: '/assets/aistudio/POS_216_Study_Guide_568b0e6a.pdf',
    isPrebuilt: true,
    bookmarked: false,
    reviewed: false,
    keyPoints: [
      'IGO / INGO / TO & Tripartite Structure',
      'League of Nations (1920) & Abyssinia 1935 Failure',
      'UN (1945), 6 Organs, P5 Veto & Ezulwini Consensus',
      'OAU (1963) → AU (2002), Art 4(h) & APSA',
      'Arab League Dual Membership Paradox',
      'NATO (1949, Art 5) vs Warsaw Pact (1955–1991)',
      'EU Evolution & Lomé → Cotonou/EPAs',
      'ECOWAS (1975), ECOMOG & AES',
      'OPEC (1960), Seven Sisters & 1973 Embargo',
      'Amnesty International, Foreign Aid, Prebisch-Singer TOT & MNCs',
    ],
    excerptText:
      'Complete 29-page POS 216 academic study guide covering 14 core institutions/themes plus Module 15 Master Cross-Module Matrix.',
    summaryMarkdown: `# POS 216: International Political System and Africa II

## Module 1: International Organizations (IOs)
- **Definitions**: Hartman (structures created by states for formal dealings); Northedge (20th-century expedients subject to sovereignty).
- **3 Types**: **IGOs** (treaty-based by states: UN, AU, ECOWAS), **INGOs** (private/voluntary: Amnesty International), **TOs** (transnational entities: MNCs, religious bodies).
- **Tripartite Structure**: **Assembly** (plenary), **Council** (executive committee), **Secretariat** (permanent bureaucracy).

## Module 2: League of Nations (1920)
- Covenant comprised the first 26 articles of the Treaty of Versailles (Jan 10, 1920). African members: **Ethiopia (1923), Liberia, Egypt**.
- **Fatal Flaws**: US non-ratification, **unanimity rule (Art. 5)**, no standing army, Great Power appeasement (**1935 Italian invasion of Ethiopia/Abyssinia**).

## Module 3: United Nations (Oct 24, 1945)
- **6 Principal Organs**: General Assembly (193 states), Security Council (15 members: **P5** US, UK, France, Russia, China + 10 elected), ECOSOC (54), Trusteeship Council (suspended 1994), ICJ (15 judges, The Hague), Secretariat (SG, Art. 99).
- **Art. 27 Veto**: Substantive decisions need 9/15 votes including **all 5 P5 concurring** (abstention ≠ veto).
- **Ezulwini Consensus**: AU's demand for **2 permanent veto-wielding UNSC seats** for Africa.

## Module 4: African Union (July 9, 2002)
- Replaced OAU (May 25, 1963; compromise between **Casablanca** unionists and **Monrovia** gradualists).
- **Paradigm Shift**: Replaced strict non-interference with **non-indifference** — **Article 4(h)** grants legal right to intervene for war crimes, genocide, and crimes against humanity.
- **APSA**: Peace & Security Council (PSC, 15 members), CEWS, Panel of the Wise, African Standby Force (ASF), Peace Fund.

## Module 5: Arab League (Mar 22, 1945)
- 22 members including **10 African states** (Egypt, Libya, Tunisia, Algeria, Morocco, Sudan, Mauritania, Somalia, Djibouti, Comoros).
- Creates the **Dual Membership Paradox**: divided loyalties and friction between Arab North Africa and Sub-Saharan Pan-African agendas.

## Modules 6 & 7: NATO vs. Warsaw Pact
- **NATO (Apr 4, 1949)**: Collective self-defense (**Article 5** — invoked once after 9/11). 2011 **Libya intervention** (UNSC Res 1973) drew AU backlash for exceeding mandate and fueling Sahel instability.
- **Warsaw Pact (May 14, 1955)**: Triggered by West Germany joining NATO. **Otunbanjo Dual Thesis**: (1) external defense counterweight, (2) internal Soviet hegemonic control (Hungary 1956, Czechoslovakia 1968, **Brezhnev Doctrine**). Dissolved July 1, 1991.

## Module 8: European Union (EU)
- Evolution: ECSC (1951) → **Treaty of Rome / EEC (1957)** → **Maastricht Treaty (1993)** (EU, Euro, CFSP). 6 core organs: European Council, Council of the EU, Commission, Parliament, CJEU, ECB.
- **EU-Africa Trade**: Shift from non-reciprocal **Yaoundé/Lomé (1975–2000)** preferences to reciprocal **Cotonou & EPAs (2000–present)** exposes fragile African industries to European imports.

## Module 9: ECOWAS (May 28, 1975)
- Lagos Treaty, 15 West African states. Key pillars: **1979 Free Movement Protocol** (tested by 1983 expulsion), **ECOMOG** (Liberia 1990, Sierra Leone 1997), ECOWAS Court (Abuja).
- Current crises: Anglophone/Francophone divide, delayed *Eco* currency, coup contagion and **Alliance of Sahel States (AES)** (Mali, Burkina Faso, Niger).

## Module 10: OPEC (Sep 1960, Baghdad)
- Formed to break the **Seven Sisters** Western oil cartel. African members: Libya (1962), Algeria (1969), Nigeria (1971), Angola (2007).
- **1973 Oil Embargo** quadrupled oil prices ($3 → ~$12/bbl). Challenges: quota cheating, price volatility, **Dutch Disease**.

## Module 11: Amnesty International (1961)
- Founded by **Peter Benenson** (*"The Forgotten Prisoners"*). Advocates for **Prisoners of Conscience**.
- **Strict Financial Independence Rule**: accepts **no government funds** to preserve impartiality. Won **1977 Nobel Peace Prize**; operates Urgent Action Network (48-hour alerts).

## Modules 12–14: Aid, Trade & MNCs
- **Foreign Aid**: Grants, concessional loans, technical assistance, **tied aid**, **SAP conditionalities**, Dambisa Moyo's *Dead Aid* dependency critique.
- **International Trade**: **Prebisch-Singer Hypothesis** — primary commodity **Terms of Trade** (Export Price Index / Import Price Index × 100) decline long-term relative to manufactures. Countered by **AfCFTA (2019)**.
- **MNCs**: Issues of **transfer pricing**, profit repatriation, Niger Delta environmental externalities. Mitigated by laws like Nigeria's **2010 Oil & Gas Local Content Act**.`,
  },
  {
    id: 'prebuilt-mat-PSY226',
    ownerId: 'local',
    courseId: 'PSY226',
    courseCode: 'PSY226',
    title: 'PSY 226 Personality Theories & Assessment Guide',
    fileName: 'PSY_226_Study_Guide.pdf',
    fileType: 'pdf',
    fileSizeBytes: 551884,
    pageCount: 22,
    pdfUrl: '/assets/aistudio/PSY_226_Study_Guide_7dffd136.pdf',
    isPrebuilt: true,
    bookmarked: false,
    reviewed: false,
    keyPoints: [
      'Uba (1987) 3 Definition Classes & 5 Theory Functions',
      'Freud: Id/Ego/Superego, 8 Defenses & 5 Stages',
      'Jung: Collective Unconscious & Archetypes',
      'Horney: Basic Anxiety & 3 Neurotic Trends',
      'Erikson: 8 Psychosocial Stages & Virtues',
      'Allport: Cardinal/Central/Secondary & Idiographic',
      'Cattell: R = f(S, P), 16PF & L/Q/T-Data',
      'Kelly: Constructive Alternativism & RCRT',
      'Maslow 7-Stage Hierarchy & Rogers Congruence',
      'Rotter BP = f(E & RV), Bandura & Behavioral Genetics',
    ],
    excerptText:
      'Complete 22-page PSY 226 study guide covering 14 theoretical modules plus the side-by-side Master Cross-Module Matrix.',
    summaryMarkdown: `# PSY 226: Personality Theories and Assessment Techniques

## Module 1: Foundations & Definitions
- *Persona* = Latin "mask" presented to society. **Uba (1987)** classifies definitions into: External Effect, Inner Structure, and Measurable Traits.
- **5 Functions of Theory**: Variable discovery, prediction/explanation, logical integration, hypothesis generation, practical guidance.

## Module 2: Sigmund Freud (Classical Psychoanalysis)
- **Drives**: *Eros* (life) vs. *Thanatos* (death). **Structure**: Id (Pleasure), Ego (Reality), Superego (Conscience + Ego Ideal).
- **8 Defense Mechanisms**: Repression, denial, rationalization, sublimation, displacement, reaction formation, compensation, identification.
- **5 Psychosexual Stages**: Oral (0–1), Anal (1–3), Phallic (3–5: Oedipus/Electra), Latency (5–12), Genital (12+).
- **Assessment**: Free association, dream analysis (manifest vs. latent), transference.

## Module 3: Carl Jung (Analytical Psychology)
- **3 Levels**: Conscious (Ego), Personal Unconscious (complexes), **Collective Unconscious** (universal **archetypes**: Persona, Shadow, Anima/Animus, Self).
- **Assessment**: Dream **Amplification**, **Word Association Test** (reaction delay signals a complex), painting therapy.

## Module 4: Karen Horney (Socio-Cultural)
- **Basic anxiety** + **hyper-competitiveness** fuel neurosis.
- **3 Neurotic Trends**: Moving **Towards** (compliant), **Against** (aggressive), **Away** (detached). Egalitarian therapy stance.

## Module 5: Erik Erikson (Ego Psychology)
- **Epigenetic principle** across **8 lifespan crises** → virtues: Trust (Hope), Autonomy (Will), Initiative (Purpose), Industry (Competence), Identity (Fidelity), Intimacy (Love), Generativity (Care), Integrity (Wisdom).
- **Assessment**: Disciplined subjectivity, play therapy, **psycho-historical analysis** (Luther, Gandhi).

## Module 6: Gordon Allport (Personological Trait)
- Traits: **Cardinal** (rare, life-dominating), **Central** (5–10 core traits), **Secondary** (situational tastes).
- Champions **idiographic** (unique individual) over purely nomothetic averages; uses **synaptic procedures**.

## Module 7: Raymond Cattell (16PF)
- Prediction formula: **R = f(S, P)**. **Inductive-Hypothetico-Deductive Spiral** with multivariate factor analysis → **16 Source Traits (16PF)**.
- **3 Data Sources**: **L-data** (life records), **Q-data** (questionnaires), **T-data** (objective blind tests).

## Module 8: George Kelly (Personal Construct)
- **Constructive alternativism** ("humans as scientists"). Fundamental postulate + 6 corollaries (Individuality, Organization, Choice, Fragmentation, Commonality, Sociality).
- **Assessment**: **Role Construct Repertory Test (RCRT)** comparing triads of significant people.

## Modules 9 & 10: Humanism (Maslow & Rogers)
- **Maslow**: 7-stage prepotent hierarchy (Physiological, Safety, Love/Belonging, Achievement, Self-Esteem, Aesthetic, Self-Actualization). D-needs vs. B-needs. Objective tool: **POI**.
- **Rogers**: Phenomenological field, Organism vs. Self-Concept, **Congruence vs. Incongruence**, **Actualizing Tendency** (innate, directional, autonomous, growth-oriented). Tool: **Q-sort**.

## Modules 11 & 12: Rotter & Bandura
- **Rotter**: **BP = f(E & RV)** in a psychological situation. Internal vs. External **Locus of Control**.
- **Bandura**: **Triadic Reciprocal Determinism** (Cognition, Behavior, Environment). 4 observational learning steps separating *acquisition* from *performance*: **Attention, Retention, Motor Reproduction, Incentive/Motivation**.

## Modules 13 & 14: Frontiers & Three Forces
- **Behavioral Genetics (Plomin)**: MZ vs. DZ twin studies show **~50% heritability** for personality traits; non-shared environment accounts for most remaining variance.
- **Three Forces**: First (**Psychodynamic** — unconscious), Second (**Behaviorism** — environment), Third (**Humanism** — conscious free will).`,
  },
  {
    id: 'prebuilt-mat-PSY205',
    ownerId: 'local',
    courseId: 'PSY205',
    courseCode: 'PSY205',
    title: 'PSY 205 Developmental Psychology Study Guide',
    fileName: 'PSY_205_Study_Guide.pdf',
    fileType: 'pdf',
    fileSizeBytes: 497339,
    pageCount: 23,
    pdfUrl: '/assets/aistudio/PSY_205_Study_Guide_d1e84f94.pdf',
    isPrebuilt: true,
    bookmarked: false,
    reviewed: false,
    keyPoints: [
      'Baltes Lifespan Perspective & 10 Principles',
      'Bronfenbrenner 5 Ecological Systems',
      'Freud Psychosexual vs Erikson Psychosocial',
      'Piaget Schemas, Adaptation & 4 Cognitive Stages',
      'Pavlov, Skinner & Bandura Learning Theories',
      'Bowlby Attachment & Ainsworth Strange Situation',
      'Prenatal Stages & Teratogen Critical Period',
      '9 Primitive Reflexes & Apgar Scale',
      'Motor/Language Milestones & Adult Intelligence',
    ],
    excerptText:
      'Complete 23-page PSY 205 study guide synthesizing all 15 University of Ibadan DLC study sessions plus Master Cross-Module Matrix.',
    summaryMarkdown: `# PSY 205: Developmental Psychology

## Modules 1–2: Principles & Developmental Diagnosis
- **Baltes' Lifespan Perspective**: Development is **lifelong, multidimensional, multidirectional** (gains & losses), **plastic, contextual, and multidisciplinary**.
- **Directional Trends**: **Cephalocaudal** (head-to-tail) and **Proximodistal** (center-outward).
- **6 Change Categories**: Ontogenesis, embryogenesis, orthogenesis, pathogenesis, microgenesis, phylogenesis.
- **Diagnosis Pipeline**: Screening (Denver/ASQ) → multidisciplinary evaluation → targeted referral (SLP/PT/OT).

## Modules 3–4: Theories & Bronfenbrenner's Bio-Ecological Systems
- **Microsystem** (direct home/school), **Mesosystem** (links between microsystems), **Exosystem** (indirect settings like parent workplace), **Macrosystem** (culture/ideology), **Chronosystem** (time/historical shifts).

## Module 5: Determinants
- **Heredity**: 23 chromosome pairs (46 total). Male sperm determines biological sex (X or Y fertilizing X ovum).
- **Environment**: Nuclear vs. extended family, **SES** (income/education/occupation), culture, and biological maturation.

## Module 6: Freud & Erikson
- Freud's 5 psychosexual stages (fixation = arrested energy) vs. Erikson's 8 lifelong psychosocial crises (Trust vs. Mistrust through Integrity vs. Despair).

## Module 7: Jean Piaget (Cognitive Development)
- **Mechanisms**: Schemas, **Assimilation** (fitting into existing schema), **Accommodation** (modifying/creating new schema), **Equilibration**.
- **4 Stages**:
  - **Sensorimotor (0–2 yrs)**: Object permanence (~8–12m), 6 substages.
  - **Preoperational (2–6 yrs)**: Symbolic thought, **egocentrism** (3-mountain task), **lack of conservation** (centration).
  - **Concrete Operational (7–11 yrs)**: Conservation, reversibility, seriation, inductive logic.
  - **Formal Operational (12+ yrs)**: Abstract, hypothetical-deductive reasoning.

## Module 8: Behavioral & Social Learning
- **Pavlov (Classical)**: UCS/UCR paired with CS → CR.
- **Skinner (Operant)**: +/- Reinforcement **increases** behavior; +/- Punishment **decreases** behavior.
- **Bandura**: Observational learning via **Attention → Retention → Reproduction → Motivation**.

## Module 9: Attachment Theory
- **Bowlby**: Proximity maintenance, safe haven, secure base, separation distress; **Internal Working Models**.
- **Ainsworth Strange Situation**: **Secure**, **Avoidant**, **Ambivalent/Anxious**, and **Disorganized** (Main & Solomon).

## Modules 10–11: Prenatal Development & Teratology
- **Germinal (0–2 wks)**: Zygote → blastocyst → implantation; 3 germ layers: **Ectoderm** (brain/skin/nerves), **Endoderm** (digestive/lungs), **Mesoderm** (muscles/bone/heart).
- **Embryonic (2–8 wks)**: Organogenesis — **critical period of maximum teratogen vulnerability**.
- **Fetal (8 wks–birth)**: Rapid growth, auditory learning by 26–32 wks.

## Modules 12–13: Neonate & Infancy Milestones
- **9 Primitive Reflexes**: Moro (startle), Stepping, Rooting, Sucking, Tonic Neck (fencing), Palmar Grasp, Plantar, Babinski (pathological in adults), Galant.
- **Apgar Scale** (1 & 5 min): Appearance, Pulse, Grimace, Activity, Respiration. **7–10** good; **<4** emergency.
- **Milestones**: Pincer grasp (~9m), independent walking (~12m), **vocabulary spurt (~18m: 7–9 words/day)**.

## Modules 14–15: Childhood, Adolescence & Late Life
- **9 Cognitive Skills**: Sustained/selective/divided attention, long-term/working memory, logic & reasoning, auditory/visual processing, socialization. **Reticular formation** matures through puberty.
- **Adulthood**: **Crystallized intelligence** (accumulated knowledge) stays stable/expands; **fluid intelligence** (processing speed/novel reasoning) gradually declines.
- **Levinger's ABCDE Model**: Acquaintance → Build-up → Continuation → Deterioration → Termination. Late life = Erikson's **Integrity vs. Despair**.`,
  },
  {
    id: 'prebuilt-mat-POS214',
    ownerId: 'local',
    courseId: 'POS214',
    courseCode: 'POS214',
    title: 'POS 214 Politics in Africa II Study Guide',
    fileName: 'POS_214_Study_Guide.pdf',
    fileType: 'pdf',
    fileSizeBytes: 960976,
    pageCount: 21,
    pdfUrl: '/assets/aistudio/POS_214_Study_Guide_649a94f7.pdf',
    isPrebuilt: true,
    bookmarked: false,
    reviewed: false,
    keyPoints: [
      'Adekanye 6 Dilemmas & 14 Salient Features',
      'Colonial Legacy, Nettl & Juridical Statehood',
      'Neo-Liberal, Neo-Marxist & Dudley Authentic Approach',
      'Constitutional Decolonization vs Armed Liberation',
      'Alavi Overdeveloped State & Ake Non-Autonomization',
      'Indigenization Decrees & Lack of Utopia',
      'Karl Deutsch 5 Stages & Mono-Party Syndrome',
      'Neo-Presidentialism, Praetorianism & Military Coups',
      'Administrative Mimicry, Corruption & Triangular Collusion',
      'OAU → AU & African Political Thought',
    ],
    excerptText:
      'Complete 21-page POS 214 study guide synthesizing 15 core modules plus Module 16 Master Cross-Module Revision Matrix.',
    summaryMarkdown: `# POS 214: Politics in Africa II

## Module 1: Post-Independence Profile
- **1960 = "Africa's Year"** (17 states gained legal sovereignty).
- **Adekanye's 6 Dilemmas**: Political order *ab initio*, lack of national integration, weak central leadership, development demands vs. scarcity, crisis of legitimacy, reign of terror.
- **Nkrumah**: **Neo-colonialism** survives via economic/debt control and the local **comprador bourgeoisie**.

## Module 2: Colonial Legacy
- **5 Elements**: Political (coercive state), administrative (**Nettl's inheritance elite**), military (95–96% hardware dependence), cultural/linguistic, economic (primary-commodity exports).
- **Dissociation-Continuity Syndrome (Nettl)** & **Juridical Statehood (Jackson & Rosberg)** — legal sovereignty without empirical capacity. **Walter Rodney**: colonialism was a *"one-armed conflict."*

## Module 3: Analytical Approaches
- **Neo-Liberal**: Institutional, Parsonian **AGIL**, capability/goal analysis.
- **Neo-Marxist**: Galtung (structural imperialism), Wallerstein/Amin (core-periphery), Poulantzas (internal-external causation).
- **B.J. Dudley's "Authentic" African Approach**: Clash between **Traditional Moral Order** (communal obligations) and inherited **Legal-Economic Order** fuels bureaucratic corruption.

## Module 4: Decolonization Modalities
- **Constitutional Negotiation**: Accra 1958 "Non-Violent Revolution" (Anglophone/Francophone) preserved neo-colonial ties.
- **Armed Liberation**: Angola (Neto), Mozambique (Machel), Guinea-Bissau (Cabral), Algeria (1954–62) produced *"guerillas-in-government"* and Marxist-Leninist vanguard parties.

## Modules 5–6: Post-Colonial State & Indigenization
- **Alavi**: *Overdeveloped State*. **Claude Ake**: *Non-Autonomization* (state directly serves ruling class). **P.P. Ekeh**: institutionalized violence. **Terisa Turner**: *"politics as business."*
- **Indigenization**: Nigeria (1972/77), Zaire (1973 *Zairinization*), Kenya. **'Bade Onimode**: *"petty-bourgeois compromise between patriotism and puppetism."* **Karl Mannheim**: elite lacks transformative **Utopia**.

## Modules 7–9: Integration, Dictatorship & Executive Dominance
- **Karl Deutsch 5 Stages**: Tribal grouping → forceful incorporation → minimal compliance → high compliance → full assimilation.
- **Dictatorship**: **Franz Neumann** (Simple, Caesaristic, Totalitarian); **Otto Stammer** (5 features); **Juan Linz** (authoritarianism depoliticizes vs. totalitarianism mobilizes).
- **Neo-Presidentialism (Jean Buchmann)**: Monocephalous executive (head of state + government + party). Francophone emergency powers modeled on **1958 French Constitution Section 16**. **Gordon**: patron-client networks.

## Modules 10–11: Succession Crises & Military in Politics
- **Sit-tight rule** breeds **praetorianism** (Adekanye). Rare smooth civilian successions: Senegal (1981), Cameroon (1982), Tanzania (1985).
- **7 Coup Hypotheses**: Neo-institutional crisis, modernizing soldier (Janowitz vs. Huntington), generalized politicization, corporate interest (Lofchie on Idi Amin), class interest, radical putsch (Sankara), international complicity.
- **Ruth First**: coups *"promise much and change little."* **Liebenow (1985)**: only 1 of 8 top agricultural performers was military-ruled.

## Modules 12–13: Administration & Kleptocracy
- **Administrative Mimicry**: Macro-mimicry → micro-mimicry (Adebo, Udoji, Philips Commissions). **Ekeh**: *"migrated structures."* Creditor-driven **denationalization** (privatization).
- **Corruption**: **J.S. Nye** (deviation from public duties for private-regarding gain); **Andreski** (*kleptocracy*); **Myrdal** (*folklore of corruption*); **Terisa Turner** (**triangular collusion**: leaders + bureaucrats + foreign MNCs).

## Modules 14–15: OAU → AU & African Political Thought
- **OAU (May 23, 1963)**: Compromise among **Casablanca** (Nkrumah), **Monrovia** (gradualist), and **Brazzaville** blocs. Transformed into **AU (July 2002)** with NEPAD, **APRM**, and **African Standby Force**.
- **5 Ideologies**: African Marxism (Toure/Nkrumah), Socialist Humanism (**Senghor / Négritude**), Humanism (**Kaunda**), **Ujamaa** (**Nyerere**), and Marginal Marxist-Leninist states (Benin, Congo, Somalia).`,
  },
  {
    id: 'prebuilt-mat-SOC215',
    ownerId: 'local',
    courseId: 'SOC215',
    courseCode: 'SOC215',
    title: 'SOC 215 Social Interaction, Structure & Problems Guide',
    fileName: 'SOC_215_Study_Guide.pdf',
    fileType: 'pdf',
    fileSizeBytes: 413145,
    pageCount: 18,
    pdfUrl: '/assets/aistudio/SOC_215_Study_Guide_beda90ca.pdf',
    isPrebuilt: true,
    bookmarked: false,
    reviewed: false,
    keyPoints: [
      'Organic Analogy, Social Facts & 4 Suicide Types',
      'Marx Alienation, Mills Sociological Imagination & Power Elite',
      'Parsons AGIL & 5 Pattern Variables',
      'Nigerian Ecology, Demographics (>60% <25) & >250 Groups',
      'Cooley Looking-Glass Self & Mead I/Me',
      'Homans Exchange, Garfinkel Breaching & Goffman Dramaturgy',
      '4 Theories of Social Change',
      'Blumer 5-Stage Social Problem Life Cycle',
      'Merton Strain Theory & Sutherland Differential Association',
      'Model Essay Frameworks & Research Methods',
    ],
    excerptText:
      'Complete 18-page SOC 215 study guide covering social structure, Nigerian diversity, micro-interaction, social problems, 5 model essay outlines, and Master Matrix.',
    summaryMarkdown: `# SOC 215: Elements of Social Interaction, Social Structure, and Social Problems

## Module 2: Social Structure & Sociological Perspectives
- **Organic Analogy (Spencer & Durkheim)**: Society as interconnected organs; Spencer contrasted *militant* vs. *industrial* societies. Durkheim defined **social facts** (external, coercive) and 4 suicide types: **egoistic, altruistic, anomic, fatalistic**.
- **Marx**: Economic base vs. superstructure; **4 dimensions of alienation** (product, act of labor, species-being, fellow workers).
- **C. Wright Mills**: **Sociological Imagination** links *personal troubles* to *public issues*. **Power Elite**: corporate, military, and political triumvirate.
- **Macionis 3 Perceptual Shifts**: Strange in the familiar, personal choice in social context, general in the particular.
- **Talcott Parsons AGIL**: **A**daptation (economy), **G**oal Attainment (polity), **I**ntegration (law), **L**atency (family/education) + **5 Pattern Variables**.
- **Consensus vs. Conflict**: Complementary lenses for equilibrium vs. power inequality and dialectical change.

## Module 3: Nigerian Social Structure & Diversity
- **Ecological Continuum**: South-South/East (mangrove/rainforest), South-West (rainforest/derived savannah), Middle Belt (mixed tubers/grains), North-West/East (Sudan/Sahel savannah).
- **Demographics**: Youthful pyramid (**>60% under age 25**), high dependency ratio, rapid rural-to-urban migration.
- **Pluralism**: **>250 ethnolinguistic groups** dominated by Hausa-Fulani (emirates), Yoruba (constitutional monarchies), and Igbo (segmentary republicanism). Religious pluralism and syncretism (Islam, Christianity, ATR).

## Module 4: Social Process, Interaction & Change
- **Self-Development**: **Cooley's Looking-Glass Self** (3 stages) and **Mead's "I" & "Me"** (Preparatory → Play → Game / **Generalized Other**).
- **Building Blocks**: **Status** (ascribed vs. achieved), **Role** (strain = 1 status; conflict = 2+ statuses), **Norms** (folkways → mores → taboos → laws), Verbal & non-verbal communication.
- **Micro-Theories**: **Homans** (Social Exchange / Rational Choice), **Garfinkel** (Ethnomethodology & **breaching experiments**), **Blumer & Goffman** (Symbolic Interactionism & **Dramaturgy**: front stage, back stage, face-work).
- **5 Forms of Interaction**: Cooperation, competition, conflict, coercion, accommodation (compromise, truce, mediation, arbitration, toleration, displacement).
- **4 Theories of Social Change**: Evolutionism, Diffusionism, Structural-Functionalism, Conflict Theory.

## Modules 5–7: Social Problems & Nigerian Case Studies
- **Dual Elements**: **Objective empirical condition** + **subjective public perception**.
- **Blumer's 5-Stage Life Cycle**: Discovery → Confirmation → Prevention → Eradication → Implementation.
- **4 Core Nigerian Problems**: Youth unemployment (*Japa* brain drain), systemic corruption (EFCC/ICPC), multi-dimensional poverty, ethno-religious/security crises.
- **Merton's Strain Theory (5 Adaptations)**: Conformity, **Innovation** (fraud/cybercrime), Ritualism, Retreatism, Rebellion.
- **Sutherland's Differential Association**: Corrupt/deviant conduct learned inside intimate office/social networks.

## Module 8: Sociology in Nigeria & Research Methods
- Evolved via **WAISER** → UI, ABU, UNN; pioneers Onigu Otite, Frank Okonjo, P.C. Lloyd.
- **Methodological Triangulation**: Combines quantitative surveys (probability sampling), qualitative ethnography/FGDs, and comparative historical methods.`,
  },
  {
    id: 'prebuilt-mat-PSY225',
    ownerId: 'local',
    courseId: 'PSY225',
    courseCode: 'PSY225',
    title: 'PSY 225 Rehabilitation Psychology Study Guide',
    fileName: 'PSY_225_Study_Guide.pdf',
    fileType: 'pdf',
    fileSizeBytes: 401568,
    pageCount: 16,
    pdfUrl: '/assets/aistudio/PSY_225_Study_Guide_0f1c6d42.pdf',
    isPrebuilt: true,
    bookmarked: false,
    reviewed: false,
    keyPoints: [
      'Penological Reform & Recidivism Reduction',
      'PT, OT, Speech Therapy & Speech Pathologies',
      '1954 Act, APA Div 22/40 & Social vs Medical Model',
      'Diabetes Rehab (FPG ≥126, Resistance Before Aerobic)',
      'Intellectual Disability & Holistic CBT Counseling',
      'HIV/AIDS Episodic Disability & HAND',
      'Hypertension: Resistant (≥3) vs Refractory (≥5)',
      'Addiction Disease Model, 12-Step & CBT/MI/MDFT',
      '4 Counseling Stages, Bandura, Rotter & Aftercare',
    ],
    excerptText:
      'Complete 16-page PSY 225 study guide spanning 15 University of Ibadan DLC study sessions plus Master Revision Matrix.',
    summaryMarkdown: `# PSY 225: Rehabilitation Psychology

## Modules 1–4: Concept, Modalities & History
- *Habilitare* = "to make suitable or able." **Penological reform** replaces retributive warehousing with therapy and vocational training to cut **criminal recidivism**.
- **3 Core Therapies**: **PT** (gross motor, gait, mobility), **OT** (ADLs, fine motor, adaptive tools), **ST** (speech, language, **dysphagia** swallowing). Speech pathologies: dyslexia, dyspraxia, aphasia, dysphagia, resonance disorders.
- **Milestones**: 1954 federal funding Act; **1958 APA Div 22** (Rehab Psych); **1980 Div 40** (Clinical Neuropsych). **CRC/LPC** requires 60-credit Master's + **600-hour supervised internship**.
- **Social vs. Medical Model**: Social model argues societal barriers and attitudes—not biological impairment alone—disable individuals.

## Module 5: Diabetes Mellitus Rehabilitation
- **Diagnosis**: **FPG ≥ 126 mg/dL (7.0 mmol/L)** on two separate tests. Types: T1D, T2D, GDM, specific.
- **Complications**: Acute (hypoglycemia, DKA, HHNC), Microvascular (retinopathy, nephropathy, neuropathy), Macrovascular (CAD, PVD, stroke).
- **Exercise Safety Rule**: Perform **resistance exercise *before* aerobic exercise** to minimize rapid hypoglycemia (150 min/week target).

## Modules 6–7: Disability, ID & HIV/AIDS Rehab
- **Intellectual Disability**: **IQ ≤ 70–75** + adaptive behavior deficits before age 18. Focus on **ability over disability** with CBT and holistic family counseling.
- **HIV/AIDS**: Episodic disability; neurological complications include **HAND**, PML, toxoplasmosis, peripheral neuropathy. Rehab uses energy conservation, pain management, and **caregiver ergonomics**.

## Module 8: Hypertension Protocols
- **HTN**: SBP ≥130 and/or DBP ≥80 mmHg (≥140/90 requires immediate intervention).
- **Resistant HTN**: Uncontrolled on **≥3 drug classes** (aldosterone fluid retention).
- **Refractory HTN**: Uncontrolled on **≥5 drug classes** (sympathetic hyperfunction).
- **Non-Pharmacological**: Aerobic training (lowers SBP 5–7 mmHg), **Jacobson's Progressive Muscle Relaxation (PMR)**, slow-loading breathing.

## Modules 9–11: Addiction, Programs & Counseling Stages
- **Disease Model**: Chronic relapsing brain disease. **12-Step AA (1939)** stresses complete abstinence. Therapies: **CBT, MDFT, Motivational Interviewing (MI), Contingency Management**.
- **4 Program Domains**: Physical rehab, TBI/stroke, detox/substance centers, correctional/reformative facilities.
- **Initial Goal**: Breaking **denial**. **4 Sequential Counseling Stages**: 1. Needs Assessment → 2. Preparation → 3. Information & Strategy → 4. Follow-Up & Evaluation.

## Modules 12–15: Theories, Assessment & Aftercare
- **Bandura Social Learning**: Modeling requires Attention, Retention, Reproduction, Motivation; sober peers boost **self-efficacy**.
- **Rotter Locus of Control**: Shift clients from **external** (luck/fate) to **internal** agency, balanced by the **Serenity Prayer**.
- **Pre-Rehab Assessment (4 Domains)**: Educational, Social, Vocational, Self-Maintenance.
- **Aftercare**: **Sober living homes**, outpatient counseling, **Al-Anon/Nar-Anon**, integrated **dual diagnosis** treatment.`,
  },
  {
    id: 'prebuilt-mat-PSY206',
    ownerId: 'local',
    courseId: 'PSY206',
    courseCode: 'PSY206',
    title: 'PSY 206 Social Psychology Study Guide',
    fileName: 'PSY_206_Study_Guide.pdf',
    fileType: 'pdf',
    fileSizeBytes: 437449,
    pageCount: 17,
    pdfUrl: '/assets/aistudio/PSY_206_Study_Guide_52ceb5b3.pdf',
    isPrebuilt: true,
    bookmarked: false,
    reviewed: false,
    keyPoints: [
      'Lewin B = f(P, E), Construal & FAE',
      'Zajonc Drive Theory, Loafing, Groupthink & Polarization',
      'Attraction, Trivers Parental Investment & Levinger ABCDE',
      'Gottman 4 Horsemen & Higgins Self-Discrepancy',
      'Conformity (Sherif/Asch), Compliance & Milgram 65%',
      'ABC Attitudes, ELM, Dissonance vs Self-Perception',
      'Kelley Covariation & Attributions',
      'System 1/2 Heuristics & Base-Rate Fallacy',
      'Robbers Cave, Social Identity, Bystander Effect & Balogun (1991)',
    ],
    excerptText:
      'Complete 17-page PSY 206 study guide (UI DLC — Prof. Balogun & Dr. Lawal) synthesizing 12 study sessions plus Module 13 Master Matrix.',
    summaryMarkdown: `# PSY 206: Social Psychology

## Module 1: Foundations & Field Theory
- **Allport (1965)**: How thoughts, feelings, and behaviors are influenced by the actual, imagined, or implied presence of others.
- **Kurt Lewin (1951)**: **B = f(P, E)** — behavior is a function of person and environment.
- **Construal & Schemas**: Active subjective interpretation drives behavior; ignoring context causes the **Fundamental Attribution Error (FAE)**.

## Module 2: Group Dynamics & Performance
- True groups have **norms, roles, and relations**.
- **Zajonc Drive Theory**: Presence of others raises arousal → enhances dominant response (**facilitation** on easy/well-learned tasks; **inhibition** on complex/novel tasks).
- **Social loafing** (unmonitored collective effort), **deindividuation**, **spotlight effect**, **groupthink** (harmony overrides critical judgment), **group polarization** (extreme shift).

## Modules 3–4: Attraction & Relationships
- Determinants: **Propinquity / mere exposure**, **similarity** (bogus stranger paradigm), **halo effect** (attractiveness).
- **Trivers Parental Investment Theory**: Higher-investing sex (female) is more selective. **Social Exchange**: rewards − costs vs. Comparison Level.
- **Levinger's ABCDE**: Acquaintance, Build-up, Continuation, Deterioration, Termination.
- **Fiske's 4 Models**: Communal Sharing, Authority Ranking, Equality Matching, Market Pricing.
- **Gottman's 4 Horsemen**: Criticism, Defensiveness, Stonewalling, **Contempt** (strongest divorce predictor).

## Module 5: The Social Self
- Trait vs. state self-esteem; independent (Western) vs. interdependent (African/Asian) self; **Higgins Self-Discrepancy**: Actual vs. **Ideal** → *dejection*, Actual vs. **Ought** → *agitation*.
- **Goffman** impression management; **Snyder** high vs. low self-monitors; **self-handicapping** (dual attributional shield).

## Module 6: Social Influence
- **Conformity**: *Informational* (**Sherif** autokinetic) vs. *Normative* (**Asch** line judgments).
- **Compliance**: **Foot-in-the-Door** (small → large), **Door-in-the-Face** (large refused → smaller), reciprocity, mood maintenance.
- **Milgram Obedience**: **65%** administered 450V under stepwise escalation and authority displacement.

## Modules 7–8: Attitudes, Persuasion & Attribution
- **ABC Model**: Affective, Behavioral, Cognitive. **Katz 4 Functions**: Utilitarian, ego-defensive, value-expressive, knowledge.
- **ELM**: *Central route* (logic, durable) vs. *Peripheral route* (superficial cues). **Sleeper effect**.
- **Festinger Cognitive Dissonance** (insufficient justification → attitude shift) vs. **Bem Self-Perception** (inferring attitudes from behavior).
- **Kelley Covariation**: **High Consensus + High Distinctiveness + High Consistency = Situational**; Low Consensus + Low Distinctiveness + High Consistency = Dispositional.

## Modules 9–12: Judgement, Prejudice, Altruism & Methods
- **System 1 vs. 2 Heuristics**: Availability, representativeness (**base-rate fallacy**), planning fallacy, illusory correlation.
- **Intergroup**: **Sherif Robbers Cave** (**superordinate goals** resolve conflict); **Tajfel Social Identity** (minimal group paradigm); **Steele & Aronson** stereotype threat; **IAT**.
- **Altruism**: **Darley & Batson Good Samaritan** (time pressure dropped helping 60% → 10%); **Bystander Effect** (pluralistic ignorance + diffusion of responsibility); **Batson Empathy-Altruism**.
- **Balogun (1991)**: 2×2 field experiment in open-market bargaining (Bargaining Strategy × Mode of Dressing).`,
  },
  {
    id: 'prebuilt-mat-FSS204',
    ownerId: 'local',
    courseId: 'FSS204',
    courseCode: 'FSS204',
    title: 'FSS 204 Introduction to Social Statistics Guide',
    fileName: 'FSS_204_Study_Guide.pdf',
    fileType: 'pdf',
    fileSizeBytes: 1153319,
    pageCount: 22,
    pdfUrl: '/assets/aistudio/FSS_204_Study_Guide_6b22210c.pdf',
    isPrebuilt: true,
    bookmarked: false,
    reviewed: false,
    keyPoints: [
      '4 Measurement Scales: Nominal, Ordinal, Interval, Ratio',
      'Probability (SRS, Stratified, Systematic, Cluster) vs Non-Probability Sampling',
      'Sturge Rule k = 1 + 3.322 log10(N), Ogive, Z-Chart & Lorenz/Gini',
      'Mean, Median, Mode Interpolation, GM, HM & Pearson Rule',
      'QD, Variance, SD, CV & Empirical Rule (68/95/99.7%)',
      'Pearson r, Spearman r_s, Regression Ŷ = a + bX & r²',
      'Probability, Bayes Theorem, nPr & nCr',
      'Binomial, Poisson, Normal/Z & Continuity Correction',
      'Confidence Intervals, Sample Size & 7-Step Hypothesis Test',
      'Chi-Square, Time Series Decomposition & NBS/GSBPM',
    ],
    excerptText:
      'Complete 22-page FSS 204 study guide containing all statistical formulas, tables, distributions, and Module 14 Master Matrix.',
    summaryMarkdown: `# FSS 204: Introduction to Statistics in the Social Sciences

## Modules 1–2: Foundations & Sampling
- **Statistic vs. Parameter**: Sample (*x̄, s, p*) vs. Population (*μ, σ, π*).
- **4 Measurement Scales**: **Nominal** (labels), **Ordinal** (ranks), **Interval** (equal intervals, no true zero), **Ratio** (true absolute zero).
- **Probability Sampling**: SRS, Stratified, **Systematic** (*k = N/n*), Cluster/Multi-stage. Required for valid statistical inference.
- **Non-Probability**: Quota, Purposive, Snowball, Convenience.

## Module 3: Classification & Graphs
- **Sturge's Rule**: **k = 1 + 3.322 · log₁₀(N)**; Class Width *c ≈ R / k*.
- **Key Visuals**: Histogram (true class boundaries), Polygon (midpoints), **Ogive** (upper boundaries vs. cumulative frequency), Pie chart sector = *(f / Σf) × 360°*, **Z-chart** (monthly, cumulative, MAT), **Lorenz Curve & Gini Coefficient**.

## Module 4: Central Tendency
- **Mean**: *x̄ = Σfx / Σf* or *A + (Σfd / Σf)*.
- **Median**: *Me = L₁ + [(N/2 − CF_b) / f_m] × c*.
- **Mode**: *Mo = L₁ + [Δ₁ / (Δ₁ + Δ₂)] × c*.
- **GM** (rates/growth), **HM** (speeds/ratios), **Weighted Mean** (CPI).
- **Pearson Empirical Rule**: **Mean − Mode = 3(Mean − Median)**.

## Module 5: Dispersion, Skewness & Kurtosis
- **QD** = *(Q₃ − Q₁) / 2*. **Sample Variance**: *s² = Σf(x − x̄)² / (N − 1)*.
- **Coefficient of Variation**: **CV = (s / x̄) × 100%** (lower CV = more consistent).
- **Skewness**: Pearson *Sk = (x̄ − Mo)/s*; Bowley *(Q₃ + Q₁ − 2Me)/(Q₃ − Q₁)*.
- **Kurtosis**: Leptokurtic (α₄ > 3), Mesokurtic (α₄ = 3), Platykurtic (α₄ < 3).
- **Normal Empirical Rule**: **68.27%** (±1s), **95.45%** (±2s), **99.73%** (±3s).

## Module 6: Regression & Correlation
- **Pearson r**: Linear continuous association (−1 to +1). **Spearman r_s**: *1 − [6Σd² / (n(n² − 1))]* (ordinal ranks).
- **Least Squares**: *Ŷ = a + bX*, where *b = [nΣXY − ΣXΣY] / [nΣX² − (ΣX)²]*, *a = Ȳ − bX̄*.
- **r²**: Proportion of variance in Y explained by X. *Correlation ≠ causation.*

## Modules 7–8: Probability & Distributions
- **Laws**: *P(A∪B) = P(A) + P(B) − P(A∩B)*; *P(A|B) = P(A∩B)/P(B)*; **Bayes' Theorem**.
- **Permutations** (order matters): *nPr = n!/(n−r)!*. **Combinations** (order irrelevant): *nCr = n!/[r!(n−r)!]*.
- **Binomial**: *μ = np, σ² = npq*. **Poisson**: *μ = σ² = λ*. **Normal Z**: *Z = (X − μ)/σ*. Normal approximation to Binomial uses **±0.5 continuity correction**.

## Modules 9–10: Estimation & Hypothesis Testing
- **Fisher's 4 Criteria**: Unbiasedness, Efficiency, Consistency, Sufficiency.
- **95% CI**: *Z = 1.96* (99%: *Z = 2.58*). Small sample (*n < 30*, σ unknown): use **t-distribution (*df = n − 1*)**. Conservative proportion sample size uses **p = 0.5**.
- **Errors**: **Type I (α)** = false positive (rejecting true H₀); **Type II (β)** = false negative (failing to reject false H₀); **Power = 1 − β**.
- **1-Tailed α = 0.05**: ±1.645; **2-Tailed α = 0.05**: ±1.96.

## Modules 11–13: Chi-Square, Time Series & Official Stats
- **Chi-Square**: *χ² = Σ[(O − E)² / E]*. Goodness-of-fit *df = k − 1 − m*; Independence *E = (R×C)/N*, *df = (r−1)(c−1)*. **Yates' correction** for 2×2; **E ≥ 5** rule.
- **Time Series**: *T, S, C, I*. Additive (*O = T + S + I*) vs. Multiplicative (*O = T × S × I*). **4-Quarter Centered Moving Average** extracts trend; coded trend *b = ΣtY / Σt²*.
- **Official Statistics (NBS)**: 6 UN Quality Principles (Relevance, Impartiality, Independence, Timeliness, Accessibility & Clarity, Coherence & Comparability) and **6-phase GSBPM**.`,
  },
  {
    id: 'prebuilt-mat-SOC206',
    ownerId: 'local',
    courseId: 'SOC206',
    courseCode: 'SOC206',
    title: 'SOC 206 African Social Institutions Study Guide',
    fileName: 'SOC_206_Study_Guide.pdf',
    fileType: 'pdf',
    fileSizeBytes: 501613,
    pageCount: 17,
    pdfUrl: '/assets/aistudio/SOC_206_Study_Guide_204c450e.pdf',
    isPrebuilt: true,
    bookmarked: false,
    reviewed: false,
    keyPoints: [
      '6 Primary Institutions & Manifest vs Latent Functions',
      'Monogamy, Polygyny, Polyandry & Bride Price vs Dowry',
      'Kinship, Orientation vs Procreation & Extended Families',
      'Communal Land Tenure, Usufruct & Nyakyusa Age-Sets',
      'Polanyi Exchange: Reciprocity, Redistribution & Market',
      'Informal vs Formal Education & Hidden Curriculum',
      'ATR, Olódùmarè/Roog/Ruhanga & Sacred vs Profane',
      'Ghana & Oyo Empire (Aláàfin/Oyomesi/Ogboni)',
      'Succession Modes & Benin Coronation Rituals',
      'Legal Dualism & Cultural Change',
    ],
    excerptText:
      'Complete 17-page SOC 206 study guide covering 11 core study units across African ethnology, family, economy, education, religion, politics, law, and cultural change.',
    summaryMarkdown: `# SOC 206: African Social Institutions

## Module 1: Ethnological Overview
- Representative groups: **Oromo** (*Gadaa* system), **Hutu/Tutsi**, **Mandinka** (griots), **Hausa/Yoruba/Igbo** (Nigeria), **Zulu** (age-regiments).
- **6 Primary Institutions**: Marriage/Family, Economic, Religious, Educational, Political, Legal.
- **Manifest** (intended, stated) vs. **Latent** (unintended, hidden integrative) functions.

## Modules 2–3: Marriage, Family & Kinship
- **Marriage Forms**: Monogamy, Polygamy (**polygyny** = 1 man + multiple wives; **polyandry** = rare 1 woman + multiple husbands).
- **Bride Price (Bridewealth)** (groom's family → bride's family; legitimizes offspring & stabilizes marriage) vs. **Dowry** (bride's family → marital household).
- **Kinship**: *Consanguinity* (blood) vs. *affinity* (marriage). **Family of Orientation** (born into) vs. **Family of Procreation** (formed by marriage). Extended compounds serve as social security networks.

## Modules 4–5: Economic Institutions
- **Land Tenure**: Communal custodianship; **usufruct rights** (right to farm/use, cannot sell/alienate). Division of labor by sex and **age-sets** (Monica Wilson on the **Nyakyusa**).
- **Polanyi's 3 Modes of Exchange**:
  - **Reciprocity**: *Generalized* (kin/no instant return), *Balanced* (equal barter/labor), *Negative* (self-interest/bargaining).
  - **Redistribution**: Goods gathered by central authority and reallocated.
  - **Market Exchange**: Supply/demand & currency (e.g. **Dantokpa Market**, Cotonou).

## Module 6: Educational Institutions
- **Informal** (lifelong apprenticeship, proverbs, oral history) vs. **Formal** (schools, standardized curriculum).
- **Kendall (2006)**: Socialization, cultural etiquette (e.g., Yoruba prostrating/kneeling), and the **hidden curriculum**.

## Module 7: Religious Institutions
- **Theories**: Kendall (sacred system), Marx (*opiate of the masses*), **Durkheim** (**sacred vs. profane**).
- **African Traditional Religion (ATR)**: Supreme Being names — **Olódùmarè** (Yoruba), **Roog** (Serer), **Ruhanga** (Nyoro). Deities (*Òbàtálá, Yemoja, Sàngó*), ancestral veneration, animism, totemism.

## Modules 8–9: Political Institutions & Kingship
- **Ghana Empire**: King Dinga Cisse; trans-Saharan gold-salt trade taxation.
- **Oyo Empire**: Founded by Òrànmíyàn; checks and balances among **Aláàfin** (monarch), **Oyomesi** (7 kingmakers led by Bashorun — empty calabash), and **Ogboni** (judicial mediator).
- **Succession Modes**: Matrilineal (Akan), Patrilineal, **Rotational** (Ibadan Otun/Balogun), Honorary.
- **Benin Coronation**: *Edaiken* (investiture) → *Emwinekhua* (royal funeral) → 7th-day animal blood anointing (symbolic substitute for human life).

## Modules 10–11: Legal Institutions & Cultural Change
- **Social Order** (stable patterns) vs. **Social Control** (*informal*: shame/taboos/ostracism vs. *formal*: courts/police/statutes).
- **Legal Dualism**: Customary/Sharia law coexisting alongside Western statutory law under **ethnic pluralism**.
- **Cultural Change**: Decline of polygamy → **serial monogamy**, love-based mate selection, nuclearization, rural-urban migration, wage labor, acculturation.`,
  },
];

export const PREBUILT_DECKS: FlashcardDeckRecord[] = [
  {
    id: 'prebuilt-deck-GES107',
    ownerId: 'local',
    courseId: 'GES107',
    courseCode: 'GES107',
    materialId: 'prebuilt-mat-GES107',
    title: 'GES107 Key Concepts',
    isPrebuilt: true,
    masteredIds: [],
    cards: [
      { id: 'ges-1', topic: 'Nutrition', front: 'How do you clinically distinguish Kwashiorkor from Marasmus?', back: 'Kwashiorkor = severe protein deficit with adequate calories, pitting edema, discolored hair, apathy. Marasmus = severe deficit of BOTH protein and calories, extreme wasting, NO edema, alert/ravenous.' },
      { id: 'ges-2', topic: 'Nutrition', front: 'List the fat-soluble vs. water-soluble vitamins and the classic deficiency of Vitamin C and B3.', back: 'Fat-soluble: A, D, E, K. Water-soluble: B-complex, C. Vitamin C deficiency = Scurvy; Vitamin B3 (Niacin) deficiency = Pellagra (Dermatitis, Diarrhea, Dementia).' },
      { id: 'ges-3', topic: 'Microbiology', front: 'What are the 6 sequential links in the Chain of Infection?', back: '1. Infectious Agent → 2. Reservoir → 3. Portal of Exit → 4. Mode of Transmission → 5. Portal of Entry → 6. Susceptible Host.' },
      { id: 'ges-4', topic: 'Reproduction', front: 'What is the first visible sign of puberty (Tanner Stage 2) in girls vs. boys?', back: 'Girls: Breast budding (thelarche, ~age 10–11). Boys: Scrotal thinning/reddening and testicular enlargement (~age 10–11).' },
      { id: 'ges-5', topic: 'STIs', front: 'Compare Primary Syphilis (chancre) and Chancroid ulcers.', back: 'Primary Syphilis (T. pallidum): single, firm, clean, PAINLESS chancre. Chancroid (H. ducreyi): multiple, soft, necrotic, severely PAINFUL ulcers with tender bubo.' },
      { id: 'ges-6', topic: 'STIs', front: 'Why is Penicillin G ineffective for gonorrhea in Ibadan?', back: '98.6% of N. gonorrhoeae isolates are PPNG (penicillinase-producing) carrying beta-lactamase plasmids. First-line uses single-dose Ceftriaxone or Quinolones via DOT.' },
      { id: 'ges-7', topic: 'HIV/AIDS', front: 'Name the WHO 5 Cs of HIV Counseling and Testing (HCT).', back: 'Informed Consent, Confidentiality, Counseling (pre/post-test), Correct diagnostic results, and Connection to prevention/care.' },
      { id: 'ges-8', topic: 'Sickle Cell', front: 'What exact point mutation causes Sickle Cell Disease and why does HbS persist in West Africa?', back: 'GAG → GTG on codon 6 of the beta-globin gene (Glutamic Acid → Valine). Persists via balanced polymorphism: HbAS carriers gain protection against severe P. falciparum malaria.' },
      { id: 'ges-9', topic: 'Sickle Cell', front: 'Name the 4 acute Sickle Cell crises and what drug induces HbF.', back: 'Vaso-occlusive (pain/dactylitis/ACS), Acute Sequestration (splenic pooling), Aplastic (Parvovirus B19), and Hemolytic. Hydroxyurea induces protective HbF.' },
      { id: 'ges-10', topic: 'Pharmacology', front: 'Distinguish PCN (1992), NAFDAC (1993), and NDLEA (1989).', back: 'PCN: regulates pharmacy education & ethics. NAFDAC: regulates food, drugs, cosmetics & water. NDLEA: enforces laws against illicit hard drugs.' },
    ],
  },
  {
    id: 'prebuilt-deck-PSY292',
    ownerId: 'local',
    courseId: 'PSY292',
    courseCode: 'PSY292',
    materialId: 'prebuilt-mat-PSY292',
    title: 'PSY292 Key Concepts',
    isPrebuilt: true,
    masteredIds: [],
    cards: [
      { id: 'p292-1', topic: 'Methods', front: 'What is the trade-off between laboratory and field experiments?', back: 'Lab experiments maximize internal validity (strict control of EVs) but lower realism. Field experiments maximize external/ecological validity but have more uncontrolled noise.' },
      { id: 'p292-2', topic: 'Personnel', front: 'Differentiate Recruitment, Selection, and Placement.', back: 'Recruitment generates a qualified applicant pool. Selection filters the best candidates using predictors. Placement assigns hires to roles maximizing Person-Job Fit.' },
      { id: 'p292-3', topic: 'Criterion', front: 'Contrast Criterion Deficiency vs. Criterion Contamination.', back: 'Deficiency = important job behaviors omitted from the actual metric. Contamination = unrelated external noise/bias distorting the actual metric.' },
      { id: 'p292-4', topic: 'Job Analysis', front: 'Name the 3 core outcomes of Job Analysis.', back: 'Job Description (tasks/duties), Job Specification (required KSAOs), and Job Evaluation (relative pay/monetary worth).' },
      { id: 'p292-5', topic: 'Selection', front: 'Distinguish Compensatory vs. Non-Compensatory selection models.', back: 'Multiple Regression is compensatory (high math offsets low verbal). Multiple Cut-off and Multiple-Hurdle are non-compensatory (failing any threshold disqualifies).' },
      { id: 'p292-6', topic: 'Selection', front: 'When is a selection test\'s utility maximized?', back: 'High predictive validity (r), moderate base rate (~50%), and low selection ratio (few openings relative to many applicants).' },
      { id: 'p292-7', topic: 'Training', front: 'List Kirkpatrick\'s 4 levels of training evaluation.', back: '1. Reaction (enjoyment/relevance), 2. Learning (knowledge acquired), 3. Behavior (on-the-job transfer), 4. Results (organizational ROI/metrics).' },
      { id: 'p292-8', topic: 'Appraisal', front: 'Which appraisal method best reduces leniency, halo, and central tendency bias?', back: 'Forced-Choice Rating (evaluator picks among pre-weighted statements without knowing hidden weights).' },
    ],
  },
  {
    id: 'prebuilt-deck-POS216',
    ownerId: 'local',
    courseId: 'POS216',
    courseCode: 'POS216',
    materialId: 'prebuilt-mat-POS216',
    title: 'POS216 Key Concepts',
    isPrebuilt: true,
    masteredIds: [],
    cards: [
      { id: 'p216-1', topic: 'Foundations', front: 'Distinguish IGOs, INGOs, and TOs with one example each.', back: 'IGOs: state-treaty bodies (UN/AU). INGOs: private non-profits (Amnesty International). TOs: hierarchical cross-border entities (MNCs like Shell).' },
      { id: 'p216-2', topic: 'League', front: 'Which 3 African states belonged to the League of Nations, and what crisis exposed its collapse?', back: 'Ethiopia (1923), Liberia, and Egypt. The 1935 Italian invasion of Ethiopia (Abyssinia) destroyed collective security credibility.' },
      { id: 'p216-3', topic: 'UN', front: 'What is the Ezulwini Consensus?', back: 'The official AU demand for 2 permanent veto-wielding seats (plus rotating seats) for Africa on the UN Security Council.' },
      { id: 'p216-4', topic: 'AU', front: 'What changed from OAU Article 3(2) to AU Article 4(h)?', back: 'Shifted from absolute non-interference ("Union of Tyrants") to non-indifference: Article 4(h) lets the AU intervene for war crimes, genocide, and crimes against humanity.' },
      { id: 'p216-5', topic: 'Arab League', front: 'Explain the Arab League "Dual Membership Paradox".', back: '10 African states belong to both the AU and Arab League, creating competing diplomatic loyalties and historic Afro-Arab friction.' },
      { id: 'p216-6', topic: 'NATO vs WTO', front: 'State the Otunbanjo Dual Thesis on the Warsaw Pact.', back: '1. Formal external collective defense counterweight to NATO. 2. Internal Soviet hegemonic control enforcing conformity (Hungary 1956, Czechoslovakia 1968).' },
      { id: 'p216-7', topic: 'EU-Africa', front: 'How do Cotonou EPAs differ from Lomé Conventions?', back: 'Lomé (1975–2000) granted non-reciprocal preferential access to African exports. Cotonou/EPAs (2000+) demand reciprocal tariff liberalization.' },
      { id: 'p216-8', topic: 'Trade', front: 'What does the Prebisch-Singer Hypothesis predict?', back: 'Primary commodity Terms of Trade (Export Price / Import Price × 100) decline long-term relative to manufactured goods.' },
      { id: 'p216-9', topic: 'OPEC', front: 'Who were the "Seven Sisters" and what is "Dutch Disease"?', back: 'Seven Western oil MNCs that controlled pricing before OPEC (1960). Dutch Disease = oil booms appreciate currency and hurt farming/manufacturing.' },
      { id: 'p216-10', topic: 'INGOs', front: 'What rule guarantees Amnesty International\'s impartiality?', back: 'Strict Financial Independence Rule: rejects all government and political party funding, relying purely on individual memberships/donations.' },
    ],
  },
  {
    id: 'prebuilt-deck-PSY226',
    ownerId: 'local',
    courseId: 'PSY226',
    courseCode: 'PSY226',
    materialId: 'prebuilt-mat-PSY226',
    title: 'PSY226 Key Concepts',
    isPrebuilt: true,
    masteredIds: [],
    cards: [
      { id: 'p226-1', topic: 'Freud', front: 'Contrast Pleasure Principle, Reality Principle, and Moral Imperative.', back: 'Id = Pleasure Principle (immediate gratification). Ego = Reality Principle (secondary process delay). Superego = Moral Imperative (Conscience & Ego Ideal).' },
      { id: 'p226-2', topic: 'Jung', front: 'Name Jung\'s 4 primary archetypes inside the Collective Unconscious.', back: 'Persona (social mask), Shadow (dark instincts), Anima/Animus (contrasexual archetypes), and Self (unity/wholeness).' },
      { id: 'p226-3', topic: 'Horney', front: 'List Karen Horney\'s 3 neurotic trends.', back: 'Moving Towards (compliant/approval), Moving Against (aggressive/power), and Moving Away (detached/self-sufficiency).' },
      { id: 'p226-4', topic: 'Erikson', front: 'Name Erikson\'s Adolescent and Late Adulthood crises and virtues.', back: 'Adolescence: Identity vs. Role Confusion (Fidelity). Late Adulthood: Ego Integrity vs. Despair (Wisdom).' },
      { id: 'p226-5', topic: 'Allport', front: 'Contrast Cardinal, Central, and Secondary traits.', back: 'Cardinal = rare, dominates entire life. Central = 5–10 core building blocks. Secondary = minor, situation-specific preferences.' },
      { id: 'p226-6', topic: 'Cattell', front: 'What are L-data, Q-data, and T-data in Cattell\'s 16PF system?', back: 'L-data = real-life records. Q-data = self-report questionnaires. T-data = objective, blind laboratory test situations.' },
      { id: 'p226-7', topic: 'Kelly', front: 'How does the Role Construct Repertory Test (RCRT) work?', back: 'Compares triads of significant people, asking how two are alike and different from the third to reveal hidden personal constructs.' },
      { id: 'p226-8', topic: 'Rogers', front: 'What produces psychological adjustment (Congruence) vs. neurosis in Carl Rogers\' theory?', back: 'Congruence = self-concept matches actual organismic experience. Incongruence = discrepancy from conditional worth causes anxiety.' },
      { id: 'p226-9', topic: 'Bandura', front: 'State Bandura\'s 4 processes separating Acquisition from Performance.', back: 'Acquisition: Attention & Retention. Performance: Motor Reproduction & Incentive/Motivation.' },
      { id: 'p226-10', topic: 'Genetics', front: 'Roughly what percentage of personality trait variance do twin studies attribute to genetics?', back: 'About 50% heritability (Robert Plomin), with non-shared environment explaining most of the remaining variance.' },
    ],
  },
  {
    id: 'prebuilt-deck-PSY205',
    ownerId: 'local',
    courseId: 'PSY205',
    courseCode: 'PSY205',
    materialId: 'prebuilt-mat-PSY205',
    title: 'PSY205 Key Concepts',
    isPrebuilt: true,
    masteredIds: [],
    cards: [
      { id: 'p205-1', topic: 'Principles', front: 'Distinguish Cephalocaudal vs. Proximodistal growth trends.', back: 'Cephalocaudal = head-to-tail (brain/upper body first). Proximodistal = center-outward (torso before fingers).' },
      { id: 'p205-2', topic: 'Bronfenbrenner', front: 'Differentiate Mesosystem, Exosystem, and Chronosystem.', back: 'Mesosystem = links between microsystems (home↔school). Exosystem = indirect settings (parent\'s workplace). Chronosystem = time/historical shifts.' },
      { id: 'p205-3', topic: 'Piaget', front: 'Contrast Assimilation and Accommodation.', back: 'Assimilation fits new info into an existing schema. Accommodation alters or builds a new schema when info conflicts.' },
      { id: 'p205-4', topic: 'Piaget', front: 'What hallmarks define the Preoperational stage (2–6 yrs)?', back: 'Symbolic language expands, but thinking shows Egocentrism (3-Mountain Task) and lack of Conservation due to centration.' },
      { id: 'p205-5', topic: 'Attachment', front: 'List Mary Ainsworth\'s 4 attachment styles.', back: 'Secure, Avoidant, Ambivalent/Anxious, and Disorganized (Main & Solomon).' },
      { id: 'p205-6', topic: 'Prenatal', front: 'Which prenatal stage is the critical period for teratogens, and what forms the CNS?', back: 'Embryonic stage (weeks 2–8, organogenesis). The Ectoderm germ layer forms the brain, spinal cord, nerves, and skin.' },
      { id: 'p205-7', topic: 'Neonate', front: 'What does the Apgar Scale evaluate and what scores indicate good vs. emergency status?', back: 'Appearance, Pulse, Grimace, Activity, Respiration at 1 & 5 mins. 7–10 = good; <4 = emergency.' },
      { id: 'p205-8', topic: 'Milestones', front: 'When do the pincer grasp and the vocabulary spurt emerge?', back: 'Pincer grasp (~9 months); Vocabulary spurt (~18 months: 7–9 new words/day).' },
      { id: 'p205-9', topic: 'Adulthood', front: 'Contrast Crystallized vs. Fluid intelligence across adulthood.', back: 'Crystallized (accumulated facts/vocabulary) remains stable or grows; Fluid (novel reasoning/processing speed) gradually declines.' },
    ],
  },
  {
    id: 'prebuilt-deck-POS214',
    ownerId: 'local',
    courseId: 'POS214',
    courseCode: 'POS214',
    materialId: 'prebuilt-mat-POS214',
    title: 'POS214 Key Concepts',
    isPrebuilt: true,
    masteredIds: [],
    cards: [
      { id: 'p214-1', topic: 'Post-Colonial', front: 'What is J.P. Nettl\'s "Dissociation-Continuity Syndrome"?', back: 'Leaders crave maximum break from colonialism yet remain completely dependent on inherited colonial structures to govern.' },
      { id: 'p214-2', topic: 'Approaches', front: 'Summarize B.J. Dudley\'s "Authentic" African paradigm.', back: 'Public corruption stems from a clash between the Traditional Moral Order (communal family duties) and inherited Western Legal-Economic Order.' },
      { id: 'p214-3', topic: 'State Theory', front: 'Compare Hamza Alavi\'s and Claude Ake\'s theories of the African state.', back: 'Alavi: Overdeveloped state bureaucracy relative to society. Ake: Non-autonomization — the state directly serves the ruling class for private accumulation.' },
      { id: 'p214-4', topic: 'Integration', front: 'Name Karl Deutsch\'s 5 stages of nation-building.', back: '1. Tribal Grouping → 2. Forceful Incorporation → 3. Minimal Compliance → 4. High Compliance → 5. Full Assimilation.' },
      { id: 'p214-5', topic: 'Executive', front: 'What did Jean Buchmann mean by "Neo-Presidentialism"?', back: 'Extreme personalized executive dominance in a monocephalous presidency where the leader heads state, government, and ruling party.' },
      { id: 'p214-6', topic: 'Military', front: 'What did Gus Liebenow\'s 1985 agricultural survey prove?', back: 'Disproved claims that soldiers are superior economic managers: only 1 of 8 African states with good agriculture was military-ruled.' },
      { id: 'p214-7', topic: 'Corruption', front: 'Define Terisa Turner\'s "Triangular Collusion".', back: 'Structured alliance linking civil-military leaders, top bureaucrats, and foreign MNCs to inflate contracts and siphon state wealth.' },
      { id: 'p214-8', topic: 'Ideology', front: 'Match Nyerere, Senghor, and Kaunda to their African political philosophies.', back: 'Nyerere = Ujamaa (Tanzania); Senghor = Négritude / Socialist Humanism (Senegal); Kaunda = Humanism (Zambia).' },
    ],
  },
  {
    id: 'prebuilt-deck-SOC215',
    ownerId: 'local',
    courseId: 'SOC215',
    courseCode: 'SOC215',
    materialId: 'prebuilt-mat-SOC215',
    title: 'SOC215 Key Concepts',
    isPrebuilt: true,
    masteredIds: [],
    cards: [
      { id: 's215-1', topic: 'Theory', front: 'Define C. Wright Mills\' "Sociological Imagination".', back: 'The ability to connect individual "personal troubles of milieu" to broader structural "public issues" of history and society.' },
      { id: 's215-2', topic: 'Functionalism', front: 'What do the letters in Talcott Parsons\' AGIL model stand for?', back: 'Adaptation (economy), Goal Attainment (polity), Integration (law/judiciary), Latency / Pattern Maintenance (family/education).' },
      { id: 's215-3', topic: 'Durkheim', front: 'List Durkheim\'s 4 structural types of suicide.', back: 'Egoistic (low integration), Altruistic (excess integration), Anomic (low regulation during rapid change), Fatalistic (excessive oppressive regulation).' },
      { id: 's215-4', topic: 'Interaction', front: 'Differentiate Role Strain from Role Conflict.', back: 'Role Strain = incompatible demands inside ONE status. Role Conflict = conflicting expectations between TWO OR MORE statuses.' },
      { id: 's215-5', topic: 'Micro-Theory', front: 'Contrast Garfinkel\'s Ethnomethodology and Goffman\'s Dramaturgy.', back: 'Garfinkel uses breaching experiments to expose unspoken rules. Goffman views social life as theatre (front stage, back stage, face-work).' },
      { id: 's215-6', topic: 'Social Problems', front: 'List Herbert Blumer\'s 5 stages in the life cycle of a social problem.', back: '1. Discovery → 2. Confirmation → 3. Prevention → 4. Eradication → 5. Implementation.' },
      { id: 's215-7', topic: 'Deviance', front: 'Name Merton\'s 5 Strain Theory adaptations.', back: 'Conformity, Innovation (goals accepted, illicit means e.g. cybercrime), Ritualism, Retreatism, Rebellion.' },
      { id: 's215-8', topic: 'Methods', front: 'What is methodological triangulation?', back: 'Combining quantitative surveys and qualitative methods (ethnography, interviews, FGDs) to cross-validate sociological findings.' },
    ],
  },
  {
    id: 'prebuilt-deck-PSY225',
    ownerId: 'local',
    courseId: 'PSY225',
    courseCode: 'PSY225',
    materialId: 'prebuilt-mat-PSY225',
    title: 'PSY225 Key Concepts',
    isPrebuilt: true,
    masteredIds: [],
    cards: [
      { id: 'p225-1', topic: 'Modalities', front: 'Distinguish PT, OT, and Speech Therapy (ST).', back: 'PT = gross motor, gait, mobility. OT = ADLs, fine motor, adaptive equipment. ST = speech, language, swallowing (dysphagia).' },
      { id: 'p225-2', topic: 'Model', front: 'How does the Social Model differ from the Medical Model of disability?', back: 'Medical model views disability as an individual biological deficit to cure. Social model locates disability in societal barriers and attitudes.' },
      { id: 'p225-3', topic: 'Diabetes', front: 'What is the exercise safety sequence in diabetes rehabilitation and why?', back: 'Perform resistance exercise BEFORE aerobic exercise to prevent rapid exercise-induced hypoglycemia.' },
      { id: 'p225-4', topic: 'Hypertension', front: 'Differentiate Resistant vs. Refractory Hypertension.', back: 'Resistant = uncontrolled on ≥3 drug classes (aldosterone fluid retention). Refractory = uncontrolled on ≥5 drug classes (sympathetic hyperfunction).' },
      { id: 'p225-5', topic: 'Counseling', front: 'List the 4 sequential stages of rehabilitation counseling.', back: '1. Needs Assessment → 2. Preparation → 3. Information & Strategy → 4. Follow-Up & Evaluation.' },
      { id: 'p225-6', topic: 'Training', front: 'How many credits and internship hours are standard for CRC/LPC training?', back: '60-credit Master\'s degree plus at least 600 hours of supervised field internship.' },
      { id: 'p225-7', topic: 'Theory', front: 'How does the Serenity Prayer connect to Rotter\'s Locus of Control in recovery?', back: 'Balances shifting from external to internal agency while realistically accepting unalterable external realities.' },
      { id: 'p225-8', topic: 'Assessment', front: 'Name the 4 functional domains evaluated in pre-rehab assessment.', back: 'Educational, Social, Vocational, and Self-Maintenance domains.' },
    ],
  },
  {
    id: 'prebuilt-deck-PSY206',
    ownerId: 'local',
    courseId: 'PSY206',
    courseCode: 'PSY206',
    materialId: 'prebuilt-mat-PSY206',
    title: 'PSY206 Key Concepts',
    isPrebuilt: true,
    masteredIds: [],
    cards: [
      { id: 'p206-1', topic: 'Groups', front: 'Explain Zajonc\'s Drive Theory of social facilitation.', back: 'Presence of others increases arousal, boosting dominant responses: facilitates easy/well-learned tasks, impairs complex/novel tasks.' },
      { id: 'p206-2', topic: 'Relationships', front: 'What are Gottman\'s Four Horsemen of marital dissolution?', back: 'Criticism, Defensiveness, Stonewalling, and Contempt (strongest predictor of divorce).' },
      { id: 'p206-3', topic: 'Self', front: 'In Higgins\' Self-Discrepancy Theory, what emotions stem from Ideal vs. Ought gaps?', back: 'Actual vs. Ideal = dejection (sadness/disappointment). Actual vs. Ought = agitation (anxiety/guilt/fear).' },
      { id: 'p206-4', topic: 'Influence', front: 'Contrast Sherif\'s informational vs. Asch\'s normative conformity.', back: 'Informational (Sherif) = desire to be accurate in ambiguity. Normative (Asch) = desire to fit in and avoid social rejection.' },
      { id: 'p206-5', topic: 'Influence', front: 'Compare Foot-in-the-Door vs. Door-in-the-Face compliance.', back: 'FITD = small request agreed → larger target request. DITF = huge request refused → smaller concession request.' },
      { id: 'p206-6', topic: 'Attribution', front: 'In Kelley\'s Covariation Model, what pattern gives a situational vs. dispositional attribution?', back: 'High Consensus + High Distinctiveness + High Consistency = Situational. Low Consensus + Low Distinctiveness + High Consistency = Dispositional.' },
      { id: 'p206-7', topic: 'Intergroup', front: 'What ended group hostility in Sherif\'s Robbers Cave experiment?', back: 'Superordinate goals — shared tasks achievable only through mutual cooperation.' },
      { id: 'p206-8', topic: 'Altruism', front: 'What did Darley & Batson\'s Good Samaritan study find?', back: 'Time pressure drastically reduced helping behavior (60% down to 10%).' },
    ],
  },
  {
    id: 'prebuilt-deck-FSS204',
    ownerId: 'local',
    courseId: 'FSS204',
    courseCode: 'FSS204',
    materialId: 'prebuilt-mat-FSS204',
    title: 'FSS204 Formulas & Concepts',
    isPrebuilt: true,
    masteredIds: [],
    cards: [
      { id: 'f204-1', topic: 'Scales', front: 'Compare Interval and Ratio scales with examples.', back: 'Interval has equal intervals but NO true zero (Celsius, IQ). Ratio has equal intervals AND a true absolute zero (income, age, weight).' },
      { id: 'f204-2', topic: 'Graphs', front: 'State Sturge\'s Rule and how an Ogive is plotted.', back: 'k = 1 + 3.322 · log₁₀(N). An Ogive plots Upper Class Boundaries (x) against Cumulative Frequencies (y).' },
      { id: 'f204-3', topic: 'Central Tendency', front: 'State Pearson\'s Empirical Approximation Rule.', back: 'Mean − Mode = 3(Mean − Median). In positive skewness: Mode < Median < Mean.' },
      { id: 'f204-4', topic: 'Dispersion', front: 'Formula and interpretation of Coefficient of Variation (CV).', back: 'CV = (s / x̄) × 100%. Unitless relative spread: lower CV means higher consistency/stability.' },
      { id: 'f204-5', topic: 'Regression', front: 'State Spearman\'s Rank Correlation (r_s) formula and meaning of r².', back: 'r_s = 1 − [6Σd² / (n(n² − 1))]. r² = proportion of variance in Y explained by X.' },
      { id: 'f204-6', topic: 'Distributions', front: 'Mean and variance of Binomial vs. Poisson distributions.', back: 'Binomial: μ = np, σ² = npq. Poisson: μ = σ² = λ (unique property: mean equals variance).' },
      { id: 'f204-7', topic: 'Inference', front: 'Distinguish Type I (α) and Type II (β) errors.', back: 'Type I (α): rejecting a TRUE H₀ (false positive / producer\'s risk). Type II (β): failing to reject a FALSE H₀ (false negative / consumer\'s risk).' },
      { id: 'f204-8', topic: 'Chi-Square', front: 'State Chi-Square statistic, Expected cell formula, and degrees of freedom for r×c table.', back: 'χ² = Σ[(O − E)² / E]; E = (Row Total × Col Total) / N; df = (r − 1)(c − 1). Ensure E ≥ 5 (Yates correction for 2×2).' },
      { id: 'f204-9', topic: 'Time Series', front: 'Compare Additive and Multiplicative time series models.', back: 'Additive: O = T + S + I (constant seasonal swing). Multiplicative: O = T × S × I (seasonal swing grows proportionally with trend).' },
    ],
  },
  {
    id: 'prebuilt-deck-SOC206',
    ownerId: 'local',
    courseId: 'SOC206',
    courseCode: 'SOC206',
    materialId: 'prebuilt-mat-SOC206',
    title: 'SOC206 Key Concepts',
    isPrebuilt: true,
    masteredIds: [],
    cards: [
      { id: 's206-1', topic: 'Marriage', front: 'Distinguish Bride Price (Bridewealth) from Dowry.', back: 'Bride Price transfers from groom\'s family to bride\'s family (validates marriage & offspring). Dowry comes from the bride\'s natal family into the marital home.' },
      { id: 's206-2', topic: 'Family', front: 'Contrast Family of Orientation vs. Family of Procreation.', back: 'Orientation = family you are born and socialized into. Procreation = family you form through marriage and parenting.' },
      { id: 's206-3', topic: 'Economy', front: 'What are Usufruct Rights in African land tenure?', back: 'Customary right to cultivate and enjoy fruits of communally held lineage land without the right to sell or alienate it.' },
      { id: 's206-4', topic: 'Exchange', front: 'Name Polanyi\'s 3 modes of exchange and 3 forms of reciprocity.', back: 'Modes: Reciprocity, Redistribution, Market Exchange (e.g. Dantokpa). Reciprocity: Generalized (kin), Balanced (equal), Negative (self-gain).' },
      { id: 's206-5', topic: 'Religion', front: 'Match Olódùmarè, Roog, and Ruhanga to their peoples.', back: 'Olódùmarè = Yoruba (Nigeria); Roog = Serer (Senegal/Gambia); Ruhanga = Nyoro (Uganda).' },
      { id: 's206-6', topic: 'Politics', front: 'Explain the checks and balances in the pre-colonial Oyo Empire.', back: 'Aláàfin (executive monarch), Oyomesi (7 kingmakers led by Bashorun who could present empty calabash), and Ogboni (sacred judicial mediator).' },
      { id: 's206-7', topic: 'Kingship', front: 'What are Edaiken and Emwinekhua in Benin coronation rituals?', back: 'Edaiken = title of Crown Prince during investiture. Emwinekhua = royal funeral rites for the deceased Oba. 7th-day blood anointing substitutes for human life.' },
      { id: 's206-8', topic: 'Law', front: 'What is Legal Dualism in post-colonial Africa?', back: 'Concurrent operation of indigenous customary/Sharia legal systems alongside Western statutory common law.' },
    ],
  },
];
