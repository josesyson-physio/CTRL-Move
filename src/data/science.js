// The research behind Ctrl+Move. Each feature cites the studies it uses.
// Keep entries short: what was found, and how Ctrl+Move uses it.

export const SOURCES = {
  moon2024: {
    cite: 'Moon YJ, Ahn TY, Suh SW, et al. A preliminary diagnostic model for forward head posture among adolescents using forward neck tilt angle and radiographic sagittal alignment parameters. Diagnostics. 2024;14(4):394.',
    url: 'https://doi.org/10.3390/diagnostics14040394',
    found: 'The forward neck tilt angle (vertical against the shoulder–ear line) graded forward head posture: normal under 12°, level 1 12–25°, level 2 25–40°, level 3 40° and over.',
    use: 'Bands for the Head-forward angle in the AI Posture Scan.',
  },
  cva: {
    cite: 'Accuracy and best cutoff point of photographic postural angles to discriminate slight and moderate-to-severe forward head posture. Physiotherapy Theory and Practice. 2024;40(2):377–385.',
    url: 'https://doi.org/10.1080/09593985.2022.2117581',
    found: 'In 90 adults, a craniovertebral angle of 45.5° best separated slight from moderate-to-severe forward head posture (sensitivity 0.93, AUC 0.88).',
    use: 'Bands for the physio-marked CVA in the scan.',
  },
  ludwig2025: {
    cite: 'Ludwig O. Posture analysis in the sagittal plane: practical guidelines with reference values. Anatomia. 2025;4(2):5.',
    url: 'https://doi.org/10.3390/anatomia4020005',
    found: 'Recommends a craniovertebral angle reference of 47–50° (C7 to the tragus of the ear).',
    use: 'Reference range shown with the CVA.',
  },
  raine1997: {
    cite: 'Raine S, Twomey LT. Head and shoulder posture variations in 160 asymptomatic women and men. Arch Phys Med Rehabil. 1997;78(11):1215–1223. Norms as applied in Li X, et al. Front Med. 2026;13:1727688.',
    url: 'https://doi.org/10.3389/fmed.2026.1727688',
    found: 'Head tilt within 0–3° and shoulder height difference within 0–1° are treated as normal symmetry.',
    use: 'Head tilt and shoulder level in the front-view scan.',
  },
  kendall: {
    cite: 'Singla D, Veqar Z. Photogrammetric assessment of upper body posture using postural angles: a literature review. J Chiropr Med. 2017;16(2):131–138.',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5446097/',
    found: 'Head and shoulder postural angles measured on photographs are reliable and valid against radiographs; in ideal alignment the plumb line passes through the ear, shoulder and hip.',
    use: 'Why a photo-based scan is a sound screening method, and the plumb-line reference.',
  },
  andersen2011: {
    cite: 'Andersen LL, Saervoll CA, Mortensen OS, et al. Effectiveness of small daily amounts of progressive resistance training for frequent neck/shoulder pain: randomised controlled trial. Pain. 2011;152(2):440–446.',
    url: 'https://search.pedro.org.au/search-results/record-detail/27813',
    found: '198 office-based adults with frequent neck/shoulder pain did lateral raises with elastic tubing for 2 or 12 minutes a day, 5 days a week. After 10 weeks, pain fell 1.4 points (0–10) in the 2-minute group versus controls. PEDro quality score 8/10.',
    use: 'The daily 2-minute strength routine in Your Move Plan.',
  },
  chen2018: {
    cite: 'Chen X, Coombes BK, Sjøgaard G, et al. Workplace-based interventions for neck pain in office workers: systematic review and meta-analysis. Phys Ther. 2018;98(1):40–62.',
    url: 'https://search.pedro.org.au/search-results/record-detail/51403',
    found: 'Across 27 trials, neck and shoulder strengthening and general fitness training reduced neck pain in symptomatic office workers, with larger effects for strengthening and greater participation.',
    use: 'Strength work is the backbone of the plan, and adherence is rewarded.',
  },
  jones2024: {
    cite: 'Jones LB, Jadhakhan F, Falla D. The influence of exercise on pain, disability and quality of life in office workers with chronic neck pain: a systematic review and meta-analysis. Appl Ergon. 2024;117:104216.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/38219373/',
    found: 'Strengthening the neck, shoulder and shoulder-blade muscles reduced neck pain and disability in office workers (low certainty evidence).',
    use: 'Supports the neck and shoulder strength focus.',
  },
  sheikhhoseini2018: {
    cite: 'Sheikhhoseini R, Shahrbanian S, Sayyadi P, O\u2019Sullivan K. Effectiveness of therapeutic exercise on forward head posture: a systematic review and meta-analysis. J Manipulative Physiol Ther. 2018;41(6):530–539.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/30107937/',
    found: 'Pooled trials of corrective exercise for forward head posture improved the craniovertebral angle.',
    use: 'Why the plan targets your scan findings with specific exercises, and why you rescan.',
  },
  waongenngarm2021: {
    cite: 'Waongenngarm P, van der Beek AJ, Akkarakittichoke N, Janwantanakul P. Effects of an active break and postural shift intervention on preventing neck and low-back pain among high-risk office workers: a 3-arm cluster-randomized controlled trial. Scand J Work Environ Health. 2021;47(4):306–317.',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8091075/',
    found: 'Over 6 months, new neck pain occurred in 17% of the active-break group versus 44% of controls; new low-back pain in 9% versus 33%.',
    use: 'Work-block timer, Posture Guard break prompts and the micro-breaks in the plan.',
  },
  buckley2015: {
    cite: 'Buckley JP, Hedge A, Yates T, et al. The sedentary office: an expert statement on the growing case for change towards better health and productivity. Br J Sports Med. 2015;49(21):1357–1362.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/26034192/',
    found: 'Desk-based workers should build up to 2 hours a day of standing and light activity during work hours, progressing to 4 hours, by regularly breaking up sitting.',
    use: 'The standing and light-activity target that grows each week of the plan.',
  },
  who2020: {
    cite: 'Bull FC, Al-Ansari SS, Biddle S, et al. World Health Organization 2020 guidelines on physical activity and sedentary behaviour. Br J Sports Med. 2020;54(24):1451–1462.',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7719906/',
    found: 'Adults should do 150–300 minutes of moderate activity a week plus muscle strengthening on 2 or more days, and limit sedentary time; replacing it with any activity, even light, helps.',
    use: 'Weekly activity goal in the plan and the Body Check-in.',
  },
  talens2023: {
    cite: 'Talens-Estarelles C, Cerviño A, García-Lázaro S, Fogelton A, Sheppard A, Wolffsohn JS. The effects of breaks on digital eye strain, dry eye and binocular vision: testing the 20-20-20 rule. Cont Lens Anterior Eye. 2023;46(2):101744.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/35963776/',
    found: 'Two weeks of 20-20-20 reminders (every 20 minutes, look 20 feet away for 20 seconds) reduced digital eye strain and dry eye symptoms.',
    use: 'Eye breaks in the plan and Posture Guard.',
  },
  kuo2021: {
    cite: 'Kuo YL, Huang KY, Kao CY, Tsai YJ. Sitting posture during prolonged computer typing with and without a wearable biofeedback sensor. Int J Environ Res Public Health. 2021;18(10):5430.',
    url: 'https://doi.org/10.3390/ijerph18105430',
    found: 'During an hour of typing, real-time posture feedback significantly reduced neck flexion and thoracic kyphosis angles.',
    use: 'Why Posture Guard nudges you in real time.',
  },
  kuorinka1987: {
    cite: 'Kuorinka I, Jonsson B, Kilbom A, et al. Standardised Nordic questionnaires for the analysis of musculoskeletal symptoms. Appl Ergon. 1987;18(3):233–237.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/15676628/',
    found: 'A reliable, standardised screening questionnaire for work-related symptoms across nine body regions, over the last 12 months and the last 7 days.',
    use: 'The structure of the Body Check-in.',
  },
  descatha2007: {
    cite: 'Descatha A, Roquelaure Y, Chastang JF, et al. Validity of Nordic-style questionnaires in the surveillance of upper-limb work-related musculoskeletal disorders. Scand J Work Environ Health. 2007;33(1):58–65.',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2980505/',
    found: 'Nordic-style questionnaires are useful for surveillance of work-related disorders, especially when they include numerical severity scales.',
    use: 'The 0–10 severity added to each region in the check-in.',
  },
  osha: {
    cite: 'U.S. Occupational Safety and Health Administration. Computer Workstations eTool: Evaluation Checklist.',
    url: 'https://www.osha.gov/etools/computer-workstations/checklists/evaluation',
    found: 'A yes/no checklist covering working posture, seating, keyboard and mouse, monitor, laptops and phones, and work habits; any "no" points to a fix.',
    use: 'The Desk Audit (adapted and shortened).',
  },
  finucane2020: {
    cite: 'Finucane LM, Downie A, Mercer C, et al. International framework for red flags for potential serious spinal pathologies. J Orthop Sports Phys Ther. 2020;50(7):350–372.',
    url: 'https://doi.org/10.2519/jospt.2020.9971',
    found: 'An IFOMPT framework for spotting rare but serious causes of spinal pain: cauda equina syndrome, spinal fracture, malignancy and infection.',
    use: 'The safety screen before any exercise plan.',
  },
  rushton2023: {
    cite: 'Rushton A, Carlesso LC, Flynn T, et al. International framework for examination of the cervical region for potential of vascular pathologies of the neck prior to musculoskeletal intervention: International IFOMPT Cervical Framework. J Orthop Sports Phys Ther. 2023;53(1):7–22.',
    url: 'https://doi.org/10.2519/jospt.2022.11147',
    found: 'Guidance for recognising rare vascular causes of neck pain and headache, such as dizziness, double vision or trouble speaking alongside neck pain.',
    use: 'The neck questions in the safety screen.',
  },
  mediapipe: {
    cite: 'Bazarevsky V, Grishchenko I, Raveendran K, et al. BlazePose: on-device real-time body pose tracking. CVPR Workshop on Computer Vision for AR/VR, 2020. MediaPipe Pose, Apache 2.0.',
    url: 'https://arxiv.org/abs/2006.10204',
    found: 'A lightweight neural network that finds 33 body landmarks in real time on a phone.',
    use: 'The on-device engine behind the AI Posture Scan and Posture Guard. No photo leaves your device.',
  },
};

// How each feature uses the evidence (shown on the Science page).
export const SCIENCE_GROUPS = [
  { title: 'AI Posture Scan', blurb: 'A camera finds your body landmarks and measures the angles physios measure on posture photos.', ids: ['mediapipe', 'kendall', 'moon2024', 'cva', 'ludwig2025', 'raine1997'] },
  { title: 'Posture Guard', blurb: 'Live, private feedback while you work, plus break prompts.', ids: ['kuo2021', 'waongenngarm2021', 'talens2023'] },
  { title: 'Your Move Plan', blurb: 'Small daily doses of the exercise that trials show works for desk workers.', ids: ['andersen2011', 'chen2018', 'jones2024', 'sheikhhoseini2018', 'buckley2015', 'who2020'] },
  { title: 'Body Check-in and Desk Audit', blurb: 'Standard screening tools, adapted for a phone.', ids: ['kuorinka1987', 'descatha2007', 'osha'] },
  { title: 'Safety first', blurb: 'Questions that tell you when to see a doctor before exercising.', ids: ['finucane2020', 'rushton2023'] },
];
