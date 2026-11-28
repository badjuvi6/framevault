const m = (f) => `${import.meta.env.BASE_URL}media/${f}`

export const MOVES = ['Push-in', 'Orbit', 'Macro Pan', 'Crane Pull-back']

export const CLIPS = [
  {
    id: 'swordsman-push-in',
    title: 'Rooftop Swordsman',
    move: 'Push-in',
    tags: ['anime', 'rain', 'night', 'character'],
    duration: 5,
    anchor: m('hf_20261127_001445_63fef232-81d6-401b-b5ca-1c85f4c0fdd5.png'),
    video: m('hf_20261127_001517_71b10a65-5b79-44c9-98ce-46d95f66b30a.mp4'),
    anchorPrompt:
      'Anime swordsman standing on a rainy rooftop at night, katana drawn, wet tiles, city lights bokeh, dark moody palette, cinematic anime key art',
    motionPrompt:
      'Slow push-in toward the anime swordsman on the rainy rooftop, rain falling, coat fluttering, steady cinematic dolly',
  },
  {
    id: 'headphones-orbit',
    title: 'Matte-Black Headphones',
    move: 'Orbit',
    tags: ['product', 'studio', 'audio', 'dark'],
    duration: 5,
    anchor: m('hf_20261127_001447_3eca92ab-050f-4c6b-866d-11dda9872faf.png'),
    video: m('hf_20261127_001521_43354212-f834-42fd-a1b3-e8f1c33b261a.mp4'),
    anchorPrompt:
      'Matte-black wireless over-ear headphones on a pedestal in a dark photo studio, subtle rim lighting, deep shadows, premium product photography',
    motionPrompt:
      'Smooth 360-degree orbit around the matte-black headphones on the pedestal, dark studio, soft rim light sweeping across the surface',
  },
  {
    id: 'cologne-macro-pan',
    title: 'Luxury Cologne',
    move: 'Macro Pan',
    tags: ['product', 'macro', 'luxury', 'water'],
    duration: 5,
    anchor: m('hf_20261127_001451_c1111db4-2bd8-49a0-ba53-5be2be52d055.png'),
    video: m('hf_20261127_001524_c36021f9-7d6a-4e21-aad8-22e59f561d42.mp4'),
    anchorPrompt:
      'Luxury cologne bottle on wet dark stone, water droplets, moody single-source light, black glass and gold accents, macro product photography',
    motionPrompt:
      'Macro detail pan across the cologne bottle on wet dark stone, lateral slide revealing glass edges, droplets and gold lettering, shallow depth of field',
  },
  {
    id: 'cyberpunk-crane-pull-back',
    title: 'Neon Cyberpunk Street',
    move: 'Crane Pull-back',
    tags: ['cyberpunk', 'neon', 'city', 'night'],
    duration: 5,
    anchor: m('hf_20261127_001453_5fe64f4f-f1c4-4cc2-bcd1-fba8e72e0355.png'),
    video: m('hf_20261127_001529_75c2ff8f-f9c9-4b94-80b2-ab1493f1999f.mp4'),
    anchorPrompt:
      'Neon cyberpunk street at night, rain-slick asphalt reflecting magenta and cyan signs, dense signage, steam, wide cinematic composition',
    motionPrompt:
      'Crane pull-back rising and retreating from the neon cyberpunk street, revealing the full wet avenue, signage and steam, cinematic',
  },
]