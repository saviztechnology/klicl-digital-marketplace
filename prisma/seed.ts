import "dotenv/config";
import bcrypt from "bcryptjs";

import {
  PrismaClient,
  Permission,
  ProductCategory,
} from "../src/generated/prisma/client";

import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({
  adapter,
});

const products = [
  // =========================================================
  // 01 DEFENCE
  // =========================================================
  {
    sku: "KLICL-DEF-001",
    name: "Military Boot Classic",
    category: ProductCategory.DEFENCE_BOOTS,
    brand: "KLICL",
    shortDescription:
      "Durable military footwear designed for defence, security and institutional use.",
    description:
      "Durable military footwear designed for defence, security and institutional use.",
    sizes: [39, 40, 41, 42, 43, 44, 45].join(", "),
    colors: ["Black"].join(", "),
    price: 100000,
    image: "/images/defence.jpg",
  },
  {
    sku: "KLICL-DEF-002",
    name: "Combat Boot",
    category: ProductCategory.DEFENCE_BOOTS,
    brand: "KLICL",
    shortDescription:
      "Heavy-duty combat footwear suitable for demanding outdoor and institutional environments.",
    description:
      "Heavy-duty combat footwear suitable for demanding outdoor and institutional environments.",
    sizes: [39, 40, 41, 42, 43, 44, 45].join(", "),
    colors: ["Black"].join(", "),
    price: 100000,
    image: "/images/defence.jpg",
  },

  // =========================================================
  // 02 SCHOOL SHOES
  // =========================================================
  {
    sku: "KLICL-SCH-001",
    name: "Classic School Shoe",
    category: ProductCategory.SCHOOL_SHOES,
    brand: "KLICL",
    shortDescription:
      "Durable school footwear designed for everyday student use.",
    description:
      "Durable school footwear designed for everyday student use.",
    sizes: [
      28, 29, 30, 31, 32, 33, 34,
      35, 36, 37, 38, 39, 40, 41, 42,
    ].join(", "),
    colors: ["Black"].join(", "),
    price: 45000,
    image: "/images/school-shoes.jpg",
  },
  {
    sku: "KLICL-SCH-002",
    name: "Premium School Shoe",
    category: ProductCategory.SCHOOL_SHOES,
    brand: "KLICL",
    shortDescription:
      "Comfortable and durable school shoes for students and institutional buyers.",
    description:
      "Comfortable and durable school shoes for students and institutional buyers.",
    sizes: [
      30, 31, 32, 33, 34, 35, 36,
      37, 38, 39, 40, 41, 42,
    ].join(", "),
    colors: ["Black", "Brown"].join(", "),
    price: 45000,
    image: "/images/school-shoes.jpg",
  },

  // =========================================================
  // 03 SAFETY FOOTWEAR
  // =========================================================
  {
    sku: "KLICL-SAFE-001",
    name: "Industrial Safety Boot",
    category: ProductCategory.SAFETY_FOOTWEAR,
    brand: "KLICL",
    shortDescription:
      "Protective footwear designed for industrial and workplace environments.",
    description:
      "Protective footwear designed for industrial and workplace environments.",
    sizes: [39, 40, 41, 42, 43, 44, 45].join(", "),
    colors: ["Black"].join(", "),
    price: 95000,
    image: "/images/safety-boots.jpg",
  },
  {
    sku: "KLICL-SAFE-002",
    name: "Leather Safety Shoe",
    category: ProductCategory.SAFETY_FOOTWEAR,
    brand: "KLICL",
    shortDescription:
      "Protective leather footwear for workplace and industrial applications.",
    description:
      "Protective leather footwear for workplace and industrial applications.",
    sizes: [39, 40, 41, 42, 43, 44, 45].join(", "),
    colors: ["Black", "Brown"].join(", "),
    price: 95000,
    image: "/images/safety-boots.jpg",
  },

  // =========================================================
  // 04 CIVILIAN SHOES
  // =========================================================
  {
    sku: "KLICL-CIV-001",
    name: "Men's Formal Shoe",
    category: ProductCategory.CIVILIAN_SHOES,
    brand: "KLICL",
    shortDescription:
      "Professional leather footwear designed for everyday and formal wear.",
    description:
      "Professional leather footwear designed for everyday and formal wear.",
    sizes: [39, 40, 41, 42, 43, 44, 45].join(", "),
    colors: ["Black", "Brown"].join(", "),
    price: 75000,
    image: "/images/civilian-shoes.jpg",
  },
  {
    sku: "KLICL-CIV-002",
    name: "Ladies Leather Shoe",
    category: ProductCategory.CIVILIAN_SHOES,
    brand: "KLICL",
    shortDescription:
      "Stylish leather footwear designed for women and everyday professional wear.",
    description:
      "Stylish leather footwear designed for women and everyday professional wear.",
    sizes: [36, 37, 38, 39, 40, 41].join(", "),
    colors: ["Black", "Brown"].join(", "),
    price: 75000,
    image: "/images/civilian-shoes.jpg",
  },

  // =========================================================
  // 05 LEATHER
  // =========================================================
  {
    sku: "KLICL-LEA-001",
    name: "Finished Leather",
    category: ProductCategory.LEATHER,
    brand: "KLICL",
    shortDescription:
      "Quality leather material suitable for footwear, bags, furniture and other applications.",
    description:
      "Quality leather material suitable for footwear, bags, furniture and other applications.",
    sizes: "",
    colors: ["Black", "Brown", "Natural"].join(", "),
    price: 3500,
    image: "/images/leather2.jpg",
  },
  {
    sku: "KLICL-LEA-002",
    name: "Premium Leather",
    category: ProductCategory.LEATHER,
    brand: "KLICL",
    shortDescription:
      "Premium leather material for high-quality footwear, leather goods and furniture applications.",
    description:
      "Premium leather material for high-quality footwear, leather goods and furniture applications.",
    sizes: "",
    colors: ["Black", "Brown", "Natural"].join(", "),
    price: 3000,
    image: "/images/leather2.jpg",
  },

  // =========================================================
  // 06 LEATHER ARTICLES
  // =========================================================
  {
    sku: "KLICL-ART-001",
    name: "Leather Belt",
    category: ProductCategory.LEATHER_ARTICLES,
    brand: "KLICL",
    shortDescription:
      "Quality leather belt suitable for everyday and professional wear.",
    description:
      "Quality leather belt suitable for everyday and professional wear.",
    sizes: ["S", "M", "L", "XL"].join(", "),
    colors: ["Black", "Brown"].join(", "),
    price: 25000,
    image: "/images/leather-articles.jpg",
  },
  {
    sku: "KLICL-ART-002",
    name: "Leather Wallet",
    category: ProductCategory.LEATHER_ARTICLES,
    brand: "KLICL",
    shortDescription:
      "Compact leather wallet made for everyday use.",
    description:
      "Compact leather wallet made for everyday use.",
    sizes: "",
    colors: ["Black", "Brown"].join(", "),
    price: 30000,
    image: "/images/leather-articles.jpg",
  },
  {
    sku: "KLICL-ART-003",
    name: "Leather Bag",
    category: ProductCategory.LEATHER_ARTICLES,
    brand: "KLICL",
    shortDescription:
      "Durable leather bag suitable for business, travel and everyday use.",
    description:
      "Durable leather bag suitable for business, travel and everyday use.",
    sizes: "Standard",
    colors: ["Black", "Brown"].join(", "),
    price: 45000,
    image: "/images/leather-articles.jpg",
  },

  // =========================================================
  // 07 SLIPPERS
  // =========================================================
  {
    sku: "KLICL-SLP-001",
    name: "Men's Leather Slipper",
    category: ProductCategory.SLIPPERS,
    brand: "KLICL",
    shortDescription:
      "Comfortable leather slippers designed for everyday casual wear.",
    description:
      "Comfortable leather slippers designed for everyday casual wear.",
    sizes: [39, 40, 41, 42, 43, 44, 45].join(", "),
    colors: ["Black", "Brown"].join(", "),
    price: 3000,
    image: "/images/slippers.jpg",
  },
  {
    sku: "KLICL-SLP-002",
    name: "Ladies Leather Slipper",
    category: ProductCategory.SLIPPERS,
    brand: "KLICL",
    shortDescription:
      "Comfortable and stylish leather slippers for women.",
    description:
      "Comfortable and stylish leather slippers for women.",
    sizes: [36, 37, 38, 39, 40, 41].join(", "),
    colors: ["Black", "Brown"].join(", "),
    price: 3000,
    image: "/images/slippers.jpg",
  },

  // =========================================================
  // 08 SOLES
  // =========================================================
  {
    sku: "KLICL-SOL-001",
    name: "Rubber Sole",
    category: ProductCategory.SOLES,
    brand: "KLICL",
    shortDescription:
      "Durable rubber soles for footwear manufacturing and replacement.",
    description:
      "Durable rubber soles for footwear manufacturing and replacement.",
    sizes: [38, 39, 40, 41, 42, 43, 44, 45].join(", "),
    colors: ["Black", "Brown"].join(", "),
    price: 10000,
    image: "/images/soles.jpg",
  },
  {
    sku: "KLICL-SOL-002",
    name: "PU Sole",
    category: ProductCategory.SOLES,
    brand: "KLICL",
    shortDescription:
      "Lightweight PU soles suitable for different footwear applications.",
    description:
      "Lightweight PU soles suitable for different footwear applications.",
    sizes: [38, 39, 40, 41, 42, 43, 44, 45].join(", "),
    colors: ["Black", "Brown"].join(", "),
    price: 10000,
    image: "/images/soles.jpg",
  },

  // =========================================================
  // 09 TRENDING
  // =========================================================
  {
    sku: "KLICL-TREND-001",
    name: "Unisex Clutch Bag",
    category: ProductCategory.LEATHER_ARTICLES,
    brand: "KLICL",
    shortDescription:
      "Stylish leather clutch bag suitable for everyday, professional and special occasions.",
    description:
      "Stylish leather clutch bag suitable for everyday, professional and special occasions.",
    sizes: "",
    colors: ["Black", "Brown"].join(", "),
    price: 25000,
    image: "/images/clutch-bag.jpg",
  },
  {
    sku: "KLICL-TREND-002",
    name: "Derby Moccasin",
    category: ProductCategory.CIVILIAN_SHOES,
    brand: "KLICL",
    shortDescription:
      "Modern leather derby moccasin designed for smart and professional everyday wear.",
    description:
      "Modern leather derby moccasin designed for smart and professional everyday wear.",
    sizes: [39, 40, 41, 42, 43, 44, 45].join(", "),
    colors: ["Black", "Brown"].join(", "),
    price: 95000,
    image: "/images/derby-mocasin.jpg",
  },
  {
    sku: "KLICL-TREND-003",
    name: "King Derby Shoe",
    category: ProductCategory.CIVILIAN_SHOES,
    brand: "KLICL",
    shortDescription:
      "Premium leather derby shoe designed for formal, business and professional occasions.",
    description:
      "Premium leather derby shoe designed for formal, business and professional occasions.",
    sizes: [39, 40, 41, 42, 43, 44, 45].join(", "),
    colors: ["Black", "Brown"].join(", "),
    price: 85000,
    image: "/images/derby-shoe.jpg",
  },
  {
    sku: "KLICL-TREND-004",
    name: "Gent's D One",
    category: ProductCategory.CIVILIAN_SHOES,
    brand: "KLICL",
    shortDescription:
      "Modern men's leather shoe combining smart design, comfort and everyday usability.",
    description:
      "Modern men's leather shoe combining smart design, comfort and everyday usability.",
    sizes: [39, 40, 41, 42, 43, 44, 45].join(", "),
    colors: ["Black", "Brown"].join(", "),
    price: 70000,
    image: "/images/gents-d.jpg",
  },
  {
    sku: "KLICL-TREND-005",
    name: "Ladies Bag G",
    category: ProductCategory.LEATHER_ARTICLES,
    brand: "KLICL",
    shortDescription:
      "Stylish leather ladies bag designed for everyday, business and casual use.",
    description:
      "Stylish leather ladies bag designed for everyday, business and casual use.",
    sizes: "Standard",
    colors: ["Black", "Brown"].join(", "),
    price: 45000,
    image: "/images/ladies-bag.jpg",
  },
  {
    sku: "KLICL-TREND-006",
    name: "Leather Sport Rubber",
    category: ProductCategory.CIVILIAN_SHOES,
    brand: "KLICL",
    shortDescription:
      "Contemporary leather sport footwear with a durable rubber sole for everyday comfort.",
    description:
      "Contemporary leather sport footwear with a durable rubber sole for everyday comfort.",
    sizes: [39, 40, 41, 42, 43, 44, 45].join(", "),
    colors: ["Black", "Brown"].join(", "),
    price: 75000,
    image: "/images/leather-sport.jpg",
  },
  {
    sku: "KLICL-TREND-007",
    name: "Mocassin D",
    category: ProductCategory.CIVILIAN_SHOES,
    brand: "KLICL",
    shortDescription:
      "Modern leather moccasin designed for comfortable and stylish everyday wear.",
    description:
      "Modern leather moccasin designed for comfortable and stylish everyday wear.",
    sizes: [39, 40, 41, 42, 43, 44, 45].join(", "),
    colors: ["Black", "Brown"].join(", "),
    price: 75000,
    image: "/images/mocassin-d.jpg",
  },
  {
    sku: "KLICL-TREND-008",
    name: "Waist Bag",
    category: ProductCategory.LEATHER_ARTICLES,
    brand: "KLICL",
    shortDescription:
      "Practical leather waist bag designed for carrying everyday essentials.",
    description:
      "Practical leather waist bag designed for carrying everyday essentials.",
    sizes: "Standard",
    colors: ["Black", "Brown"].join(", "),
    price: 35000,
    image: "/images/waist-bag.jpg",
  },
];

