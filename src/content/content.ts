import site from './site.json';
import { getInquiryState, inquiryHref } from './inquiry.mjs';

export const productActionConfig = {
  label: 'Download',
  href: '/#download',
};
export const browserAction = {
  label: 'Try here',
  href: '/app/',
};
export const inquiryAction = getInquiryState(site.contactEmail);
export const licence = {
  ...site.licence,
  dateLabel: new Date(site.licence.date).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }),
};
export const policies = {
  ...site.policies,
  updatedLabel: new Date(site.policies.updated).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }),
};
export const commercial = {
  ...site.commercial,
  priceLabel: new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: site.commercial.currency,
    maximumFractionDigits: 0,
  }).format(site.commercial.price),
};
// Online checkout through Paddle (/checkout/); off until site.json has both the client token and the price.
export const checkout = {
  open: Boolean(site.paddle.clientToken && site.paddle.priceId),
  href: '/checkout/',
  label: 'Buy online',
  maxSeats: 20,
};
export const licensingAction = {
  label: 'Ask about licensing',
  href: inquiryHref(
    licence.email,
    'My intended use:\n\nMy licensing question:',
    'Prelimina — licensing enquiry',
  ),
};

// Frames from Prelimina FLIP runs of the Hu, Kashiwagi & Kishev (2004) tank (T = 1.3 s, 6 cm fill,
// amplitude reduced from 0.06 to 0.015 m), side view over two forcing periods (3T-5T); the source cases live in prelimina-cases/showcase/kishev_workflow.
export const workflowIllustration = [
  {
    id: 'set-up',
    title: 'Set up',
    illustration: 'Define a tank, its fill level, and the motion.',
    media: {
      src: '/assets/workflow/set-up.webp',
      still: '/assets/workflow/set-up.webp',
      alt: 'Side view of a rectangular tank with a shallow layer of water at rest.',
    },
  },
  {
    id: 'simulate',
    title: 'Simulate',
    illustration: 'Inspect fluid motion.',
    media: {
      src: '/assets/workflow/simulate.webp',
      still: '/assets/workflow/simulate-still.webp',
      alt: 'Prelimina simulation of the tank shaken side to side: a wave travels back and forth and runs up each end wall.',
    },
  },
  {
    id: 'iterate',
    title: 'Iterate',
    illustration: 'Add a baffle, rerun, and compare.',
    media: {
      src: '/assets/workflow/iterate.webp',
      still: '/assets/workflow/iterate-still.webp',
      alt: 'The same tank and motion with a floor baffle at mid-length.',
    },
  },
] as const;

export const availabilityLabels = {
  released: 'Released',
  in_development: 'In development',
  planned: 'Planned',
} as const;

export interface ShowcaseMediaConfig {
  kind: 'image' | 'video';
  src: string;
  alt?: string;
  caption?: string;
  aspectRatio?: string;
  fit?: 'contain' | 'cover';
  poster?: string;
  controls?: boolean;
}

export type ShowcaseIllustrationType = 'baffle' | 'tank' | 'pipe';

interface Application {
  slug: string;
  number: string;
  title: string;
  category: string;
  type: ShowcaseIllustrationType;
  availability: keyof typeof availabilityLabels;
  description: string;
  media?: ShowcaseMediaConfig;
  chart?: ShowcaseMediaConfig;
  metricsHeading?: string;
  question: string;
  inputs: string;
  variables: string;
  controls: string;
  outputs: string;
  metrics: string;
  assumptions: string;
  limitation: string;
  nextAction: { label: string; href: string };
}

