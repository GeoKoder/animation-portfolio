// Add projects here. Optional fields are omitted until Robert supplies them.
// Asset paths are relative to public/. Detail images can be added to images[].
export const categories = [
  { id: 'all', label: 'All projects' },
  { id: 'product', label: 'Product animation' },
  { id: 'character', label: 'Character animation' },
  { id: 'visual', label: '3D visual art' }
];

const asset = (path) => `/assets/projects/${path}`;

export const projects = [
  {
    slug: 'headphones-product-animation',
    title: 'Headphones Product Animation',
    category: 'product',
    type: 'Personal',
    cover: asset('product-animation/headphones/cover.jpg'),
    hero: asset('product-animation/headphones/hero-crop.jpg'),
    video: asset('product-animation/headphones/animation.mp4'),
    images: [asset('product-animation/headphones/detail.jpg')],
    description: 'A product animation exploring headphones through colour and light.',
    fit: 'contain'
  },
  {
    slug: 'energy-drink',
    title: 'Energy Drink',
    category: 'product',
    cover: asset('product-animation/energy-drink/cover.jpg'),
    images: [asset('product-animation/energy-drink/detail.jpg')],
    description: 'A series of colourful 3D energy drink renders.'
  },
  {
    slug: 'sammy',
    title: 'Sammy',
    category: 'character',
    cover: asset('character-animation/sammy/cover.jpg'),
    video: asset('character-animation/sammy/animation.mp4'),
    images: [asset('character-animation/sammy/detail.jpg')],
    description: 'A character animation and a closer look at the character.'
  },
  {
    slug: 'cabin',
    title: 'Cabin',
    category: 'visual',
    type: 'Personal',
    cover: asset('visual-art/cabin/cover.jpg'),
    video: asset('visual-art/cabin/animation.mp4'),
    images: [asset('visual-art/cabin/detail.jpg')],
    description: 'A stylised cabin environment presented in a night-time scene.'
  },
  {
    slug: 'ka-product',
    title: 'KaProduct Visualisation',
    category: 'product',
    type: 'Personal',
    cover: asset('product-animation/ka-product/cover.jpg'),
    images: [asset('product-animation/ka-product/detail.jpg')],
    description: 'A vertical product visualisation presented in a minimal setting.',
    fit: 'contain'
  },
  {
    slug: 'fuzzy-fabric',
    title: 'Fuzzy Fabric',
    category: 'visual',
    type: 'Personal',
    cover: asset('visual-art/fabric/cover.jpg'),
    video: asset('visual-art/fabric/animation.mp4'),
    images: [asset('visual-art/fabric/detail.jpg')],
    description: 'An animation study of folded fabric and its surface texture.'
  },
  {
    slug: 'soundbazz-logo',
    title: 'soundBazz Logo Animation',
    category: 'visual',
    type: 'Personal',
    cover: asset('visual-art/soundbazz/cover.jpg'),
    video: asset('visual-art/soundbazz/animation.mp4'),
    images: [asset('visual-art/soundbazz/detail.jpg')],
    description: 'A glowing logo animation presented through light and line.',
    fit: 'contain'
  },
  {
    slug: 'penguin',
    title: 'Penguin',
    category: 'character',
    type: 'Personal',
    cover: asset('character-animation/penguin/cover.jpg'),
    images: [asset('character-animation/penguin/detail.jpg')],
    description: 'A stylised penguin character render.'
  }
];

export const featured = [
  { slug: 'headphones-product-animation', image: asset('product-animation/headphones/hero-crop.jpg'), layout: 'portrait' },
  { slug: 'energy-drink', image: asset('product-animation/energy-drink/cover.jpg'), layout: 'landscape' },
  { slug: 'cabin', image: asset('visual-art/cabin/cover.jpg'), layout: 'landscape' }
];

export const showreel = '/assets/showreel/showreel.mp4';
// Set to an image path, for example '/assets/portrait/robert.jpg', when supplied.
export const portrait = null;
