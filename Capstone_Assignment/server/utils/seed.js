require('dotenv').config();
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Address = require('../models/Address');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Cart = require('../models/Cart');
const Wishlist = require('../models/Wishlist');
const Order = require('../models/Order');
const Review = require('../models/Review');

const seedImageDir = path.join(__dirname, '..', 'uploads', 'seed');

const resolveProductImages = (slugBase) => {
  const images = [];
  const primary = `${slugBase}-1.jpg`;
  const secondary = `${slugBase}-2.jpg`;

  if (fs.existsSync(path.join(seedImageDir, primary))) {
    images.push(`/uploads/seed/${primary}`);
  }
  if (fs.existsSync(path.join(seedImageDir, secondary))) {
    images.push(`/uploads/seed/${secondary}`);
  }
  if (images.length === 0) {
    images.push('/uploads/seed/hero-showcase.jpg');
  }
  return images;
};

const categoriesData = [
  {
    name: 'Electronics',
    slug: 'electronics',
    description: 'Headphones, mechanical keyboards, smartwatches, and wireless speakers.',
  },
  {
    name: 'Fashion & Apparel',
    slug: 'fashion-apparel',
    description: 'Heavyweight cotton hoodies, overshirts, knitwear, and running shoes.',
  },
  {
    name: 'Home & Living',
    slug: 'home-living',
    description: 'Desk lamps, stoneware mugs, wooden organizers, and ceramics.',
  },
  {
    name: 'Sports & Fitness',
    slug: 'sports-fitness',
    description: 'Yoga mats, dumbbells, insulated water bottles, and weight kits.',
  },
  {
    name: 'Accessories',
    slug: 'accessories',
    description: 'Laptop backpacks, sunglasses, leather wallets, and everyday bags.',
  },
  {
    name: 'Books & Stationery',
    slug: 'books-stationery',
    description: 'Technical books, dotted notebooks, brass pens, and desk mats.',
  },
];

