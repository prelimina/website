import site from './site.json';
import { inquiryHref } from './inquiry.mjs';

const write = (subject: string, outline: string) =>
  site.contactEmail ? inquiryHref(site.contactEmail, outline, subject) : '/#pilot-contact';

// Add-ons are separate from the desktop application. `ideas` are not in
// development: the page asks which of them people would use.
export const tankFmu = {
  href: '/add-ons/tank-fmu/',
  title: 'Tank FMU',
  audience: 'Spacecraft and launch vehicles',
  summary:
    'Propellant slosh inside your own simulator. Describe a tank, get one file, and your vehicle model feels the liquid move.',
  contact: write(
    'Prelimina — Tank FMU',
    'My tank (shape, size, propellant, fill):\n\nThe simulator I use:\n\nWhat I would like to find out:\n\nTimeline (optional):',
  ),
  brochure: '/downloads/Prelimina-Tank-FMU-brochure.pdf',
  guide: '/downloads/Prelimina-Tank-FMU-user-guide.pdf',
};

// Released from its own repository, with its own page and licence.
export const liquidizer = {
  href: 'https://prelimina.github.io/fx/',
  title: 'Liquidizer',
  audience: 'Blender artists',
  summary:
    'Liquid simulation inside Blender. Mark objects as liquid, walls and inflows, bake, and render. An alpha for Windows, free if you credit Liquidizer.',
};

export const ideas = [
  {
    title: 'Cryogenic tanks',
    text: 'Heat leaks, boil-off and pressure in hydrogen, methane and oxygen tanks, together with the slosh.',
  },
  {
    title: 'Ship and LNG tanks',
    text: 'Wall pressures from a ship’s own motion record, with the peak and percentile loads an assessment needs.',
  },
].map((idea) => ({
  ...idea,
  contact: write(`Prelimina — ${idea.title} add-on`, 'I would use it for:\n\nThe tools I work with:'),
}));

export const tankSteps = [
  {
    title: 'Describe the tank',
    text: 'Pick a shape or load your CAD mesh, then choose the propellant and the fill. The window shows the tank as you type.',
  },
  {
    title: 'Make the file',
    text: 'One button writes an FMU, the open standard for exchanging simulation models. The solver is inside it.',
  },
  {
    title: 'Fly it',
    text: 'Your simulator moves the tank and sets the flows. It gets back the force and moment of the liquid at every step.',
  },
];

export const tankFeatures = [
  { icon: 'layers', title: 'Any rigid tank', text: 'Cylinders, spheres, any round profile, or a mesh from CAD, with baffles and other fixed parts.' },
  { icon: 'waves', title: 'Draining and filling', text: 'Burn propellant, refuel, or pump from one tank to another. Your simulator controls every port.' },
  { icon: 'nodes', title: 'Several tanks', text: 'Load one FMU per tank. Each runs its own solver, and they share the graphics card.' },
  { icon: 'motion', title: 'Coasting', text: 'Surface tension and the contact angle take over when the thrust is gone.' },
  { icon: 'chart', title: 'Slosh tables', text: 'For quick studies: the pendulum that behaves like your tank, at every fill level.' },
  { icon: 'gpu', title: 'Nothing to install', text: 'The FMU needs Windows and a graphics card with Vulkan. No Prelimina installation, no cluster.' },
];

export const tankTools = [
  { tool: 'Python', status: 'Flown', text: 'A demo spacecraft comes with the kit. Its coupling is one short function, ready to copy.' },
  { tool: 'EcosimPro', status: 'Flown', text: 'Runs in version 7.2 through its FMI library.' },
  { tool: 'OpenModelica', status: 'Flown', text: 'The kit has a tank component for multibody vehicles, with an example spacecraft.' },
  { tool: 'Simulink and other FMI 2.0 tools', status: 'Not tried yet', text: 'The FMU follows the standard for co-simulation. Tell us which tool you need.' },
];

export const tankSpeed = [
  { tank: 'Spherical, 300 kg of NTO', particles: '208,000', time: '1.3 s' },
  { tank: 'CAD tank with a ring baffle', particles: '232,000', time: '1.6 s' },
  { tank: '675 kg of hydrazine, demo flight', particles: '343,000', time: '2.4 s' },
];