export const showcases: readonly Application[] = [
  {
    slug: 'sloshing-validation',
    number: '01',
    title: 'Check sloshing wall pressure against experiment.',
    category: 'Tanks & prescribed motion',
    type: 'tank',
    availability: 'in_development',
    description:
      'Shake a shallow tank side to side and compare the wall-pressure history with published measurements.',
    media: {
      kind: 'image',
      src: '/assets/showcases/sloshing-validation.webp',
      alt: 'Side view of the tank as the water sloshes and slams into the end wall, coloured by speed. Below it, the simulated pressure at the wall probe P1 draws in step with the motion over the measured trace; each impact spike lines up with a measured one.',
      caption:
        'A repeat Prelimina run of the same set-up over the last five forcing periods (its impulse: −0.3 %). The P1 trace draws in step with the tank-fixed view, coloured by speed (0–2 m/s). The measured trace is placed by the same cross-correlation phase shift; simulated impact spikes above 3500 Pa run off the top. Development build 80e942f6.',
      aspectRatio: '960 / 900',
      fit: 'contain',
    },
    chart: {
      kind: 'image',
      src: '/assets/showcases/sloshing-validation-chart.svg',
      alt: 'Line chart of phase-averaged wall pressure over one forcing period. The Prelimina curve follows the measured double-humped impact peak; the published CIP-CSL3 simulation reaches a lower peak.',
      caption:
        'Pressure at P1, 5 cm above the floor on the end wall, averaged over five forcing periods once the motion is steady. Experiment and CIP-CSL3 from Hu, Kashiwagi and Kishev (2004), Fig. 3; impulse is integrated over the plotted range, clipped at 2500 Pa where the printed figure ends. Prelimina FLIP with density projection and two PBD iterations, 3 mm grid, CFL 0.4. Development build 80e942f6.',
      aspectRatio: '460.8 / 280.8',
      fit: 'contain',
    },
    metricsHeading: 'Comparison with measurements',
    question:
      'Does the simulated pressure on the tank wall match what was measured?',
    inputs:
      'A 0.6 m long tank with 6 cm of water, moved sideways with a 6 cm amplitude at a 1.3 s period, close to the first sloshing mode. Water properties and gravity.',
    variables:
      'Forcing period and amplitude, fill depth, and grid spacing. The published experiment also covers 0.8 s and 1.7 s periods.',
    controls:
      'The same tank, fill, motion, and probe position as the experiment. The motion is ramped in over the first three periods and the comparison uses periods 13 to 18.',
    outputs:
      'A pressure history at the wall probe, exported as CSV, and the live fluid view.',
    metrics:
      'Pressure impulse per period: −2.4 % against the experiment (the published CIP-CSL3 simulation: −28 %). RMS difference of the phase-averaged curves: 121 Pa (CIP-CSL3: 165 Pa). A repeat run of the same set-up gave −0.3 % and 130 Pa, so run-to-run spread is about 2 %. A 4, 3 and 2 mm grid study on an earlier build stayed within ±3 % in impulse.',
    assumptions:
      'The tank motion is imposed, applied as an acceleration of the tank frame. The water is a single liquid; the air above it is not simulated. The model is a 6 cm wide slice between walls, 20 cells across, so the flow is close to two-dimensional.',
    limitation:
      'One forcing period and one probe from a single published experiment. The experiment does not state its time origin, so the curves are aligned in phase by cross-correlation before comparison; peaks above 2500 Pa are clipped, so impact maxima are not compared. Individual simulated impact peaks vary from period to period and reach well above the printed range.',
    nextAction: {
      label: 'Explore motion capabilities',
      href: '/capabilities/#motion',
    },
  },
  {
    slug: 'dam-break-validation',
    number: '02',
    title: 'Check a dam-break impact on a box against experiment.',
    category: 'Free-surface impact',
    type: 'tank',
    availability: 'in_development',
    description:
      'Release a column of water onto a box in a long tank and compare the impact pressure and water levels with measurements.',
    media: {
      kind: 'image',
      src: '/assets/showcases/dam-break-validation.webp',
      alt: 'Perspective view of a long tank. A column of water at the far end collapses, runs along the floor, slams into a small box and sprays over it, then sloshes back. Below it, the simulated pressure on the front of the box draws in step over the measured trace.',
      caption:
        'A repeat Prelimina run with the record settings, coloured by speed (0–4 m/s). The P1 trace draws in step with the view over the measured one. Development build 288a4f34, which gives the same P1 and P2 impulses as the run in the chart (+13 % and +4 %).',
      aspectRatio: '960 / 770',
      fit: 'contain',
    },
    chart: {
      kind: 'image',
      src: '/assets/showcases/dam-break-validation-chart.svg',
      alt: 'Two line charts over six seconds. Top: pressure at P1 on the front of the box; the Prelimina curve rises with the measured impact, peaks somewhat higher and then follows the measured decay and the returning wave. Bottom: water level near the reservoir end wall; the Prelimina curve follows the measured drawdown and the returning wave closely.',
      caption:
        'Pressure at P1 on the front of the box, 21 mm above the floor, and the water level 0.58 m from the reservoir end wall. Experiment: MARIN measurements distributed as SPHERIC benchmark Test 2 (Kleefsman et al. 2005); both pressure signals use a 10 ms moving average. Prelimina FLIP with density projection and two PBD iterations, 10 mm grid, CFL 0.4, open roof. Development build a96e149a.',
      aspectRatio: '460.8 / 403.2',
      fit: 'contain',
    },
    metricsHeading: 'Comparison with measurements',
    question:
      'Does the simulated impact load on an obstacle, and the water level that follows, match what was measured?',
    inputs:
      'A 3.22 m long, 1 m wide tank with a 0.55 m column of water at one end and a 0.16 × 0.16 × 0.40 m box on the floor in its path. Water properties and gravity. The column is released at t = 0.',
    variables:
      'Grid spacing (13.3, 10 and 8 mm) and the time-step limit (CFL 2 and 0.4).',
    controls:
      'The tank, box, water column and sensor positions of the MARIN experiment (SPHERIC benchmark Test 2): four pressure sensors on the front of the box, four on its top, and four water-level gauges along the tank.',
    outputs:
      'Pressure histories at the eight box sensors and four water-level histories, exported as CSV, and the live fluid view.',
    metrics:
      'Pressure impulse over the first second at the two lowest front sensors: +13 % (P1) and +4 % (P2) against the experiment. Mean pressure from 2 to 6 s, including the reflected waves, within 5 % on all four front sensors. The impact reaches P1 to P3 within 20 ms of the measurement. Water level near the reservoir end wall: median error 8 mm over 6 s; the returning wave arrives within 0.1 s. At the record settings the 10 and 8 mm grids give the same impulses, +13 % and +4 %; on 13.3, 10 and 8 mm grids at CFL 2 the P1 impulse stays between +8 % and +11 %.',
    assumptions:
      'A single liquid; the air is not simulated, so trapped air pockets close freely. The gate that holds the water in the experiment is not modelled: the column is released at once. Each pressure is the average over a small sphere of water in front of the sensor, not a flush wall transducer. The tank is open at the top, as in the experiment.',
    limitation:
      'One experiment. The two upper front sensors, P3 and P4, 0.10 and 0.14 m up and close to the top edge of the box, peak 30 % and 75 % below the measurement on every grid; the cause is not yet known. The sensors on top of the box show short spikes at about 1.5 s, up to 2.7 times the measured peak, that the experiment does not. The impact peaks sit 32 % (P1) and 17 % (P2) above the measurement on both record grids, and at CFL 2 they rise as the grid is refined, so impulses are compared rather than peaks.',
    nextAction: {
      label: 'Explore geometry capabilities',
      href: '/capabilities/#geometry',
    },
  },
  {
    slug: 'liquid-handling',
    number: '03',
    title: 'Follow water through two outlets.',
    category: 'Liquid handling',
    type: 'pipe',
    availability: 'in_development',
    description:
      'Watch a tank drain through two pipes at different heights as the water level falls.',
    media: {
      kind: 'image',
      src: '/assets/showcases/two-outlet-tank.webp',
      alt: 'Side cutaway of a tank draining through two horizontal pipes. Both jets run at first; the upper jet thins and stops once the level falls below its pipe, while the lower jet keeps flowing.',
      caption:
        'Prelimina FLIP run of a 4 m tank draining through two 0.75 m square pipes, side cutaway coloured by speed (0–10 m/s). Development build 482769ac.',
      aspectRatio: '960 / 764',
      fit: 'contain',
    },
    question:
      'How does the discharge pattern change as the water level falls past each outlet?',
    inputs:
      'Tank and pipe geometry, an initial water level, liquid properties, gravity, and open outlets at the domain boundary.',
    variables:
      'Outlet heights, pipe size, and the initial level. Change one at a time.',
    controls:
      'Keep the grid, numerical settings, initial level, and observation interval the same between variants.',
    outputs:
      'A live fluid view coloured by speed and particle exports for offline rendering.',
    metrics:
      'Time until the upper jet stops, and the remaining level.',
    assumptions:
      'A finite store with no inflow, fixed geometry, and a single liquid without air entrainment. The jets leave through open boundaries.',
    limitation:
      'Pressure outlets are applied at the domain faces; general finite outlet surfaces are not yet supported.',
    nextAction: {
      label: 'Explore geometry and boundaries',
      href: '/capabilities/#geometry',
    },
  },
  {
    slug: 'spillway-gates',
    number: '04',
    title: 'Watch a gated spillway release.',
    category: 'Hydraulic structures',
    type: 'pipe',
    availability: 'in_development',
    description:
      'Lift the gates on a labyrinth spillway and follow the released water over the crest and down the chute.',
    media: {
      kind: 'image',
      src: '/assets/showcases/labyrinth-spillway.webp',
      alt: 'The labyrinth spillway set up in the Prelimina interface, followed by an orbit around the exported flow: water released through two gates runs down the chute, coloured by speed.',
      caption:
        'Set-up and run in the Prelimina interface, then the exported particles rendered in ParaView. Development build 482769ac.',
      aspectRatio: '16 / 9',
      fit: 'contain',
    },
    question:
      'How does the released water spread over the crest and through the chute as the gates open?',
    inputs:
      'Spillway and gate geometry, an initial upstream store, liquid properties, gravity, and a prescribed gate motion.',
    variables:
      'Gate opening history, upstream level, and crest or chute geometry. Change one at a time.',
    controls:
      'Keep the grid, numerical settings, initial store, and observation interval the same between variants.',
    outputs:
      'A live fluid view coloured by speed and particle exports for offline rendering.',
    metrics:
      'Time for the front to reach the chute, wetted extent, and discharge over the crest.',
    assumptions:
      'A finite upstream store with no inflow, rigid gates on a prescribed lift, and a single liquid without air entrainment.',
    limitation:
      'Moving gates need flush contact with the structure and walls at least three cells thick. The geometry resembles a real structure but is not a model of it.',
    nextAction: {
      label: 'Explore geometry and boundaries',
      href: '/capabilities/#geometry',
    },
  },
  {
    slug: 'reduced-gravity',
    number: '05',
    title: 'Compare sloshing at reduced gravity.',
    category: 'Reduced gravity',
    type: 'tank',
    availability: 'in_development',
    description:
      'Shake the same tank the same way at 1 g and at 0.01 g and compare how the liquid moves.',
    media: {
      kind: 'image',
      src: '/assets/showcases/reduced-gravity.webp',
      alt: 'Two identical tanks shaken side to side. At 1 g a single wave travels the tank; at 0.01 g the liquid is thrown up the walls in thin sheets that arc slowly back down.',
      caption:
        'Prelimina FLIP runs of the same 0.6 m tank and motion at 1 g (top) and 0.01 g (bottom); surface tension off. Side view coloured by speed (0–0.8 m/s). Development build 482769ac.',
      aspectRatio: '960 / 1160',
      fit: 'contain',
    },
    question: 'How does the liquid’s motion change when gravity is reduced?',
    inputs:
      'Tank geometry, fill level, liquid properties, a gravity value, and a prescribed motion history.',
    variables:
      'Gravity level, or the amplitude and period of the motion. Change one at a time.',
    controls:
      'Use the same geometry, fill, motion, numerical settings, and observation interval for every gravity level.',
    outputs:
      'Live fluid views and particle exports for offline rendering.',
    metrics:
      'Wall run-up and how long liquid stays off the floor.',
    assumptions:
      'A single liquid in a passive void, constant reduced gravity, and an imposed tank motion. Surface tension and wetting are switched off.',
    limitation:
      'At very low gravity surface tension and wetting dominate real liquid behaviour; they are switched off here, so this is reduced-gravity sloshing, not capillary microgravity behaviour. Gas, thermal, and propellant effects are not represented.',
    nextAction: {
      label: 'Explore motion capabilities',
      href: '/capabilities/#motion',
    },
  },
  {
    slug: 'capillary-microgravity',
    number: '06',
    title: 'Wetting takes over in microgravity.',
    category: 'Microgravity',
    type: 'tank',
    availability: 'in_development',
    description:
      'Drop a half-filled spherical tank from 0.1 g to 0.001 g and watch surface tension and the wall contact angle reshape the liquid.',
    media: {
      kind: 'image',
      src: '/assets/showcases/capillary-microgravity.webp',
      alt: 'Two half-filled spherical tanks side by side. After gravity drops, the wetting liquid on the left climbs the wall and leaves a curved hollow; the non-wetting liquid on the right pulls away from the wall and rises into a dome.',
      caption:
        'Prelimina FLIP runs of a half-filled 62.5 mm sphere with a water-like liquid, surface tension 0.072 N/m, and a static contact angle of 30° (left) or 150° (right). Gravity steps from 0.1 g to 0.001 g at t = 1 s. Mid-plane section coloured by speed (0–0.1 m/s). Development build 389717f5.',
      aspectRatio: '1200 / 656',
      fit: 'contain',
    },
    question:
      'Where does the liquid go once surface tension and wetting outweigh gravity?',
    inputs:
      'Tank geometry, fill level, liquid properties, surface tension, a static contact angle, and a gravity history.',
    variables:
      'Contact angle or gravity level. Change one at a time.',
    controls:
      'Use the same geometry, fill, grid, numerical settings, and gravity history for every contact angle. A run without surface tension stays at rest.',
    outputs:
      'Live fluid views and particle exports for offline rendering.',
    metrics:
      'Meniscus height at the wall against the centre, and where the liquid sits in the tank.',
    assumptions:
      'A single liquid in a passive void, a static contact angle on a rigid wall, and a step change in gravity. The Bond number on the tank radius is 0.13 after the step.',
    limitation:
      'Software demonstration. At intermediate contact angles (about 60–120°) on curved walls the liquid still drifts around the tank at 0.001 g; a fix is in progress. Low viscosity keeps the liquid moving after 8 s. Gas, thermal, and propellant effects are not represented.',
    nextAction: {
      label: 'Explore motion capabilities',
      href: '/capabilities/#motion',
    },
  },
  {
    slug: 'rolling-tank-impact',
    number: '07',
    title: 'Check pressure in a sloshing tank.',
    category: 'Tanks & prescribed motion',
    type: 'tank',
    availability: 'in_development',
    description:
      'Roll a shallow water tank with the measured motion of SPHERIC benchmark Test 10 and compare the wall pressure through four lateral impacts.',
    media: {
      kind: 'image',
      src: '/assets/showcases/spheric-t10-validation.webp',
      alt: 'Side view of a long, closed tank rolling a few degrees each way. The shallow water runs to one end and slams into the left wall, sending a sheet up the wall to the lid, then runs back; four times in all. Below it, the simulated pressure at the wall sensor S1 draws in step over the measured trace, each impact lining up with a measured one.',
      caption:
        'A Prelimina FLIP run with the record settings: the closed tank rolls in a still domain, driven by the measured roll history. Side view coloured by speed (0–1.5 m/s); isolated spray particles, about 0.5 % of the water, are not drawn. The pressure at S1 draws in step over the measured reference run; both use a 10 ms moving average. Development build 1b766fd6.',
      aspectRatio: '960 / 1012',
      fit: 'contain',
    },
    chart: {
      kind: 'image',
      src: '/assets/showcases/spheric-t10-validation-chart.svg',
      alt: 'Top: the pressure at S1 over 8.35 s. The Prelimina curve rises with each of the four measured impacts and then sits a few millibar above the measured pressure while the water stays against the wall. Bottom: four close-ups of the raw signals around each impact, with the spread of the peaks over 102 repeated experiments as a band. The first simulated impact shows a single tall spike; the later peaks fall near or above the band.',
      caption:
        'Pressure at sensor S1 on the left wall, at the still-water level. Top: both signals with a 10 ms moving average. Bottom: raw signals around each impact against the peak mean ± 1 standard deviation of 102 repeated runs. Experiment: SPHERIC benchmark Test 10 (Souto-Iglesias and Botia-Vera), lateral impact, water, 93 mm fill. Prelimina FLIP with density projection, no PBD and wall boundary damping one cell wide, 4 mm grid, CFL 0.4, closed tank. Development build 1b766fd6.',
      aspectRatio: '960 / 760',
      fit: 'contain',
    },
    metricsHeading: 'Comparison with measurements',
    question:
      'Does the simulated wall pressure follow a sequence of sloshing impacts in a rolling tank, and do the impacts arrive on time?',
    inputs:
      'A closed tank, 900 × 508 × 62 mm inside, with 93 mm of water, rolled about the centre of its floor by the measured roll history (±4°, period 1.63 s). Water properties and gravity.',
    variables:
      'Grid spacing (6, 4 and 3 mm), the time-step limit (CFL 2 and 0.4), and the particle-transfer settings.',
    controls:
      'The tank, fill, roll history and sensor position of SPHERIC benchmark Test 10: pressure sensor S1 on the left wall, at the still-water level.',
    outputs:
      'The S1 pressure history and the tank motion, exported as CSV, and the live fluid view.',
    metrics:
      'All four impacts reach S1 within 35 ms of the measurement. Pressure impulse at S1 over each impact, from 0.4 s before to 0.3 s after the measured peak, against the reference run: −2 % for the first impact, then +35 %, +47 % and +60 %. On 6, 4 and 3 mm grids the first impulse stays between −12 % and +2 %; the later three range from +29 % to +72 %, and two identical 4 mm runs differ by up to 25 percentage points.',
    assumptions:
      'A single liquid; the air is not simulated, so the air trapped at the impacts is absent and the water closes freely. Each pressure is the average over a 6 mm sphere of water at the sensor, not a flush wall transducer. The tank rolls as a rigid body in a still domain, driven by the measured roll rate.',
    limitation:
      'One sensor and one published experiment. The first impact gives a single-step pressure spike of up to 550 mbar against a measured 37 ± 7 mbar, and the spike grows as the grid is refined, so impulses are compared rather than peaks. From the second impact on, the pressure after each impact sits about 3 mbar above the measurement under every setting tried, so the later impulses come out 30–70 % high; the air that the experiment traps at these impacts, which is not simulated, is the leading candidate. From the second impact on, a few hundred particles hang as spray above the water.',
    nextAction: {
      label: 'Explore motion capabilities',
      href: '/capabilities/#motion',
    },
  },
  {
    slug: 'heat-conduction-validation',
    number: '08',
    title: 'Check heat conduction in a cooling block against the exact solution.',
    category: 'Heat transfer',
    type: 'tank',
    availability: 'in_development',
    description:
      'Cool a hot steel cube through all six faces and compare the temperature at its centre, a face and a corner with the exact solution.',
    media: {
      kind: 'image',
      src: '/assets/showcases/heat-conduction-validation.webp',
      alt: 'A cube seen from one corner, with the nearest eighth cut away to show the inside. It starts dark red and cools from its edges and corners inwards, turning green and then blue while the centre stays warm longest. Below it, the simulated temperatures at the centre, a face centre and a corner draw in step over the exact curves and stay on them.',
      caption:
        'A Prelimina FVM run on a 2.5 mm grid with a 0.25 s time step, coloured by temperature (300–600 K). The marked points are the three probe positions, shown at symmetric copies that are visible from this corner. Development build e05668db.',
      aspectRatio: '960 / 890',
      fit: 'contain',
    },
    chart: {
      kind: 'image',
      src: '/assets/showcases/heat-conduction-validation-chart.svg',
      alt: 'Top: temperature against time over 250 s at the centre, a face centre and a corner. The Prelimina curves lie on the exact curves throughout. Bottom: the corner error on three grids and at half the time step. Each error peaks at 2 to 4 K in the first second and falls below 1 K within about 20 s; the finer grids and the shorter step give the smaller errors.',
      caption:
        'Top: temperature at the centre, a face centre and a corner, each averaged over the same few cells as the exact solution it is compared with. Bottom: corner error (Prelimina minus exact) on 5, 2.5 and 1.25 mm grids with a 0.25 s step, and on the 2.5 mm grid with a 0.125 s step. Exact solution: the product of three plane-wall series for cooling through a surface film (Heisler 1947; Carslaw and Jaeger 1959). Prelimina FVM, development build e05668db.',
      aspectRatio: '960 / 760',
      fit: 'contain',
    },
    metricsHeading: 'Comparison with the exact solution',
    question:
      'Does the heat solver reproduce three-dimensional transient conduction through a body that loses heat at its surface?',
    inputs:
      'A 0.1 m steel cube (7850 kg/m³, 470 J/(kg·K), 45 W/(m·K)) that starts uniformly at 600 K. Every face loses heat to 300 K surroundings through a film coefficient of 900 W/(m²·K), a Biot number of 1 on the half-width.',
    variables: 'Grid spacing (5, 2.5 and 1.25 mm) and the time step (0.25 and 0.125 s).',
    controls:
      'The geometry, properties, initial temperature and surface condition of the exact solution. Each probe averages a few cells at the centre, a face centre and a corner, and the exact solution is averaged over the same cells.',
    outputs:
      'Temperature histories at the three probes and the heat flow through each face, exported as CSV, and the temperature field.',
    metrics:
      'After the first 10 s, the 2.5 mm run stays within 0.32 K of the exact solution at the centre, 0.28 K at the face centre and 0.80 K at the corner, against a 300 K drop. In the first second, as the hot block first meets the cool surroundings, the corner error peaks at 3.1 K; halving the time step lowers it to 2.1 K. Heat lost over 250 s: 1035.8 kJ against an exact 1036.1 kJ (−0.03 %); all four runs are within 0.05 %.',
    assumptions:
      'Pure conduction. Prelimina has no separate solid model, so the liquid model fills the cube and is held still: there is no gravity and no buoyancy, the velocity stays exactly zero, and the energy equation reduces to conduction with steel’s properties. The properties are constant. The surroundings enter only through the film coefficient.',
    limitation:
      'A comparison with an exact solution, not with an experiment, and for the FVM solver only; the FLIP and FIRM heat solvers are not shown. With the time step held at 0.25 s, refining the grid from 2.5 to 1.25 mm changes the later errors little, because the time step then sets most of the error. Heat transfer is experimental and covers the liquid only: there is no gas side, ullage or phase change yet.',
    nextAction: {
      label: 'Explore physics capabilities',
      href: '/capabilities/#multiphysics',
    },
  },
  {
    slug: 'heated-cavity-validation',
    number: '09',
    title: 'Check buoyant air flow in a heated box against a benchmark.',
    category: 'Heat transfer',
    type: 'tank',
    availability: 'in_development',
    description:
      'Heat one wall of a closed box of air and cool the opposite one, and compare the heat flow and the air speeds with the standard natural-convection benchmark.',
    media: {
      kind: 'image',
      src: '/assets/showcases/heated-cavity-validation.webp',
      alt: 'A square box of air, hot on the left wall and cold on the right. Arrows show the air rising along the hot wall, crossing the top, sinking along the cold wall and returning along the floor, while the box fills with warm air above and cool air below. Below it, the hot-wall heat flow draws in step: it jumps at the start, dips, and then settles on the dashed benchmark line.',
      caption:
        'A Prelimina FVM run of the 102 mm box (Rayleigh number 10⁶) on a 128 × 128 grid, coloured by temperature (295–305 K), with arrows for the air flow. The hot-wall heat flow, as a Nusselt number, draws in step against the benchmark and settles on it within about 30 s; the clip shows the first 60 s of a 141 s run. Development build e05668db.',
      aspectRatio: '960 / 940',
      fit: 'contain',
    },
    chart: {
      kind: 'image',
      src: '/assets/showcases/heated-cavity-validation-chart.svg',
      alt: 'Left: the error in the hot-wall Nusselt number on a log scale against 32, 64 and 128 cells across the box, one line per Rayleigh number; every line falls as the grid is refined, the steepest one at Rayleigh number one million roughly following the second-order guide. Right: vertical air speed at mid-height against distance from the hot wall; the curves rise steeply to a peak close to the wall and fall away, and the 128-cell curve passes through the marked benchmark peak.',
      caption:
        'Left: error in the hot-wall Nusselt number against the benchmark on 32, 64 and 128 cells across the box, for Rayleigh numbers 10³ to 10⁶, with a second-order slope for reference. Right: vertical air velocity at mid-height next to the hot wall at Rayleigh number 10⁶, in units of α/L, on the three grids, with the benchmark peak. Benchmark: de Vahl Davis (1983), Table V. Prelimina FVM, development build e05668db.',
      aspectRatio: '960 / 460',
      fit: 'contain',
    },
    metricsHeading: 'Comparison with the benchmark',
    question:
      'Does the solver reproduce buoyancy-driven flow, and the heat it carries across a closed box, from slow creeping flow to thin wall boundary layers?',
    inputs:
      'Closed square boxes of air (Prandtl number 0.71) with one side wall at 305 K, the opposite one at 295 K and insulated top and bottom, under normal gravity with Boussinesq buoyancy. Box sizes of 10, 22, 47 and 102 mm give Rayleigh numbers of 10³, 10⁴, 10⁵ and 10⁶.',
    variables: 'Rayleigh number, through the box size, and grid spacing (32, 64 and 128 cells across).',
    controls:
      'The geometry and wall conditions of the de Vahl Davis benchmark: a two-dimensional square cavity, modelled one cell deep between symmetry planes. Each run continues until the heat flowing in at the hot wall equals the heat flowing out at the cold wall.',
    outputs:
      'The heat flow through every wall over time, exported as CSV, and the temperature and velocity fields.',
    metrics:
      'On the 128-cell grid the hot-wall Nusselt number is within 0.8 % of the benchmark at every Rayleigh number (+0.1 %, +0.4 %, +0.5 % and +0.8 % for 10³ to 10⁶), and the peak horizontal and vertical velocities on the mid-planes are within 1 %, at the benchmark positions. At Rayleigh number 10⁶ the Nusselt error falls from 13.4 % on 32 cells to 3.0 % on 64 and 0.8 % on 128, about four times per halving of the cell size, as expected of a second-order method.',
    assumptions:
      'Boussinesq buoyancy with constant air properties, in two dimensions. The box is completely full, so the volume fraction of the liquid model is held at one; left free, it does not conserve the volume of a completely full box. The pressure-solver tolerance is relaxed to 10⁻⁶ (10⁻⁵ for the 128-cell run at 10⁶), a level that single precision can reach in these small cells.',
    limitation:
      'A comparison with a numerical benchmark, not with an experiment, and in two dimensions; the benchmark states an accuracy of about 1 % at Rayleigh number 10⁶. The results are for the FVM solver. The FLIP solver’s walls are free-slip, so it does not form the wall boundary layers: on 64 cells its heat flow is within 5 % of the benchmark up to 10⁵ but about 50 % high at 10⁶, and its peak velocities sit at the walls. Heat transfer is experimental and covers the liquid only.',
    nextAction: {
      label: 'Explore physics capabilities',
      href: '/capabilities/#multiphysics',
    },
  },
  {
    slug: 'lng-tank-sloshing',
    number: '10',
    title: 'Check sloshing in a pitching fuel tank against experiment.',
    category: 'Tanks & prescribed motion',
    type: 'tank',
    availability: 'in_development',
    description:
      'Pitch a cylindrical LNG fuel tank near its first sloshing mode and compare the free-surface elevation at a roof sensor with measurements and a published 3D RANS simulation.',
    media: {
      kind: 'image',
      src: '/assets/showcases/lng-tank-sloshing.webp',
      alt: 'A section through the centre plane of a horizontal cylindrical tank with rounded ends, a quarter full of water, pitching three degrees each way. A wave runs back and forth along the tank and climbs the end walls; each time it passes under the sensor on the roof near the left end, the water there rises and falls. Below it, the simulated elevation at the sensor draws in step over the measured trace.',
      caption:
        'A section through the centre plane of the 3D simulation (a 40 mm thick slice), from a repeat Prelimina run with the record settings, coloured by speed (0–1.5 m/s); isolated spray particles are not drawn. The elevation below is read from this run’s particles under the sensor, so it differs slightly from the chart; brief spikes where a sheet of water crosses the sensor run off the top. Development build 8efc8505.',
      aspectRatio: '960 / 769',
      fit: 'contain',
    },
    chart: {
      kind: 'image',
      src: '/assets/showcases/lng-tank-sloshing-chart.svg',
      alt: 'Top: free-surface elevation at the roof sensor over five forcing periods. The Prelimina curve follows the measured troughs and rises with each measured crest, but from the second period on its crests arrive a little early and reach higher. The 3D RANS curve lies close to the measurement throughout. Bottom: RMS difference to the experiment per period. Prelimina and RANS agree in the first period, about 0.02; from the second period on Prelimina is 0.14 to 0.21 and RANS 0.06 to 0.08.',
      caption:
        'Free-surface elevation η at the ultrasonic sensor on the tank roof, 0.122 m from the left end of the straight section, as a fraction of the 88.6 mm fill depth h. Experiment and 3D RANS from Grotle (2018), PhD thesis, NTNU, Fig. 3.5, digitised. Prelimina FLIP without density projection or PBD and with the affine (APIC) particle transfer off, 5 mm grid, CFL 0.4 with a 0.5 ms step limit; elevation from the reconstructed free surface over a 10 mm footprint. Development build 8efc8505.',
      aspectRatio: '960 / 760',
      fit: 'contain',
    },
    metricsHeading: 'Comparison with measurements',
    question:
      'Does the simulated free surface in a pitching cylindrical tank rise and fall with the measurement, period after period?',
    inputs:
      'A horizontal cylindrical tank, 0.347 m inside diameter with a 0.89 m straight section and 2:1 elliptic heads, a quarter full of water (h/D = 0.255). It pitches ±3° about the bottom of its centre section at a 2.17 s period, 0.92 times the first sloshing frequency, starting from rest. Water properties and gravity.',
    variables:
      'Grid spacing (5 and 4 mm), the time-step limit (CFL 2 and 0.4), density projection and PBD, and the particle-transfer settings.',
    controls:
      'The tank, fill, motion and sensor position of the experiment by Grotle and Æsøy (2017): an ultrasonic level sensor on the roof of the straight section, looking down.',
    outputs:
      'Free-surface exports from which the elevation under the sensor is read, the tank motion and a bottom pressure probe as CSV, and the live fluid view.',
    metrics:
      'RMS difference of η/h to the experiment over five periods: 0.16 (the published 3D RANS: 0.06). Period by period: 0.02, 0.14, 0.16, 0.21 and 0.18 (RANS: 0.02 to 0.08). The troughs are within 0.07 h of the measurement in every period. The crests of periods 1 to 4 reach 0.66 to 0.89 h against a measured 0.57 to 0.74 h, and arrive 0.03 to 0.09 periods early; delaying the simulated curve by 0.05 periods lowers the RMS difference to 0.12. A repeat run of the same set-up, read from its particles instead of the reconstructed surface, gave 0.19.',
    assumptions:
      'A single liquid; the air above it is not simulated. The tank is the inner surface only, rotating as a rigid body in a still domain, with gravity fixed. The sensor is modelled as the highest crossing of the reconstructed free surface along vertical lines within 10 mm of its axis, in the tank frame; the experiment’s ultrasonic beam is a few centimetres wide.',
    limitation:
      'One sensor, one fill and one forcing frequency from a single experiment, and the curves are digitised from a printed figure. From the second period on, the simulated crests come early and high, so the error is about three times that of the published RANS. This run turns the affine (APIC) particle transfer off: with the current default transfer the same set-up gives an RMS difference of 0.45, because the surface reads too high from the second period on. With density projection and two PBD iterations the run completes with 0.34, from short spikes where thin sheets of water cross the sensor line.',
    nextAction: {
      label: 'Explore motion capabilities',
      href: '/capabilities/#motion',
    },
  },
  {
    slug: 'two-phase-sloshing',
    number: '11',
    title: 'Check sloshing wall pressure with the air resolved.',
    category: 'Tanks & prescribed motion',
    type: 'tank',
    availability: 'in_development',
    description:
      'The same tank as application 01, now with the air resolved: shake the closed tank side to side with both water and air simulated, and compare the wall-pressure impulse with published measurements.',
    media: {
      kind: 'image',
      src: '/assets/showcases/two-phase-sloshing.webp',
      alt: 'Section through the middle of the closed tank, seen in the tank frame, over two forcing periods. The water, coloured by speed, runs along the floor, climbs the right-hand end wall and falls back, then runs to the left wall and back again; the air above it is light grey. Below it, the simulated pressure at the wall probe P1 draws in step over the measured trace, rising with each measured impact.',
      caption:
        'A two-phase Prelimina run (water and air) on the 6 mm grid over the last two forcing periods: a section through the centre plane of the 3D tank, in the tank frame, with the water coloured by speed (0–2 m/s) and the air light grey. The P1 pressure, relative to the probe in the air at the roof, draws in step over the measured trace, placed by a cross-correlation phase shift. This run’s impulse: −4.7 %. Prelimina main 8769f9b1.',
      aspectRatio: '960 / 900',
      fit: 'contain',
    },
    chart: {
      kind: 'image',
      src: '/assets/showcases/two-phase-sloshing-chart.svg',
      alt: 'Two panels, 6 mm and 4 mm grid, each showing the pressure impulse at P1 in forcing periods 4, 5 and 6 for single-phase and two-phase runs, over the measured mean and period range. In period 4 both models sit at or below the bottom of the measured range; in periods 5 and 6 they lie inside it. On the 6 mm grid the two models are close in every period; on the 4 mm grid the two-phase runs lie closer to the measured mean. Mean over the three periods against the experiment: 6 mm, single phase −2.3 % and water and air −4.6 %; 4 mm, single phase −6.5 % and water and air −1.5 %.',
      caption:
        'Pressure impulse at P1 per forcing period, clipped at 2500 Pa (the top of the printed figure) and integrated over each period. Markers are the mean over runs of one configuration; bars run from the lowest to the highest run. Experiment from Hu, Kashiwagi and Kishev (2004), Fig. 3: the mean of its five printed periods (dashed) and their range (band). The two-phase pressure is taken relative to a probe in the air at the roof centre, which removes the pressure level of the closed tank. Prelimina FLIP, phase-field variant with grid-velocity RK3 advection, CFL 2, on an RTX 5080 (Vulkan). Prelimina main 8769f9b1.',
      aspectRatio: '960 / 560',
      fit: 'contain',
    },
    metricsHeading: 'Comparison with measurements',
    question:
      'Does the wall-pressure impulse still match the measurement when the air above the water is simulated too?',
    inputs:
      'The tank of application 01: closed, 0.6 m long, 0.3 m high and 0.06 m wide, with 6 cm of water and air above it at a 1000:1 density ratio. It is moved sideways with a 6 cm amplitude at a 1.3 s period, ramped in over the first three periods. Water and air properties and gravity.',
    variables:
      'Single phase or water and air, grid spacing (8, 6 and 4 mm), and repeat runs of each configuration.',
    controls:
      'The tank, fill, motion and probe position of the experiment: pressure sensor P1 on the right-hand end wall, 5 cm above the floor. A second probe in the air at the roof centre sets the reference level for the two-phase pressure. Impulses are compared over forcing periods 4 to 6.',
    outputs:
      'Pressure histories at P1 and the roof probe, exported as CSV, volume fields of phase and velocity for the section view, and the live fluid view.',
    metrics:
      'Mean pressure impulse per period against the experiment: water and air −4.6 % on the 6 mm grid (four runs) and −1.5 % on the 4 mm grid (two runs); single phase −2.3 % (three runs) and −6.5 % (one run). Period by period the two-phase mean stays within about 10 % of single phase (at most 12 %, on the 4 mm grid, where single phase has one run), and its run-to-run scatter is similar. Resolving the air costs about 1.8 times the single-phase run time: 134 s against 75 s for 7.8 s simulated on the 4 mm grid.',
    assumptions:
      'Water and air are both simulated, the air at 1/1000 of the water density. Both are incompressible: the air has no equation of state, so it does not cushion the impacts. Prelimina FLIP in its phase-field variant (Braun, Bender and Thuerey 2025) with grid-velocity RK3 advection. The tank motion is imposed as an acceleration of the tank frame. Each pressure is the average over a small sphere at the probe, not a flush wall transducer. The model is a 6 cm wide slice between walls, so the flow is close to two-dimensional.',
    limitation:
      'Impulses are compared, not impact peaks: the air is incompressible, so it cannot cushion an impact. The tank is closed. On the 8 mm grid the impulse comes out 24 % high; use about ten cells or more across the water depth. Repeat runs of one set-up differ from period to period, so use at least three runs per configuration where that scatter matters.',
    nextAction: {
      label: 'Explore physics capabilities',
      href: '/capabilities/#multiphysics',
    },
  },
] as const satisfies readonly Application[];

