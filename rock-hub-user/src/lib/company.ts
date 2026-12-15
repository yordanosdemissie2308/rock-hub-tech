export const company = {
  name: 'Rock Hub Technology',
  motto: 'Beyond Every Dimension',
  phones: ['+251 958 492 294', '+251 932 080 103', '+251 911 008 822'],
  locations: ['Ethiopia', 'United States'],
  description:
    'A technology hub advancing Ethiopia’s digital future through cooperation, innovation, and shared progress.',
  vision:
    'To serve as a premier Tech Valley hub in Ethiopia built on the power of cooperation—recognized locally and internationally as a unifying force for digital innovation, modern financial technology, and world-class software engineering.',
  mission:
    'To build resilient, intelligent, and accessible digital technologies through cooperation—modernizing finance, empowering communities, elevating creative and fashion industries, and connecting Ethiopia to global digital standards while going Beyond Every Dimension in everything we create.',
}

export const technologies = [
  {
    name: 'Go Fund Me Ethiopia',
    slug: 'go-fund-me-ethiopia',
    sector: 'Digital Charity',
    platformType: 'Digital charity platform',
    description:
      'A digital charity platform connecting donors in Ethiopia and across the global diaspora with verified causes, medical support, education funding, and community relief.',
    capabilities: [
      'Verified causes',
      'Medical support',
      'Education funding',
      'Community relief',
    ],
    url: 'https://www.gofundmeethiopia.com',
    mark: 'GF',
    image: '/images/go-fund-me-ethiopia.webp',
  },
  {
    name: 'Adwa Short',
    slug: 'adwa-short',
    sector: 'Short Movie Streaming',
    platformType: 'Mobile-first streaming platform',
    description:
      'A mobile-first short-movie streaming platform delivering high-impact serialized stories through approximately two-minute episodes while creating opportunities for Ethiopian filmmakers, writers, and actors.',
    capabilities: [
      'Approximately two-minute episodes',
      'Opportunities for Ethiopian filmmakers, writers, and actors',
    ],
    url: 'https://www.adewashort.com',
    mark: 'AS',
    image: '/images/adwa-short.webp',
  },
  {
    name: 'Merkato Fund',
    slug: 'merkato-fund',
    sector: 'Hybrid Financial System',
    platformType: 'Unified digital financial platform',
    description:
      'A unified digital financial platform combining Lottery, Ekub, Banking, and Capital Market opportunities.',
    capabilities: [
      'Lottery',
      'Ekub',
      'Banking',
      'Capital Market opportunities',
    ],
    url: 'https://www.merkatofundethiopia.com/',
    mark: 'MF',
    image: '/images/merkato-fund.png',
  },
  {
    name: 'Bensacherta',
    slug: 'bensacherta',
    sector: 'Digital Bidding',
    platformType: 'Mobile application and website',
    description:
      'An online bidding platform that modernizes auctions through transparent and accessible real-time bidding.',
    capabilities: [
      'Transparent online auctions',
      'Accessible real-time bidding',
    ],
    mark: 'B',
    image: '/images/bensacherta.webp',
  },
  {
    name: 'Date Me',
    slug: 'date-me',
    sector: 'Dating and Social Networking',
    platformType: 'Mobile application and website',
    description:
      'A modern social connection platform designed to help people establish genuine, respectful, and meaningful relationships through smart matching, verified profiles, and privacy controls.',
    capabilities: [
      'Smart matching',
      'Verified profiles',
      'Privacy controls',
    ],
    mark: 'DM',
    image: '/images/date-me.webp',
  },
  {
    name: 'Sally Fashion',
    slug: 'sally-fashion',
    sector: 'Fashion Education and Design',
    platformType: 'Mobile application and website',
    description:
      'An online fashion education and designing platform where students and aspiring designers can learn fashion design, tailoring, and styling while developing their own collections.',
    capabilities: [
      'Fashion design learning',
      'Tailoring and styling',
      'Collection development',
    ],
    mark: 'SF',
    image: '/images/sally-fashion.webp',
  },
  {
    name: 'Number 9 Luxury',
    slug: 'number-9-luxury',
    sector: 'Luxury Fashion and AI',
    platformType: 'AI-integrated mobile application',
    description:
      'A premium tuxedo retail platform allowing customers to explore, purchase, and order luxury tuxedos with AI-powered virtual try-on functionality.',
    capabilities: [
      'Luxury tuxedo exploration and ordering',
      'AI-powered virtual try-on',
    ],
    mark: 'N9',
    image: '/images/number-9-luxury.webp',
  },
]

export const partners = [
  {
    name: 'Meet Merkato Financial Solution',
    industry: 'Financial Solutions',
    role: 'Supports financial operations, liquidity workflows, and financial ecosystem integration.',
  },
  {
    name: 'Meet Farmacy Trading',
    industry: 'Pharmaceutical and Trading',
    role: 'Supports healthcare, pharmaceutical trading, and enterprise distribution.',
  },
  {
    name: 'Salifashen and Design',
    industry: 'Fashion and Design',
    role: 'Supports fashion education, apparel production, creative design, and garment craftsmanship.',
  },
  {
    name: 'Bleu Trading PLC',
    industry: 'Trading and Commerce',
    role: 'Supports commercial trading, sourcing, import-export, and distribution.',
  },
  {
    name: 'Segni Trading',
    industry: 'Commercial Enterprise',
    role: 'Supports B2B operations, commercial expansion, and market execution.',
  },
]

export const founders = [
  ['Helen Mesfin', 'Executive Strategy and Operations'],
  ['Behaylu Sentayhu', 'Technology and Ecosystem Architecture'],
  ['Million Shume', 'Business Growth and Partnerships'],
  ['Nahom Melaku', 'Digital Innovation and Product Strategy'],
  ['Rahel Shume', 'Finance and Corporate Governance'],
  ['Kasahun Wakshume', 'Commercial Operations and Strategy'],
  ['Akalu Belachew', 'FinTech and International Expansion'],
].map(([name, focus]) => ({ name, focus }))

export const navLinks = [
  ['Home', '/'],
  ['About Us', '/about'],
  ['Partner Companies', '/partners'],
  ['Founders', '/founders'],
  ['Insights', '/insights'],
  ['Contact Us', '/contact'],
] as const