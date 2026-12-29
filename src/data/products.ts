export type Lang = 'en' | 'pt';

export interface ColorVariant {
  name: string;
  hex: string;
  images: string[];
}

export type ProductCategory =
  | 'Tops'
  | 'Hoodies'
  | 'Leggings'
  | 'Shorts'
  | 'Pants'
  | 'Sneakers'
  | 'Accessories';

export interface Product {
  id: string;
  name: { en: string; pt: string };
  tagline: { en: string; pt: string };
  category: ProductCategory;
  gender?: 'men' | 'women' | 'unisex';
  price: number;
  sizes: string[];
  badge?: 'New' | 'Sale' | 'Best Seller';
  rating: number;
  reviews: number;
  colors: ColorVariant[];
}

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  color: string;
  size: string;
  quantity: number;
  image: string;
}

const px = (id: number) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&h=650&w=940`;

export const PRODUCTS: Product[] = [
  {
    id: 'apex-tee',
    name: { en: 'Apex Performance Tee', pt: 'T-shirt Apex Performance' },
    tagline: {
      en: 'Featherweight dry-knit fabric that moves when you do.',
      pt: 'Tecido leve de malha seca que acompanha cada movimento.',
    },
    category: 'Tops',
    gender: 'men',
    price: 34,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    badge: 'Best Seller',
    rating: 4.8,
    reviews: 214,
    colors: [
      { name: 'Black', hex: '#141719', images: [px(15392357), px(15917309)] },
      { name: 'Slate', hex: '#5a6470', images: [px(17210049), px(34712010)] },
    ],
  },
  {
    id: 'momentum-tank',
    name: { en: 'Momentum Training Tank', pt: 'Top Momentum Training' },
    tagline: {
      en: 'Full range of motion for arm days and PR attempts.',
      pt: 'Liberdade total de movimento para o dia de braços e novos recordes.',
    },
    category: 'Tops',
    gender: 'men',
    price: 27,
    sizes: ['S', 'M', 'L', 'XL'],
    rating: 4.6,
    reviews: 132,
    colors: [
      { name: 'Ink', hex: '#1e2225', images: [px(12931755), px(12931749)] },
      { name: 'Carbon', hex: '#3b4147', images: [px(4398358), px(14898693)] },
    ],
  },
  {
    id: 'storm-hoodie',
    name: { en: 'Storm Oversized Hoodie', pt: 'Sweatshirt Storm Oversized' },
    tagline: {
      en: 'Heavyweight brushed fleece for warmups and rest days.',
      pt: 'Malha pesada e macia para aquecimentos e dias de descanso.',
    },
    category: 'Hoodies',
    gender: 'unisex',
    price: 68,
    sizes: ['S', 'M', 'L', 'XL'],
    badge: 'New',
    rating: 4.9,
    reviews: 341,
    colors: [
      { name: 'Graphite', hex: '#2a2f33', images: [px(5319570), px(6311320)] },
      { name: 'Bone', hex: '#e8e4dc', images: [px(16982845), px(14584169)] },
    ],
  },
  {
    id: 'run-hoodie',
    name: { en: 'Runner Zip Hoodie', pt: 'Sweatshirt Runner Zip' },
    tagline: {
      en: 'Wind-resistant shell with thumbhole cuffs.',
      pt: 'Corta-vento com punhos para os polegares.',
    },
    category: 'Hoodies',
    gender: 'unisex',
    price: 74,
    sizes: ['S', 'M', 'L', 'XL'],
    badge: 'Sale',
    rating: 4.7,
    reviews: 189,
    colors: [
      { name: 'Black', hex: '#141719', images: [px(1040424), px(5319513)] },
      { name: 'Crimson', hex: '#b03a2e', images: [px(972855), px(10234509)] },
    ],
  },
  {
    id: 'sculpt-legging',
    name: {
      en: 'Sculpt Compression Leggings',
      pt: 'Leggings Sculpt de Compressão',
    },
    tagline: {
      en: 'Squat-proof sculpting knit with a high-rise waistband.',
      pt: 'Malha modeladora infalível com cintura subida.',
    },
    category: 'Leggings',
    gender: 'women',
    price: 54,
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    badge: 'Best Seller',
    rating: 4.9,
    reviews: 528,
    colors: [
      { name: 'Rose', hex: '#d98ca0', images: [px(16701769), px(30246177)] },
      { name: 'Azure', hex: '#4f7fbf', images: [px(5262958), px(5310730)] },
    ],
  },
  {
    id: 'flex-shorts',
    name: { en: 'Flex 7" Training Shorts', pt: 'Shorts Flex 7" de Treino' },
    tagline: {
      en: 'Quick-dry woven shell with secure zip pocket.',
      pt: 'Tecido de secagem rápida com bolso de fecho seguro.',
    },
    category: 'Shorts',
    gender: 'men',
    price: 38,
    sizes: ['S', 'M', 'L', 'XL'],
    rating: 4.5,
    reviews: 167,
    colors: [
      { name: 'Midnight', hex: '#1a1d29', images: [px(4398915), px(12890883)] },
      { name: 'Steel', hex: '#8a9199', images: [px(17626053), px(17626055)] },
    ],
  },
  {
    id: 'velocity-sneakers',
    name: { en: 'Velocity Runner Sneakers', pt: 'Sapatilhas Velocity Runner' },
    tagline: {
      en: 'Responsive foam midsole built for long-distance pace.',
      pt: 'Entressola de espuma reativa pensada para longas distâncias.',
    },
    category: 'Sneakers',
    gender: 'unisex',
    price: 119,
    sizes: ['38', '39', '40', '41', '42', '43', '44', '45'],
    badge: 'New',
    rating: 4.8,
    reviews: 276,
    colors: [
      { name: 'Storm', hex: '#4b5563', images: [px(260044), px(4065509)] },
      { name: 'Track Red', hex: '#c2410c', images: [px(8456074), px(5319372)] },
    ],
  },
  {
    id: 'sprint-shorts-w',
    name: { en: 'Sprint Running Shorts', pt: 'Shorts Sprint de Corrida' },
    tagline: {
      en: 'Featherlight split shorts with a supportive inner liner.',
      pt: 'Shorts levementíssimos com forro interior de suporte.',
    },
    category: 'Shorts',
    gender: 'women',
    price: 32,
    sizes: ['XS', 'S', 'M', 'L'],
    rating: 4.7,
    reviews: 198,
    colors: [
      { name: 'Ember', hex: '#e05d3d', images: [px(34663456), px(37925639)] },
      { name: 'Pulse Pink', hex: '#e879a0', images: [px(40958591), px(32566486)] },
    ],
  },
  {
    id: 'recharge-joggers',
    name: { en: 'Recharge Joggers', pt: 'Calças de Treino Recharge' },
    tagline: {
      en: 'Unisex tapered joggers in soft loopback cotton.',
      pt: 'Calças unissex ajustadas em algodão macio.',
    },
    category: 'Pants',
    gender: 'unisex',
    price: 58,
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    badge: 'Best Seller',
    rating: 4.6,
    reviews: 402,
    colors: [
      { name: 'Heather', hex: '#9aa2ab', images: [px(39457735), px(39457742)] },
      { name: 'Sky', hex: '#a7c4dc', images: [px(39457738), px(39457734)] },
    ],
  },
  {
    id: 'grip-set',
    name: { en: 'Grip Kit — Straps & Rope', pt: 'Kit Grip — Tirantes e Corda' },
    tagline: {
      en: 'Everything for pull days: lifting straps and speed rope.',
      pt: 'Tudo para o dia de puxadas: tirantes e corda de velocidade.',
    },
    category: 'Accessories',
    gender: 'unisex',
    price: 29,
    sizes: ['One Size'],
    badge: 'New',
    rating: 4.4,
    reviews: 95,
    colors: [
      { name: 'Mono', hex: '#232323', images: [px(8032738), px(8032959)] },
      { name: 'Volt', hex: '#c4f04a', images: [px(8032736), px(8032746)] },
    ],
  },
  {
    id: 'core-dumbbells',
    name: { en: 'Core Home Dumbbell Pair', pt: 'Par de Halteres Core Home' },
    tagline: {
      en: 'Neoprene-coated pairs for home and travel workouts.',
      pt: 'Pares revestidos a neopreno para treinar em casa ou em viagem.',
    },
    category: 'Accessories',
    gender: 'unisex',
    price: 45,
    sizes: ['One Size'],
    rating: 4.7,
    reviews: 220,
    colors: [
      { name: 'Slate', hex: '#6b7280', images: [px(8154265), px(8154205)] },
      { name: 'Blush', hex: '#e8a0b4', images: [px(9091137), px(34213999)] },
    ],
  },
];