// Provisional targets from the 24 September 2026 runtime assessment, with Linux
// packaging requirements retained. These are not qualified release minimums.
export const downloadPlatforms = [
  {
    id: 'windows',
    name: 'Windows',
    icon: 'windows',
    status: 'In development',
    requirements: [
      ['System', 'Windows 10 22H2 (64-bit) or newer.'],
      [
        'GPU',
        'GPUs from 2015 onward that support Vulkan 1.3, with recent drivers.',
      ],
      ['RAM', '8 GB minimum.'],
      [
        'VRAM',
        '4 GB estimated small-scene floor; 6–8 GB preferred. Larger workloads: 8–12 GB or more.',
      ],
    ],
  },
  {
    id: 'linux',
    name: 'Linux',
    icon: 'linux',
    status: 'In development',
    requirements: [
      ['System', '64-bit Linux (x86-64), glibc 2.28 (2018) or newer.'],
      [
        'GPU',
        'GPUs from 2015 onward that support Vulkan 1.3, with recent drivers.',
      ],
      ['RAM', '8 GB minimum.'],
      [
        'VRAM',
        '4 GB estimated small-scene floor; 6–8 GB preferred. Larger workloads: 8–12 GB or more.',
      ],
      ['Runtime', 'FUSE 2 for AppImage mounting.'],
    ],
  },
  {
    id: 'macos',
    name: 'macOS',
    icon: 'apple',
    status: 'Not available yet',
    requirements: [
      ['System', 'Supported macOS versions to be announced.'],
      ['GPU', 'Graphics support to be confirmed.'],
      ['Memory', 'RAM minimum to be confirmed.'],
    ],
  },
] as const;

export const faqs = [
  {
    question: 'Is Prelimina free?',
    answer:
      'Yes, during the development phase; for lawful noncommercial use: personal projects, learning, teaching, and research without a commercial purpose. No purchase, subscription, academic affiliation, or separate permission is required. Development versions (before 1.0) include all features, and keep them. From version 1.0, the free version may be limited, for example to the FLIP solver without CUDA acceleration and with a limited cell count; full features will need a licence. Commercial use is never free.',
  },
  {
    question: 'Can I use it for commercial work?',
    answer:
      'Yes, with a paid commercial licence or subscription before the work begins. This includes business evaluation, internal design work, and consulting. Eligibility depends on the purpose of the work, not your organisation’s status.',
  },
  {
    question: 'Are there limits on noncommercial use?',
    answer:
      'The licence places no limits on users, installations, computing capacity, simulation size, or duration of noncommercial use. Your hardware still determines which simulations you can run.',
  },
  {
    question: 'Do I keep my data and results?',
    answer:
      'Yes. You retain your rights in your data, designs, and results. The agreement gives PLASMICA no permission to publish them or use them to train AI models. Commercial use of results requires the appropriate entitlement.',
  },
  {
    question: 'What is Prelimina for?',
    answer:
      'Practical early-stage fluid-design work, initially focused on sloshing, baffle arrangements, and free-surface motion. It is being developed for engineering teams, equipment designers, consultants, laboratories, and educators who want to understand a response before the next design iteration.',
  },
  {
    question: 'Can I download Prelimina today?',
    answer:
      'Yes, you can download the desktop application. But note that Prelimina is in development, and the application is not yet ready for production use.',
  },
  {
    question: 'Which GPUs and operating systems are supported?',
    answer:
      'The Download section lists Windows and Linux requirements. We have tested the application on Windows 10 22H2 and 11, Linuxes since 2020, and various GPUs from 2015 onwards.',
  },
  {
    question: 'Does it run in my browser?',
    answer:
      'Yes. The browser version of Prelimina runs natively in your browser, with no installation: open it from Try here at the top of the page. Like the desktop application, it is in development and not yet ready for production use. The interactive workflow illustration on this website explains an engineering task; it does not run a fluid simulation.',
  },
] as const;

