// Seeds the Firestore `products` collection (replaces any existing products).
// Run with: npm run seed
const { db } = require('./firebase');

// Product data
const products = [
  {
    id: 1,
    name: 'Neon Coffee Mug',
    image: '/Imagess/merch1.jpg',
    brand: 'Extra Hours',
    description: 'A coffee mug that lights up in neon colors while you sip your coffee.',
    price: 1040,
    type: 'mug',
    featured: true,
  },
  {
    id: 2,
    name: 'Cyberpunk Thermos Mug',
    image: '/Imagess/merch2.jpg',
    brand: 'Extra Hours',
    description: 'An insulated thermos mug with a sleek design, perfect for keeping your drinks cold or hot.',
    price: 2600,
    type: 'mug',
    featured: false,
  },
  {
    id: 3,
    name: 'Cyberpunk Notebook',
    image: '/Imagess/merch3.png',
    brand: 'Extra Hours',
    description: 'A futuristic notebook to keep records of your past for the future.',
    price: 280,
    type: 'notebook',
    featured: true,
  },
  {
    id: 4,
    name: 'Holographic Notebook',
    image: '/Imagess/merch4.jpg',
    brand: 'Extra Hours',
    description: 'A holographic notebook that captures the essence of cyberpunk design.',
    price: 410,
    type: 'notebook',
    featured: false,
  },
  {
    id: 5,
    name: 'Rancid Nation x Extra Hours Shark Tank Graphic Tee',
    image: '/Imagess/merch5.jpg',
    brand: 'Extra Hours, Rancid Nation',
    description: 'First ever collab of Rancid Nation and Extra Hours.',
    price: 1300,
    type: 'graphic tee',
    featured: false,
  },
  {
    id: 6,
    name: 'Retro Graphic Tee',
    image: '/Imagess/merch6.jpg',
    brand: 'Extra Hours',
    description: 'A retro-styled graphic tee that celebrates vintage designs.',
    price: 1300,
    type: 'graphic tee',
    featured: true,
  },
  {
    id: 7,
    name: 'Cyberpunk Stainless Steel Tumbler',
    image: '/Imagess/merch7.jpg',
    brand: 'Extra Hours',
    description: 'A sleek stainless steel tumbler that shines with every movement, ideal for carrying your essentials.',
    price: 2340,
    type: 'tumbler',
    featured: true,
  },
  {
    id: 8,
    name: 'Cyberpunk Travel Mug',
    image: '/Imagess/merch8.jpg',
    brand: 'Extra Hours',
    description: 'A stylish travel mug designed for coffee lovers on the go.',
    price: 1560,
    type: 'mug',
    featured: true,
  },
  {
    id: 9,
    name: 'Cyberpunk City Tote Bag',
    image: '/Imagess/merch9.jpg',
    brand: 'Extra Hours',
    description: 'A stylish holographic tote bag perfect for carrying your essentials while adding a touch of cyberpunk flair.',
    price: 1300,
    type: 'tote bag',
    featured: true,
  },
  {
    id: 10,
    name: 'Cyberpunk Weekend Bag',
    image: '/Imagess/merch10.jpg',
    brand: 'Extra Hours',
    description: 'A durable weekend bag designed for short trips with a cyberpunk aesthetic.',
    price: 1300,
    type: 'tote bag',
    featured: true,
  },
  {
    id: 11,
    name: 'Cyber Graphic Sweater',
    image: '/Imagess/merch11.jpg',
    brand: 'Extra Hours',
    description: 'A black and white sweater featuring bold digital patterns in a loose, futuristic design.',
    price: 1300,
    type: 'graphic tee',
    featured: false,
  },
  {
    id: 12,
    name: 'OniCyborg Graphic Tee',
    image: '/Imagess/merch12.jpg',
    brand: 'Extra Hours',
    description: 'The OniCyborg tee blends bold black and red oni cybernetic designs.',
    price: 1300,
    type: 'graphic tee',
    featured: false,
  },
];

// Seed function
const seedProducts = async () => {
  const collection = db.collection('products');
  const writer = db.bulkWriter();

  const existing = await collection.get();
  existing.docs.forEach((doc) => writer.delete(doc.ref));
  await writer.flush();
  console.log(`Existing products cleared (${existing.size})`);

  products.forEach(({ id, ...product }) => {
    writer.set(collection.doc(String(id)), { ...product, images: [product.image] });
  });
  await writer.close();
  console.log(`Products seeded successfully (${products.length})`);
};

seedProducts().catch((err) => {
  console.error('Error seeding products:', err);
  process.exitCode = 1;
});