const productsCatalog = [
  // Electronics (4)
  {
    slugBase: 'aurastudio-anc-headphones',
    categorySlug: 'electronics',
    name: 'AuraStudio Wireless ANC Headphones',
    description:
      'Over-ear wireless headphones with hybrid active noise cancellation, 40mm drivers, Bluetooth 5.3 multipoint pairing, and memory foam ear cushions.',
    price: 4999,
    stock: 24,
    variants: [
      { size: 'Standard', color: 'Obsidian & Rose Gold' },
      { size: 'Standard', color: 'Matte Graphite' },
    ],
  },
  {
    slugBase: 'keycraft-75-mechanical-keyboard',
    categorySlug: 'electronics',
    name: 'KeyCraft 75% Mechanical Keyboard',
    description:
      'Compact 75% mechanical keyboard with hot-swappable tactile switches, double-shot PBT keycaps, gasket mount construction, and USB-C or wireless mode.',
    price: 6499,
    stock: 15,
    variants: [
      { size: 'Tactile Switch', color: 'Charcoal & Burgundy' },
      { size: 'Linear Switch', color: 'Obsidian Matte' },
    ],
  },
  {
    slugBase: 'pulsefit-amoled-smartwatch',
    categorySlug: 'electronics',
    name: 'PulseFit AMOLED Smartwatch',
    description:
      'AMOLED fitness watch with dual-band GPS, continuous heart-rate and sleep tracking, up to 10-day battery life, and a woven sport band.',
    price: 7999,
    stock: 4,
    variants: [
      { size: '44mm', color: 'Champagne Rose' },
      { size: '40mm', color: 'Obsidian Black' },
    ],
  },
  {
    slugBase: 'soundsphere-bluetooth-speaker',
    categorySlug: 'electronics',
    name: 'SoundSphere Studio Bluetooth Speaker',
    description:
      'Compact wireless desktop speaker with balanced bass output and up to 18 hours of playback per USB-C charge.',
    price: 2799,
    stock: 30,
    variants: [
      { size: 'Standard', color: 'Chalk White' },
      { size: 'Standard', color: 'Matte Charcoal' },
    ],
  },

  // Fashion & Apparel (4)
  {
    slugBase: 'nordic-oversized-hoodie',
    categorySlug: 'fashion-apparel',
    name: 'Nordic Heavyweight Oversized Hoodie',
    description:
      'Relaxed-fit pullover hoodie made from 420 GSM combed cotton fleece with a double-lined hood, dropped shoulders, and ribbed cuffs.',
    price: 1899,
    stock: 35,
    variants: [
      { size: 'M', color: 'Ash Grey' },
      { size: 'L', color: 'Ash Grey' },
      { size: 'M', color: 'Deep Burgundy' },
      { size: 'L', color: 'Espresso' },
    ],
  },
  {
    slugBase: 'aerostride-running-sneakers',
    categorySlug: 'fashion-apparel',
    name: 'AeroStride Sculptural Running Sneakers',
    description:
      'Lightweight road running shoes with a breathable knit upper, foam midsole cushioning, and durable rubber outsole.',
    price: 3499,
    stock: 18,
    variants: [
      { size: 'UK 8', color: 'Pearl & Obsidian' },
      { size: 'UK 9', color: 'Pearl & Obsidian' },
      { size: 'UK 10', color: 'Jet Black' },
    ],
  },
  {
    slugBase: 'selvedge-classic-denim-jacket',
    categorySlug: 'fashion-apparel',
    name: 'Crimson Check Heavyweight Overshirt',
    description:
      'Brushed heavyweight twill overshirt in crimson and charcoal check with button closures and a curved hem.',
    price: 2999,
    stock: 3,
    variants: [
      { size: 'M', color: 'Crimson Check' },
      { size: 'L', color: 'Crimson Check' },
      { size: 'XL', color: 'Charcoal Check' },
    ],
  },
  {
    slugBase: 'merino-everyday-crewneck',
    categorySlug: 'fashion-apparel',
    name: 'Merino Knit Everyday Crewneck',
    description:
      'Breathable fine-knit merino wool crewneck sweater suitable for layering in cool office or outdoor weather.',
    price: 2299,
    stock: 22,
    variants: [
      { size: 'S', color: 'Heather Grey' },
      { size: 'M', color: 'Charcoal Marl' },
      { size: 'L', color: 'Crimson Wine' },
    ],
  },

  // Home & Living (4)
  {
    slugBase: 'lumina-minimalist-desk-lamp',
    categorySlug: 'home-living',
    name: 'Lumina Minimalist LED Desk Lamp',
    description:
      'Brushed brass and matte black LED desk lamp with touch dimming, warm light diffuser, and weighted metal base.',
    price: 1599,
    stock: 28,
    variants: [
      { size: 'Standard', color: 'Brushed Brass & Black' },
      { size: 'Standard', color: 'Matte Ivory' },
    ],
  },
  {
    slugBase: 'artisan-stoneware-mug-set',
    categorySlug: 'home-living',
    name: 'Artisan Espresso Stoneware Mug Set',
    description:
      'Pair of glazed stoneware mugs with a dark outer finish and white interior, built for daily coffee or tea.',
    price: 1199,
    stock: 40,
    variants: [
      { size: '320ml Pair', color: 'Espresso Wine' },
      { size: '320ml Pair', color: 'Ivory Cream' },
    ],
  },
  {
    slugBase: 'nordic-walnut-desk-organizer',
    categorySlug: 'home-living',
    name: 'Nordic Walnut Desk Valet Organizer',
    description:
      'Solid dark walnut desk tray with separate slots for pens, phone, keys, and small accessories.',
    price: 1399,
    stock: 19,
    variants: [
      { size: 'Standard', color: 'Dark Walnut' },
      { size: 'Standard', color: 'Smoked Oak' },
    ],
  },
  {
    slugBase: 'terra-ceramic-planter-trio',
    categorySlug: 'home-living',
    name: 'Terra Sculptural Ceramic Vessel',
    description:
      'Glazed high-neck ceramic vase made for shelves, side tables, and dried botanical arrangements.',
    price: 999,
    stock: 0, // out-of-stock test item
    variants: [
      { size: 'Medium', color: 'Smoked Charcoal' },
      { size: 'Tall', color: 'Chalk White' },
    ],
  },

  // Sports & Fitness (4)
  {
    slugBase: 'grippro-cork-yoga-mat',
    categorySlug: 'sports-fitness',
    name: 'GripPro 6mm Cork & Charcoal Yoga Mat',
    description:
      '6mm natural rubber base with textured cork surface and carry strap for stable grip during floor workouts.',
    price: 1499,
    stock: 26,
    variants: [
      { size: '183 x 66 cm', color: 'Natural Cork & Charcoal' },
      { size: '183 x 66 cm', color: 'Obsidian Matte' },
    ],
  },
  {
    slugBase: 'hexcore-dumbbell-pair',
    categorySlug: 'sports-fitness',
    name: 'HexCore Cast Iron Dumbbell Pair (2x5kg)',
    description:
      'Pair of 5kg hex rubber-coated cast-iron dumbbells with knurled steel handles for home strength workouts.',
    price: 4299,
    stock: 8,
    variants: [
      { size: '2 x 5kg Pair', color: 'Matte Black' },
      { size: '2 x 7.5kg Pair', color: 'Matte Black' },
    ],
  },
  {
    slugBase: 'hydrovibe-insulated-flask',
    categorySlug: 'sports-fitness',
    name: 'HydroVibe Matte Aluminium Travel Vessel',
    description:
      'Double-wall insulated bottle in matte black finish that keeps drinks cold for up to 24 hours or hot on the go.',
    price: 899,
    stock: 55,
    variants: [
      { size: '500ml', color: 'Matte Black' },
      { size: '750ml', color: 'Brushed Steel' },
    ],
  },
  {
    slugBase: 'velocity-jump-rope-kit',
    categorySlug: 'sports-fitness',
    name: 'Velocity Olympic Weight Plate Kit',
    description:
      'Rubberized Olympic weight plates with a steel sleeve for home barbell training.',
    price: 3749,
    stock: 32,
    variants: [{ size: '20kg Starter Kit', color: 'Matte Obsidian' }],
  },

  // Accessories (4)
  {
    slugBase: 'nomad-laptop-backpack-22l',
    categorySlug: 'accessories',
    name: 'Nomad Weatherproof Laptop Backpack 22L',
    description:
      '22L commuter backpack in water-resistant matte nylon with a padded 16-inch laptop sleeve, luggage pass-through, and hidden back pocket.',
    price: 2599,
    stock: 14,
    variants: [
      { size: '22L', color: 'Jet Black' },
      { size: '22L', color: 'Deep Plum' },
    ],
  },
  {
    slugBase: 'solstice-polarized-sunglasses',
    categorySlug: 'accessories',
    name: 'Solstice Polarized Aviator Sunglasses',
    description:
      'Lightweight titanium-frame aviator sunglasses with polarized UV400 lenses and a protective leather case.',
    price: 1699,
    stock: 21,
    variants: [
      { size: 'One Size', color: 'Brushed Gold' },
      { size: 'One Size', color: 'Gunmetal' },
    ],
  },
  {
    slugBase: 'heritage-leather-bifold-wallet',
    categorySlug: 'accessories',
    name: 'Heritage Full-Grain Leather Bifold Wallet',
    description:
      'Slim bifold wallet stitched from vegetable-tanned full-grain leather with 6 card slots, note pocket, and RFID lining.',
    price: 1299,
    stock: 4,
    variants: [
      { size: 'Slim Bifold', color: 'Espresso Brown' },
      { size: 'Slim Bifold', color: 'Obsidian Black' },
    ],
  },
  {
    slugBase: 'canvas-everyday-tote-bag',
    categorySlug: 'accessories',
    name: 'Atelier Structured Leather Carryall',
    description:
      'Pebbled leather tote bag with brass hardware, exterior zip pocket, and reinforced shoulder handles.',
    price: 2699,
    stock: 45,
    variants: [
      { size: '15L', color: 'Cognac Tan' },
      { size: '15L', color: 'Burgundy Wine' },
    ],
  },

  // Books & Stationery (4)
  {
    slugBase: 'system-design-engineering-handbook',
    categorySlug: 'books-stationery',
    name: 'Clean Architecture & System Design Handbook',
    description:
      'Hardcover software engineering reference covering REST API design, database indexing, caching, and distributed systems.',
    price: 799,
    stock: 50,
    variants: [
      { size: 'Hardcover', color: 'Obsidian & Burgundy' },
      { size: 'Paperback', color: 'Matte Black' },
    ],
  },
  {
    slugBase: 'dotted-hardcover-bullet-journal',
    categorySlug: 'books-stationery',
    name: 'Dotted Hardcover Studio Journal (A5)',
    description:
      'Thread-bound A5 lay-flat notebook with 120 GSM ivory dotted paper, ribbon bookmark, and back folder pocket.',
    price: 449,
    stock: 65,
    variants: [
      { size: 'A5', color: 'Burgundy Linen' },
      { size: 'A5', color: 'Charcoal' },
    ],
  },
  {
    slugBase: 'precision-brass-fountain-pen',
    categorySlug: 'books-stationery',
    name: 'Precision Solid Brass Fountain Pen',
    description:
      'Machined solid-brass pocket fountain pen with a fine stainless nib and refillable ink converter.',
    price: 1149,
    stock: 16,
    variants: [{ size: 'Fine Nib (0.5mm)', color: 'Brushed Brass' }],
  },
  {
    slugBase: 'wool-felt-wide-desk-mat',
    categorySlug: 'books-stationery',
    name: 'Studio Minimalist Wide Desk Mat (90x40cm)',
    description:
      'Wide wool-blend desk mat with stitched edges and non-slip backing for keyboard and mouse setups.',
    price: 949,
    stock: 29,
    variants: [
      { size: '90 x 40 cm', color: 'Dark Charcoal' },
      { size: '90 x 40 cm', color: 'Heather Grey' },
    ],
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();

    console.log('Clearing existing database records...');
    await Promise.all([
      User.deleteMany({}),
      Address.deleteMany({}),
      Category.deleteMany({}),
      Product.deleteMany({}),
      Cart.deleteMany({}),
      Wishlist.deleteMany({}),
      Order.deleteMany({}),
      Review.deleteMany({}),
    ]);

    const salt = await bcrypt.genSalt(10);
    const [adminHash, customerHash] = await Promise.all([
      bcrypt.hash('Admin@123', salt),
      bcrypt.hash('Customer@123', salt),
    ]);

    const adminUser = await User.create({
      name: 'AuraCart Admin',
      email: 'admin@auracart.com',
      passwordHash: adminHash,
      role: 'admin',
    });

    const customerUser = await User.create({
      name: 'Riya Sharma',
      email: 'customer@auracart.com',
      passwordHash: customerHash,
      role: 'customer',
    });

    const defaultAddress = await Address.create({
      userId: customerUser._id,
      fullName: 'Riya Sharma',
      phone: '+91 9876543210',
      line1: '42 Indiranagar 100ft Road',
      line2: 'Near Metro Station, 3rd Floor',
      city: 'Bengaluru',
      state: 'Karnataka',
      pincode: '560038',
      isDefault: true,
    });

    await Address.create({
      userId: customerUser._id,
      fullName: 'Riya Sharma (Studio)',
      phone: '+91 9876543210',
      line1: 'Design District Tower B, Floor 6',
      line2: 'Outer Ring Road, Bellandur',
      city: 'Bengaluru',
      state: 'Karnataka',
      pincode: '560103',
      isDefault: false,
    });

    const createdCategories = await Category.insertMany(categoriesData);
    const categoryMap = new Map(createdCategories.map((c) => [c.slug, c]));

    const productsToInsert = productsCatalog.map((item) => {
      const cat = categoryMap.get(item.categorySlug);
      return {
        name: item.name,
        description: item.description,
        price: item.price,
        images: resolveProductImages(item.slugBase),
        categoryId: cat._id,
        stock: item.stock,
        variants: item.variants,
        status: 'active',
      };
    });

    const createdProducts = await Product.insertMany(productsToInsert);

    const reviewSamples = [
      {
        userId: customerUser._id,
        productId: createdProducts[0]._id,
        rating: 5,
        comment: 'Clear sound quality and the rose-gold finish looks great.',
      },
      {
        userId: adminUser._id,
        productId: createdProducts[0]._id,
        rating: 4,
        comment: 'Comfortable headband for long work sessions and reliable battery life.',
      },
      {
        userId: customerUser._id,
        productId: createdProducts[1]._id,
        rating: 5,
        comment: 'Solid typing feel and switching between wired and wireless is quick.',
      },
      {
        userId: customerUser._id,
        productId: createdProducts[4]._id,
        rating: 5,
        comment: 'Heavyweight cotton fleece holds its shape well after washing.',
      },
    ];

    await Review.insertMany(reviewSamples);
    await Product.findByIdAndUpdate(createdProducts[0]._id, { averageRating: 4.5, numReviews: 2 });
    await Product.findByIdAndUpdate(createdProducts[1]._id, { averageRating: 5, numReviews: 1 });
    await Product.findByIdAndUpdate(createdProducts[4]._id, { averageRating: 5, numReviews: 1 });

    const p1 = createdProducts[0];
    const p2 = createdProducts[4];
    const p3 = createdProducts[8];

    await Order.create({
      userId: customerUser._id,
      addressSnapshot: {
        fullName: defaultAddress.fullName,
        phone: defaultAddress.phone,
        line1: defaultAddress.line1,
        line2: defaultAddress.line2,
        city: defaultAddress.city,
        state: defaultAddress.state,
        pincode: defaultAddress.pincode,
      },
      itemsSnapshot: [
        {
          productId: p1._id,
          name: p1.name,
          image: p1.images[0],
          price: p1.price,
          quantity: 1,
          variant: { size: 'Standard', color: 'Obsidian & Rose Gold' },
        },
      ],
      totals: { subtotal: 4999, shipping: 0, tax: 500, total: 5499 },
      paymentStatus: 'paid',
      paymentDetails: {
        mode: 'TEST_PAYMENT',
        transactionId: 'TEST_TXN_901245',
        paidAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      },
      orderStatus: 'Delivered',
      statusHistory: [
        { status: 'Placed', note: 'Order placed via Test Payment', updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) },
        { status: 'Confirmed', note: 'Order verified by studio warehouse', updatedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000) },
        { status: 'Shipped', note: 'Dispatched via Express Courier', updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) },
        { status: 'Delivered', note: 'Delivered to recipient', updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) },
      ],
      createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    });

    await Order.create({
      userId: customerUser._id,
      addressSnapshot: {
        fullName: defaultAddress.fullName,
        phone: defaultAddress.phone,
        line1: defaultAddress.line1,
        line2: defaultAddress.line2,
        city: defaultAddress.city,
        state: defaultAddress.state,
        pincode: defaultAddress.pincode,
      },
      itemsSnapshot: [
        {
          productId: p2._id,
          name: p2.name,
          image: p2.images[0],
          price: p2.price,
          quantity: 1,
          variant: { size: 'M', color: 'Ash Grey' },
        },
        {
          productId: p3._id,
          name: p3.name,
          image: p3.images[0],
          price: p3.price,
          quantity: 1,
          variant: { size: 'Standard', color: 'Brushed Brass & Black' },
        },
      ],
      totals: { subtotal: 3498, shipping: 0, tax: 350, total: 3848 },
      paymentStatus: 'paid',
      paymentDetails: {
        mode: 'TEST_PAYMENT',
        transactionId: 'TEST_TXN_904881',
        paidAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
      },
      orderStatus: 'Confirmed',
      statusHistory: [
        { status: 'Placed', note: 'Order placed via Test Payment', updatedAt: new Date(Date.now() - 12 * 60 * 60 * 1000) },
        { status: 'Confirmed', note: 'Packing in progress', updatedAt: new Date(Date.now() - 6 * 60 * 60 * 1000) },
      ],
      createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
    });

    await Cart.create({
      userId: customerUser._id,
      items: [
        {
          productId: createdProducts[21]._id,
          quantity: 1,
          variant: { size: 'A5', color: 'Burgundy Linen' },
        },
      ],
    });

    await Wishlist.create({
      userId: customerUser._id,
      productIds: [createdProducts[1]._id, createdProducts[16]._id],
    });

    console.log('Seed complete.');
    console.log(`- Categories: ${createdCategories.length}`);
    console.log(`- Products: ${createdProducts.length}`);

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
};

seedDatabase();