export const nav = [
  { label: 'Applications', href: '/#applications' },
  { label: 'Add-ons', href: '/add-ons/' },
  { label: 'About', href: '/#team' },
];

// Header dropdown. The release page stays out of the main navigation, so it is footer-only.
export const docsMenu = [
  { label: 'User Guide', href: '/guide/' },
  { label: 'Capabilities', href: '/capabilities/' },
  { label: 'Legal', href: '/legal/' },
];

export const footerColumns = [
  {
    heading: { label: 'Product' },
    links: [
      { label: 'Download', href: '/#download' },
      { label: 'Add-ons', href: '/add-ons/' },
      { label: 'FAQ', href: '/#faq' },
    ],
  },
  {
    heading: { label: 'Docs' },
    links: [
      { label: 'User Guide', href: '/guide/' },
      { label: 'All capabilities', href: '/capabilities/' },
      { label: 'Release status', href: '/changelog/' },
    ],
  },
  {
    heading: { label: 'Legal', href: '/legal/' },
    links: [
      { label: 'Licence Agreement', href: '/legal/licence/' },
      { label: 'Terms of Service', href: '/legal/terms/' },
      { label: 'Refund Policy', href: '/legal/refunds/' },
      { label: 'Privacy Notice', href: '/legal/privacy/' },
    ],
  },
];

export const team = {
  title: 'Built by people who <em>write and use solvers.</em>',
  description:
    'Prelimina is developed by PLASMICA Ltd., a spin-out from the University of Split, Croatia. Most of the team hold PhDs in fluid dynamics, numerical methods, engineering, and have spent their careers between university research and industrial applications, from deep sea to deep space.',
  facts: [
    {
      value: 'PhD',
      label: 'Research-trained core team',
      description:
        'Fluid dynamics, numerical analysis, HPC, and machine learning are the fields the team publishes and teaches in.',
    },
    {
      value: '100+',
      label: 'Years of combined experience',
      description:
        'Across academic research and engineering work for industrial clients in aerospace, marine, and manufacturing.',
    },
    {
      value: 'In-house',
      label: 'Methods written by the team',
      description:
        'Every solver in Prelimina is designed, implemented, and used by the people who answer your questions about it.',
    },
  ],
  link: { label: 'About the company', href: 'https://plasmica.com/' },
} as const;
