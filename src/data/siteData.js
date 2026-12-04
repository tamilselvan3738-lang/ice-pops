export const BRAND = {
  name: 'Ice Pops',
  tagline: 'Flavour of Nature',
  legalName: 'ICE POPS FOOD PRODUCTS PRIVATE LIMITED',
  address: '167, Nethaji Bypass, Dharmapuri, Tamil Nadu 636701',
  phoneDisplay: '+91 9047032147',
  phoneHref: 'tel:+919047032147',
  whatsappUrl: 'https://wa.me/919047032147',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=167+Nethaji+Bypass+Dharmapuri+Tamil+Nadu+636701',
  mapsEmbedUrl:
    'https://maps.google.com/maps?q=167,%20Nethaji%20Bypass,%20Dharmapuri,%20Tamil%20Nadu%20636701&t=&z=15&ie=UTF8&iwloc=&output=embed',
  email: 'icepopstn@gmail.com',
  emailHref: 'mailto:icepopstn@gmail.com',
  facebookUrl: 'https://www.facebook.com/profile.php?id=61572936000134',
  instagramUrl: 'https://www.instagram.com/icepops_official',
  logo: '/assets/logo.png',
};

export const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Products', to: '/products' },
  { label: 'Premium Pack', to: '/premium-pack' },
  { label: 'Contact', to: '/contact' },
];

export const HOME_HIGHLIGHTS = [
  {
    id: 'flavors',
    title: '40+ Flavors, Endless Happiness',
    caption:
      'Why settle for one when you can taste them all? With over 40+ refreshing flavors, Ice Pops brings you a world of fruity, creamy, and exotic delights in every bite. From classic favorites to adventurous twists, there’s a flavor for every mood and every moment!',
    image: '/assets/home-flavors.png',
    alt: 'Ice Pops 40+ flavors in Tamil Nadu',
    accent: '#601D94',
    accentDark: '#3A0E5E',
  },
  {
    id: 'family-parties',
    title: 'Perfect for Family & Parties!',
    caption:
      'Double the scoops, double the joy! Our Family Packs & Party Orders are crafted to bring everyone together with rich, creamy ice cream scoops in your favorite flavors. Whether it’s a birthday, get-together, or a weekend family treat — happiness tastes better when shared!',
    image: '/assets/home-party.png',
    alt: 'Ice Pops flavor ice cream popsicle for family & parties',
    accent: '#E53A6B',
    accentDark: '#8F193C',
  },
  {
    id: 'story',
    title: 'Our Expansion Story',
    caption:
      'Every milestone we’ve achieved is built on the trust and love you’ve given us. From the very beginning to where we proudly stand today, this journey has never been ours alone — it has always been a journey we’ve shared, together.',
    image: '/assets/home-story.png',
    alt: 'Ice Pops expansion story',
    accent: '#F59E0B',
    accentDark: '#92400E',
  },
  {
    id: 'real-fruit',
    title: 'Real Fruit. Real Flavor. Real Happiness',
    caption:
      'At Ice Pops, we keep it real! Every bite is packed with the goodness of genuine fruit, giving you authentic and vibrant tastes that stand out naturally. Choose from our refreshing water-based pops for a light treat or indulge in our creamy milk-based delights — there’s something for every mood and craving!',
    image: '/assets/home-realfruit.png',
    alt: 'Real Fruit Ice Pops water-based and milk-based treats',
    accent: '#10B981',
    accentDark: '#065F46',
  },
];

export const ADVANTAGE_CARDS = [
  {
    id: 'real-fruit',
    number: '01',
    title: 'Real Fruit Flavors',
    description: 'We use genuine fruit to create authentic and vibrant tastes that truly stand out.',
    color: '#601D94',
  },
  {
    id: 'water-milk',
    number: '02',
    title: 'Water & Milk-Based',
    description:
      'Whether you prefer a light, refreshing water-based pop or a creamy, indulgent milk-based treat, we have something for every craving.',
    color: '#E53A6B',
  },
  {
    id: '40-flavors',
    number: '03',
    title: '40+ Flavors & Counting',
    description:
      'Dive into our extensive menu featuring over 40 exciting flavors — from classic fruit favorites to adventurous twists.',
    color: '#0085C6',
  },
  {
    id: 'pure-veg',
    number: '04',
    title: 'Pure Vegetarian',
    description:
      'All our ice pops are 100% pure vegetarian, ensuring everyone can enjoy our delightful treats with peace of mind.',
    color: '#75BD38',
  },
  {
    id: 'family-packs',
    number: '05',
    title: '500 ml Family Packs',
    description:
      'Rich, creamy 500 ml tubs in Alphonso Mango, Tender Coconut, Jackfruit, and Classic Vanilla for gatherings and parties.',
    color: '#F18221',
  },
];

export const PREMIUM_PACKS = [
  {
    id: 'mango',
    badge: 'Alphonso',
    name: 'Mango',
    price: '₹230',
    size: '500 ml Family Size',
    tagline: 'Rich, sun-ripened Alphonso mango crafted into velvety scoops for the whole family.',
    image: '/assets/pack-mango.png',
    color: '#DF9F00',
    colorDark: '#855800',
  },
  {
    id: 'tender-coco',
    badge: 'Fresh',
    name: 'Tender Coco',
    price: '₹230',
    size: '500 ml Family Size',
    tagline: 'Cool, silky tender coconut flavor with pure tropical freshness in every spoonful.',
    image: '/assets/pack-tender.png',
    color: '#0E9F6E',
    colorDark: '#064E3B',
  },
  {
    id: 'jackfruit',
    badge: 'Exotic',
    name: 'Jackfruit',
    price: '₹230',
    size: '500 ml Family Size',
    tagline: 'Authentic golden jackfruit aroma folded into creamy frozen perfection.',
    image: '/assets/pack-jackfruit.png',
    color: '#EA580C',
    colorDark: '#7C2D12',
  },
  {
    id: 'vanilla',
    badge: 'Classic',
    name: 'Vanilla',
    price: '₹170',
    size: '500 ml Family Size',
    tagline: 'Timeless, smooth classic vanilla that pairs effortlessly with every celebration.',
    image: '/assets/pack-vanilla.png',
    color: '#0284C7',
    colorDark: '#0C4A6E',
  },
];

export const PRODUCT_MENUS = [
  {
    id: 'menu-1',
    category: 'Fruit Pops',
    title: 'Fruit & Refreshing Pops — Page 1',
    subtitle: 'Vibrant water-based & fruity favorites',
    image: '/assets/menu-1.png',
    alt: 'Ice Pops candy menu sheet 1',
  },
  {
    id: 'menu-2',
    category: 'Creamy Pops',
    title: 'Creamy & Milk-Based Delights — Page 2',
    subtitle: 'Rich, indulgent milky ice pops',
    image: '/assets/menu-2.png',
    alt: 'Ice Pops candy menu sheet 2',
  },
  {
    id: 'menu-3',
    category: 'Gold Pops',
    title: 'Gold Ice Pops Collection — Page 3',
    subtitle: 'Signature premium sticks & tropical blends',
    image: '/assets/menu-3.png',
    alt: 'Gold Ice Pops menu sheet 3',
  },
  {
    id: 'menu-4',
    category: 'Gold Pops',
    title: 'Gold & Exotic Specials — Page 4',
    subtitle: 'Exotic fruit & dessert-inspired pops',
    image: '/assets/menu-4.png',
    alt: 'Gold Ice Pops menu sheet 4',
  },
  {
    id: 'menu-kulfi',
    category: 'Kulfi & Specials',
    title: 'Scoops, Kulfi & Family Packs',
    subtitle: 'Slow-crafted kulfi, scoops & 500 ml packs',
    image: '/assets/menu-kulfi.jpg',
    alt: 'Ice Pops Kulfi & Scoops menu',
  },
];

export const ABOUT_STORY = {
  quote: '“More Than Ice Pops — It’s Happiness on a Stick.”',
  welcome: 'Welcome to Ice Pops – A Taste of Happiness in Every Bite!',
  intro:
    'At Ice Pops, we believe that every frozen treat should be more than just dessert – it should be an experience of joy, freshness, and flavor. Nestled in the vibrant heart of Dharmapuri, we are proud to serve delicious ice pops crafted with love, care, and the finest ingredients.',
  storyTitle: 'Our Story',
  storyBody:
    'Ice Pops began with a simple dream – to create a refreshing treat that captures the spirit of our community. Inspired by local flavors, traditional recipes, and the love of bringing people together, we perfected the art of making ice pops that are as unique as they are delightful. From a small idea, we’ve grown into a beloved local spot, loved for our innovative creations and genuine commitment to quality.',
  promiseTitle: 'Our Promise',
  promisePoints: [
    { label: 'Freshness', text: 'Made with high-quality, often locally sourced ingredients.' },
    { label: 'Flavor', text: 'Bursting with authentic taste in every bite.' },
    { label: 'Fun & Variety', text: 'A wide range of exciting flavors that bring smiles to all ages.' },
  ],
  promiseClosing:
    'At Ice Pops, we’re not just serving frozen treats – we’re serving happiness on a stick. Whether it’s a quick escape from the heat, a family outing, or simply a sweet craving, Ice Pops is here to make every moment more refreshing.',
  pillars: [
    {
      title: 'Real Fruit Flavors',
      body: 'We use genuine fruit to create authentic and vibrant tastes that truly stand out.',
    },
    {
      title: 'Water and Milk-Based',
      body: 'Whether you prefer a light, refreshing water-based pop or a creamy, indulgent milk-based treat, we have something for every craving.',
    },
    {
      title: '40+ Flavors and Counting',
      body: 'Dive into our extensive menu featuring over 40 exciting flavors! From classic fruit favorites to unique and adventurous combinations, there’s always something new to discover.',
    },
    {
      title: 'Pure Vegetarian',
      body: 'All our ice pops are completely vegetarian, ensuring everyone can enjoy our delightful treats with peace of mind.',
    },
  ],
  communityTitle: 'More Than Just Ice Pops',
  communityBody1:
    'We’re more than just an ice pop shop; we’re a part of the Dharmapuri community. We love seeing families gather, friends share a laugh, and children’s eyes light up as they choose their favorite flavor. We believe in creating a welcoming atmosphere where everyone feels at home, making every visit to Ice Pops a memorable one.',
  communityBody2:
    'Come visit us and experience the delightful difference of an Ice Pops treat. With over 40 real fruit flavors, and both water and milk-based vegetarian options, we can’t wait to share our passion with you!',
};

export const FAQ_ITEMS = [
  {
    id: 'flavors',
    question: 'How many flavors does Ice Pops offer?',
    answer:
      'We serve over 40+ refreshing flavors across fruity water-based pops, rich milk-based pops, gold specials, traditional kulfis, and 500 ml family packs.',
  },
  {
    id: 'vegetarian',
    question: 'Are all Ice Pops products pure vegetarian?',
    answer:
      'Yes! 100% of our ice pops, kulfis, and family packs are pure vegetarian, crafted with genuine fruit extracts and quality dairy or water bases.',
  },
  {
    id: 'party-orders',
    question: 'Do you take Family Packs and Party Orders?',
    answer:
      'Absolutely! Whether it is a birthday, wedding, get-together, or weekend family treat, you can order our 500 ml Premium Packs or bulk ice pops directly by contacting us.',
  },
  {
    id: 'premium-packs',
    question: 'What flavors are available in the 500 ml Premium Pack?',
    answer:
      'Our 500 ml Family Size tubs come in Alphonso Mango (₹230), Fresh Tender Coco (₹230), Exotic Jackfruit (₹230), and Classic Vanilla (₹170).',
  },
  {
    id: 'location',
    question: 'Where is Ice Pops located?',
    answer:
      'Visit us at ICE POPS FOOD PRODUCTS PRIVATE LIMITED, 167, Nethaji Bypass, Dharmapuri, Tamil Nadu 636701.',
  },
  {
    id: 'contact',
    question: 'How can I reach customer support?',
    answer:
      'Call or WhatsApp us directly on +91 9047032147, email icepopstn@gmail.com, or send us a message through our Contact page.',
  },
];