async function main() {
  // =========================================================
  // ADMIN
  // =========================================================

  const email = "admin@klicl.co.tz";
  const password = process.env.SEED_ADMIN_PASSWORD;

  if (!password || password.length < 12) {
    throw new Error(
      "SEED_ADMIN_PASSWORD is missing or too short. Set a strong password in your environment."
    );
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const permissions: Permission[] = [
    "MANAGE_PRODUCTS",
    "MANAGE_SUPPLIERS",
    "MANAGE_ORDERS",
    "MANAGE_QUOTES",
    "MANAGE_USERS",
    "MANAGE_SHOPS",
    "VIEW_SHOP_ORDERS",
    "VIEW_SHOP_PAYMENTS",
    "RECEIVE_NOTIFICATIONS",
    "SCAN_QR",
    "VERIFY_PICKUP",
    "CONFIRM_HANDOVER",
  ];

  const admin = await prisma.user.upsert({
    where: { email },
    update: {
      name: "KLICL Administrator",
      role: "ADMIN",
      permissions,
    },
    create: {
      name: "KLICL Administrator",
      email,
      password: hashedPassword,
      role: "ADMIN",
      permissions,
    },
  });
  console.log("=================================");
  console.log("KLICL ADMIN CREATED");
  console.log("=================================");
  console.log("ID:", admin.id);
  console.log("Email:", admin.email);
  console.log("Role:", admin.role);
  console.log("=================================");

  // =========================================================
  // PRODUCTS
  // =========================================================

  console.log("");
  console.log("=================================");
  console.log("SEEDING KLICL PRODUCTS");
  console.log("=================================");

  for (const product of products) {
    const savedProduct = await prisma.product.upsert({
      where: {
        sku: product.sku,
      },
      update: {
        name: product.name,
        category: product.category,
        brand: product.brand,
        shortDescription: product.shortDescription,
        description: product.description,
        sizes: product.sizes,
        colors: product.colors,
        price: product.price,
        image: product.image,
        stockQuantity: 0,
        minimumOrderQuantity: 1,
        customizationAvailable: false,
        isActive: true,
      },
      create: {
        name: product.name,
        sku: product.sku,
        category: product.category,
        brand: product.brand,
        shortDescription: product.shortDescription,
        description: product.description,
        sizes: product.sizes,
        colors: product.colors,
        price: product.price,
        stockQuantity: 0,
        minimumOrderQuantity: 1,
        customizationAvailable: false,
        image: product.image,
        isActive: true,
      },
    });

    console.log(
      `✓ ${savedProduct.id} | ${savedProduct.sku} | ${savedProduct.name}`
    );
  }

  console.log("");
  console.log("=================================");
  console.log(`PRODUCTS SEEDED: ${products.length}`);
  console.log("=================================");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });