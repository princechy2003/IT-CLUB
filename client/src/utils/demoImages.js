// Demo photos loaded from Unsplash. They show in every section while an admin
// has not uploaded a real photo yet, so the site never looks empty. Replace any
// of them from the admin panel; the saved URL always wins.
const unsplash = (id, w = 1200) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=70`;

export const DEMO_IMAGES = {
  wings: [
    unsplash('1540575467063-178a50c2df87'),
    unsplash('1552664730-d307ca884978'),
    unsplash('1517694712202-14dd9538aa97'),
    unsplash('1531482615713-2afd69097998'),
  ],
  moments: [
    unsplash('1517048676732-d65bc937f952'),
    unsplash('1498050108023-c5249f4df085'),
    unsplash('1519389950473-47ba0277781c'),
    unsplash('1522071820081-009f0129c71c'),
    unsplash('1531403009284-440f080d1e12'),
    unsplash('1504384308090-c894fdcc538d'),
  ],
  projects: [
    unsplash('1516321318423-f06f85e504b3'),
    unsplash('1503676260728-1c00da094a0b'),
    unsplash('1531403009284-440f080d1e12'),
    unsplash('1573164713988-8665fc963095'),
    unsplash('1522071820081-009f0129c71c'),
    unsplash('1498050108023-c5249f4df085'),
  ],
  events: [
    unsplash('1540575467063-178a50c2df87'),
    unsplash('1504384308090-c894fdcc538d'),
    unsplash('1517694712202-14dd9538aa97'),
    unsplash('1523240795612-9a054b0db644'),
    unsplash('1552664730-d307ca884978'),
    unsplash('1517048676732-d65bc937f952'),
  ],
  team: [
    unsplash('1500648767791-00dcc994a43e', 400),
    unsplash('1494790108377-be9c29b29330', 400),
    unsplash('1507003211169-0a1dd7228f2d', 400),
    unsplash('1438761681033-6461ffad8d80', 400),
    unsplash('1506794778202-cad84cf45f1d', 400),
    unsplash('1544005313-94ddf0286df2', 400),
  ],
};

/** The demo photo at `index`, cycling through the list. */
export const demoImage = (list, index = 0) => {
  if (!list?.length) return null;
  const position = Math.abs(Number(index) || 0) % list.length;
  return list[position];
};
