export const products = [
  // =========================================================
  // 01 DEFENCE
  // =========================================================
  {
    id: "def-001",
    sku: "KLICL-DEF-001",
    name: "Military Boot Classic",
    category: "military boots",
    subcategory: "Military Boots",
    price: 100000,
    currency: "TZS",
    image: "/images/defence.jpg",
    description:
      "Durable military footwear designed for defence, security and institutional use.",
    sizes: [39, 40, 41, 42, 43, 44, 45],
    colors: ["Black"],
    stock: 0,
    status: "active",
    isTrending: false,
  },

  {
    id: "def-002",
    sku: "KLICL-DEF-002",
    name: "Combat Boot",
    category: "military boots",
    subcategory: "Combat Boots",
    price: 100000,
    currency: "TZS",
    image: "/images/defence.jpg",
    description:
      "Heavy-duty combat footwear suitable for demanding outdoor and institutional environments.",
    sizes: [39, 40, 41, 42, 43, 44, 45],
    colors: ["Black"],
    stock: 0,
    status: "active",
    isTrending: false,
  },

  // =========================================================
  // 02 SCHOOL SHOES
  // =========================================================
  {
    id: "sch-001",
    sku: "KLICL-SCH-001",
    name: "Classic School Shoe",
    category: "School Shoes",
    subcategory: "School Shoes",
    price: 45000,
    currency: "TZS",
    image: "/images/school-shoes.jpg",
    description:
      "Durable school footwear designed for everyday student use.",
    sizes: [
      28, 29, 30, 31, 32, 33, 34, 35,
      36, 37, 38, 39, 40, 41, 42,
    ],
    colors: ["Black"],
    stock: 0,
    status: "active",
    isTrending: false,
  },

  {
    id: "sch-002",
    sku: "KLICL-SCH-002",
    name: "Premium School Shoe",
    category: "School Shoes",
    subcategory: "School Shoes",
    price: 45000,
    currency: "TZS",
    image: "/images/school-shoes.jpg",
    description:
      "Comfortable and durable school shoes for students and institutional buyers.",
    sizes: [
      30, 31, 32, 33, 34, 35, 36,
      37, 38, 39, 40, 41, 42,
    ],
    colors: ["Black", "Brown"],
    stock: 0,
    status: "active",
    isTrending: false,
  },

  // =========================================================
  // 03 SAFETY FOOTWEAR
  // =========================================================
  {
    id: "safe-001",
    sku: "KLICL-SAFE-001",
    name: "Industrial Safety Boot",
    category: "Safety Footwear",
    subcategory: "Safety Boots",
    price: 95000,
    currency: "TZS",
    image: "/images/safety-boots.jpg",
    description:
      "Protective footwear designed for industrial and workplace environments.",
    sizes: [39, 40, 41, 42, 43, 44, 45],
    colors: ["Black"],
    stock: 0,
    status: "active",
    isTrending: false,
  },

  {
    id: "safe-002",
    sku: "KLICL-SAFE-002",
    name: "Leather Safety Shoe",
    category: "Safety Footwear",
    subcategory: "Safety Shoes",
    price: 95000,
    currency: "TZS",
    image: "/images/safety-boots.jpg",
    description:
      "Protective leather footwear for workplace and industrial applications.",
    sizes: [39, 40, 41, 42, 43, 44, 45],
    colors: ["Black", "Brown"],
    stock: 0,
    status: "active",
    isTrending: false,
  },

  // =========================================================
  // 04 CIVILIAN SHOES
  // =========================================================
  {
    id: "civ-001",
    sku: "KLICL-CIV-001",
    name: "Men's Formal Shoe",
    category: "Civilian Shoes",
    subcategory: "Gents",
    price: 75000,
    currency: "TZS",
    image: "/images/civilian-shoes.jpg",
    description:
      "Professional leather footwear designed for everyday and formal wear.",
    sizes: [39, 40, 41, 42, 43, 44, 45],
    colors: ["Black", "Brown"],
    stock: 0,
    status: "active",
    isTrending: false,
  },

  {
    id: "civ-002",
    sku: "KLICL-CIV-002",
    name: "Ladies Leather Shoe",
    category: "Civilian Shoes",
    subcategory: "Ladies",
    price: 75000,
    currency: "TZS",
    image: "/images/civilian-shoes.jpg",
    description:
      "Stylish leather footwear designed for women and everyday professional wear.",
    sizes: [36, 37, 38, 39, 40, 41],
    colors: ["Black", "Brown"],
    stock: 0,
    status: "active",
    isTrending: false,
  },

  // =========================================================
  // 05 LEATHER
  // =========================================================
  {
    id: "lea-001",
    sku: "KLICL-LEA-001",
    name: "Finished Leather",
    category: "Leather",
    subcategory: "Leather Material",
    price: 3500,
    currency: "TZS",
    image: "/images/leather2.jpg",
    description:
      "Quality leather material suitable for footwear, bags, furniture and other applications.",
    sizes: [],
    colors: ["Black", "Brown", "Natural"],
    stock: 0,
    status: "active",
    pricingType: "per-unit",
    unit: "Square Foot",
    isTrending: false,
  },

  {
    id: "lea-002",
    sku: "KLICL-LEA-002",
    name: "Premium Leather",
    category: "Leather",
    subcategory: "Leather Material",
    price: 3000,
    currency: "TZS",
    image: "/images/leather2.jpg",
    description:
      "Premium leather material for high-quality footwear, leather goods and furniture applications.",
    sizes: [],
    colors: ["Black", "Brown", "Natural"],
    stock: 0,
    status: "active",
    pricingType: "per-unit",
    unit: "Square Foot",
    isTrending: false,
  },

  // =========================================================
  // 06 LEATHER ARTICLES
  // =========================================================
  {
    id: "art-001",
    sku: "KLICL-ART-001",
    name: "Leather Belt",
    category: "Leather Articles",
    subcategory: "Belts",
    price: 25000,
    currency: "TZS",
    image: "/images/leather-articles.jpg",
    description:
      "Quality leather belt suitable for everyday and professional wear.",
    sizes: ["S", "M", "L", "XL"],
    colors: ["Black", "Brown"],
    stock: 0,
    status: "active",
    isTrending: false,
  },

  {
    id: "art-002",
    sku: "KLICL-ART-002",
    name: "Leather Wallet",
    category: "Leather Articles",
    subcategory: "Wallets",
    price: 30000,
    currency: "TZS",
    image: "/images/leather-articles.jpg",
    description:
      "Compact leather wallet made for everyday use.",
    sizes: [],
    colors: ["Black", "Brown"],
    stock: 0,
    status: "active",
    isTrending: false,
  },

  {
    id: "art-003",
    sku: "KLICL-ART-003",
    name: "Leather Bag",
    category: "Leather Articles",
    subcategory: "Bags",
    price: 45000,
    currency: "TZS",
    image: "/images/leather-articles.jpg",
    description:
      "Durable leather bag suitable for business, travel and everyday use.",
    sizes: ["Standard"],
    colors: ["Black", "Brown"],
    stock: 0,
    status: "active",
    isTrending: false,
  },

  // =========================================================
  // 07 SLIPPERS
  // =========================================================
  {
    id: "slp-001",
    sku: "KLICL-SLP-001",
    name: "Men's Leather Slipper",
    category: "Slippers",
    subcategory: "Gents",
    price: 3000,
    currency: "TZS",
    image: "/images/slippers.jpg",
    description:
      "Comfortable leather slippers designed for everyday casual wear.",
    sizes: [39, 40, 41, 42, 43, 44, 45],
    colors: ["Black", "Brown"],
    stock: 0,
    status: "active",
    isTrending: false,
  },

  {
    id: "slp-002",
    sku: "KLICL-SLP-002",
    name: "Ladies Leather Slipper",
    category: "Slippers",
    subcategory: "Ladies",
    price: 3000,
    currency: "TZS",
    image: "/images/slippers.jpg",
    description:
      "Comfortable and stylish leather slippers for women.",
    sizes: [36, 37, 38, 39, 40, 41],
    colors: ["Black", "Brown"],
    stock: 0,
    status: "active",
    isTrending: false,
  },

  // =========================================================
  // 08 SOLES
  // =========================================================
  {
    id: "sol-001",
    sku: "KLICL-SOL-001",
    name: "Rubber Sole",
    category: "Soles",
    subcategory: "Rubber",
    price: 10000,
    currency: "TZS",
    image: "/images/soles.jpg",
    description:
      "Durable rubber soles for footwear manufacturing and replacement.",
    sizes: [38, 39, 40, 41, 42, 43, 44, 45],
    colors: ["Black", "Brown"],
    stock: 0,
    status: "active",
    isTrending: false,
  },

  {
    id: "sol-002",
    sku: "KLICL-SOL-002",
    name: "PU Sole",
    category: "Soles",
    subcategory: "PU",
    price: 10000,
    currency: "TZS",
    image: "/images/soles.jpg",
    description:
      "Lightweight PU soles suitable for different footwear applications.",
    sizes: [38, 39, 40, 41, 42, 43, 44, 45],
    colors: ["Black", "Brown"],
    stock: 0,
    status: "active",
    isTrending: false,
  },

  // =========================================================
  // 09 NEW STYLE & TRENDING
  // =========================================================
  {
    id: "trend-001",
    sku: "KLICL-TREND-001",
    name: "Unisex Clutch Bag",
    category: "Leather Articles",
    subcategory: "Bags",
    price: 25000,
    currency: "TZS",
    image: "/images/clutch-bag.jpg",
    description:
      "Stylish leather clutch bag suitable for everyday, professional and special occasions.",
    sizes: [],
    colors: ["Black", "Brown"],
    stock: 0,
    status: "active",
    isTrending: true,
  },

  {
    id: "trend-002",
    sku: "KLICL-TREND-002",
    name: "Derby Moccasin",
    category: "Civilian Shoes",
    subcategory: "Gents",
    price: 95000,
    currency: "TZS",
    image: "/images/derby-mocasin.jpg",
    description:
      "Modern leather derby moccasin designed for smart and professional everyday wear.",
    sizes: [39, 40, 41, 42, 43, 44, 45],
    colors: ["Black", "Brown"],
    stock: 0,
    status: "active",
    isTrending: true,
  },

  {
    id: "trend-003",
    sku: "KLICL-TREND-003",
    name: "King Derby Shoe",
    category: "Civilian Shoes",
    subcategory: "Gents",
    price: 85000,
    currency: "TZS",
    image: "/images/derby-shoe.jpg",
    description:
      "Premium leather derby shoe designed for formal, business and professional occasions.",
    sizes: [39, 40, 41, 42, 43, 44, 45],
    colors: ["Black", "Brown"],
    stock: 0,
    status: "active",
    isTrending: true,
  },

  {
    id: "trend-004",
    sku: "KLICL-TREND-004",
    name: "Gent's D One",
    category: "Civilian Shoes",
    subcategory: "Gents",
    price: 70000,
    currency: "TZS",
    image: "/images/gents-d.jpg",
    description:
      "Modern men's leather shoe combining smart design, comfort and everyday usability.",
    sizes: [39, 40, 41, 42, 43, 44, 45],
    colors: ["Black", "Brown"],
    stock: 0,
    status: "active",
    isTrending: true,
  },

  {
    id: "trend-005",
    sku: "KLICL-TREND-005",
    name: "Ladies Bag G",
    category: "Leather Articles",
    subcategory: "Bags",
    price: 45000,
    currency: "TZS",
    image: "/images/ladies-bag.jpg",
    description:
      "Stylish leather ladies bag designed for everyday, business and casual use.",
    sizes: ["Standard"],
    colors: ["Black", "Brown"],
    stock: 0,
    status: "active",
    isTrending: true,
  },

  {
    id: "trend-006",
    sku: "KLICL-TREND-006",
    name: "Leather Sport Rubber",
    category: "Civilian Shoes",
    subcategory: "Gents",
    price: 75000,
    currency: "TZS",
    image: "/images/leather-sport.jpg",
    description:
      "Contemporary leather sport footwear with a durable rubber sole for everyday comfort.",
    sizes: [39, 40, 41, 42, 43, 44, 45],
    colors: ["Black", "Brown"],
    stock: 0,
    status: "active",
    isTrending: true,
  },

  {
    id: "trend-007",
    sku: "KLICL-TREND-007",
    name: "Mocassin D",
    category: "Civilian Shoes",
    subcategory: "Gents",
    price: 75000,
    currency: "TZS",
    image: "/images/mocassin-d.jpg",
    description:
      "Modern leather moccasin designed for comfortable and stylish everyday wear.",
    sizes: [39, 40, 41, 42, 43, 44, 45],
    colors: ["Black", "Brown"],
    stock: 0,
    status: "active",
    isTrending: true,
  },

  {
    id: "trend-008",
    sku: "KLICL-TREND-008",
    name: "Waist Bag",
    category: "Leather Articles",
    subcategory: "Bags",
    price: 35000,
    currency: "TZS",
    image: "/images/waist-bag.jpg",
    description:
      "Practical leather waist bag designed for carrying everyday essentials.",
    sizes: ["Standard"],
    colors: ["Black", "Brown"],
    stock: 0,
    status: "active",
    isTrending: true,
  },
];