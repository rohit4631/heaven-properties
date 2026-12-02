const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Hevan Property real database...');

  // 1. Website Settings
  await prisma.websiteSetting.upsert({
    where: { id: 'default' },
    update: {},
    create: {
      id: 'default',
      companyName: 'Hevan Property',
      tagline: "Find a Place You'll Love to Call Home",
      logoUrl: '/logo.svg',
      phone: '+91 98200 12345',
      whatsappNumber: '+91 98200 12345',
      email: 'concierge@hevanproperty.com',
      address: 'Tower 4, Level 18, One World Center, Lower Parel, Mumbai, Maharashtra 400013',
      currency: 'INR',
      currencySymbol: '₹',
      facebookUrl: 'https://facebook.com/hevanproperty',
      instagramUrl: 'https://instagram.com/hevanproperty',
      linkedinUrl: 'https://linkedin.com/company/hevanproperty',
      twitterUrl: 'https://twitter.com/hevanproperty',
      metaTitle: 'Hevan Property | Luxury Real Estate & Management Platform',
      metaDesc: 'Discover premier residential, luxury, and commercial properties across India with verified listings, 3D tours, and trusted advisors.'
    }
  });

  // 2. Admin User
  const passwordHash = await bcrypt.hash('admin123', 10);
  await prisma.adminUser.upsert({
    where: { email: 'admin@hevanproperty.com' },
    update: { passwordHash },
    create: {
      name: 'Aditya Singhania',
      email: 'admin@hevanproperty.com',
      phone: '+91 98200 12345',
      passwordHash,
      role: 'superadmin',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'
    }
  });

  // 3. Demo User
  const demoUser = await prisma.user.upsert({
    where: { phone: '+91 9876543210' },
    update: {},
    create: {
      phone: '+91 9876543210',
      fullName: 'Vikram Malhotra',
      email: 'vikram.malhotra@example.com',
      role: 'user',
      isVerified: true,
      profile: {
        create: {
          city: 'Mumbai',
          preferredLocation: 'Worli & Bandra West',
          avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
          bio: 'Looking for luxury 3 & 4 BHK properties for personal residence and commercial assets.'
        }
      }
    }
  });

  // 4. Locations
  const locationsData = [
    {
      name: 'Worli, Mumbai',
      city: 'Mumbai',
      state: 'Maharashtra',
      image: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=800&q=80',
      isPopular: true
    },
    {
      name: 'Bandra West, Mumbai',
      city: 'Mumbai',
      state: 'Maharashtra',
      image: 'https://images.unsplash.com/photo-1567157577867-05ccb1388e66?auto=format&fit=crop&w=800&q=80',
      isPopular: true
    },
    {
      name: 'Juhu, Mumbai',
      city: 'Mumbai',
      state: 'Maharashtra',
      image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80',
      isPopular: true
    },
    {
      name: 'Whitefield, Bengaluru',
      city: 'Bengaluru',
      state: 'Karnataka',
      image: 'https://images.unsplash.com/photo-1596178065887-1198b6148b2b?auto=format&fit=crop&w=800&q=80',
      isPopular: true
    },
    {
      name: 'Jubilee Hills, Hyderabad',
      city: 'Hyderabad',
      state: 'Telangana',
      image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80',
      isPopular: true
    },
    {
      name: 'DLF Phase 5, Gurgaon',
      city: 'Gurgaon',
      state: 'Haryana',
      image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80',
      isPopular: true
    }
  ];

  const locationsMap = {};
  for (const loc of locationsData) {
    const created = await prisma.location.upsert({
      where: { name: loc.name },
      update: loc,
      create: loc
    });
    locationsMap[loc.name] = created.id;
  }

  // 5. Property Categories
  const categoriesData = [
    { name: 'Luxury Apartment', slug: 'luxury-apartment', type: 'residential', icon: 'Building2', image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80' },
    { name: 'Sky Villa & Penthouse', slug: 'sky-villa-penthouse', type: 'luxury', icon: 'Crown', image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80' },
    { name: 'Gated Villa Estate', slug: 'gated-villa-estate', type: 'residential', icon: 'Home', image: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=800&q=80' },
    { name: 'Grade-A Commercial Office', slug: 'commercial-office', type: 'commercial', icon: 'Briefcase', image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80' },
    { name: 'High-Street Retail & Showroom', slug: 'retail-showroom', type: 'commercial', icon: 'Store', image: 'https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?auto=format&fit=crop&w=800&q=80' },
    { name: 'Co-Working & Managed Space', slug: 'co-working', type: 'commercial', icon: 'Layers', image: 'https://images.unsplash.com/photo-1527192491265-7e15c55b1ed2?auto=format&fit=crop&w=800&q=80' }
  ];

  const categoriesMap = {};
  for (const cat of categoriesData) {
    const created = await prisma.propertyCategory.upsert({
      where: { slug: cat.slug },
      update: cat,
      create: cat
    });
    categoriesMap[cat.slug] = created.id;
  }

  // 6. Amenities
  const amenitiesList = [
    'Infinity Swimming Pool',
    'State-of-the-Art Fitness Center',
    'Private Balcony with Sea View',
    'Italian Marble Flooring',
    'Home Automation & Smart Access',
    '24/7 Multi-Tier Concierge & Security',
    'EV Fast Charging Stations',
    'High-Speed Private Elevators',
    'Designer Landscaped Gardens',
    'Clubhouse & Banquet Hall',
    'Covered Podium Parking',
    '100% DG Power Backup'
  ];

  const amenitiesMap = {};
  for (const name of amenitiesList) {
    const created = await prisma.amenity.upsert({
      where: { name },
      update: {},
      create: { name }
    });
    amenitiesMap[name] = created.id;
  }

  // 7. Agents
  const agentsData = [
    {
      name: 'Rohan Deshmukh',
      company: 'Hevan Property Advisory',
      phone: '+91 98201 55443',
      email: 'rohan.deshmukh@hevanproperty.com',
      avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80',
      experience: 12,
      specialization: 'Luxury Seafront Estates & Penthouses',
      location: 'Worli & South Mumbai',
      bio: 'Rohan has closed over ₹450 Cr in marquee residential transactions across South Mumbai and Bandra over 12+ years of prime advisory.',
      rating: 4.95,
      reviewCount: 48,
      isVerified: true
    },
    {
      name: 'Ananya Mehra',
      company: 'Hevan Commercial Partners',
      phone: '+91 98110 99887',
      email: 'ananya.mehra@hevanproperty.com',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
      experience: 9,
      specialization: 'Commercial Grade-A Leasing & Offices',
      location: 'BKC, Lower Parel & Gurugram',
      bio: 'Specialist in multinational HQ relocations, tech park acquisitions, and high-yield commercial real estate investments.',
      rating: 4.9,
      reviewCount: 36,
      isVerified: true
    },
    {
      name: 'Kabir Varma',
      company: 'Hevan Prime Bangalore',
      phone: '+91 99001 77665',
      email: 'kabir.varma@hevanproperty.com',
      avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=400&q=80',
      experience: 7,
      specialization: 'Gated Luxury Villas & Tech Corridor Living',
      location: 'Whitefield & Indiranagar, Bengaluru',
      bio: 'Advising tech entrepreneurs, founders, and CXOs on premier gated communities and golf villas across Bengaluru.',
      rating: 4.88,
      reviewCount: 29,
      isVerified: true
    }
  ];

  const agentIds = [];
  for (const agent of agentsData) {
    const created = await prisma.agent.upsert({
      where: { email: agent.email },
      update: agent,
      create: agent
    });
    agentIds.push(created.id);
  }

  // 8. Properties
  const propertiesData = [
    {
      title: 'The Sky Crest Signature Residence',
      slug: 'the-sky-crest-signature-residence-worli',
      description: 'An architectural triumph in the prestigious skyline of Worli. Offering breathtaking, unobstructed Arabian Sea panoramas, direct private elevator access, double-height living spaces, imported Italian Statuario marble, and world-class luxury amenities curated for discerning connoisseurs.',
      purpose: 'sale',
      price: 185000000,
      priceDisplay: '₹18.50 Cr',
      propertyType: 'Penthouse',
      categoryId: categoriesMap['sky-villa-penthouse'],
      city: 'Mumbai',
      locality: 'Worli',
      fullAddress: 'Sea Breeze Blvd, Worli Sea Face, Mumbai, Maharashtra 400018',
      latitude: 19.0178,
      longitude: 72.8170,
      locationId: locationsMap['Worli, Mumbai'],
      bedrooms: 4,
      bathrooms: 5,
      balconies: 3,
      carpetArea: 4200,
      builtUpArea: 5400,
      furnishing: 'Fully-Furnished',
      propertyAge: 'New Construction',
      floorNumber: 38,
      totalFloors: 42,
      possessionStatus: 'Ready to Move',
      isFeatured: true,
      isVerified: true,
      isLuxury: true,
      isCommercial: false,
      status: 'approved',
      viewsCount: 1420,
      agentId: agentIds[0],
      images: [
        'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1600573472591-ee6b68d14c68?auto=format&fit=crop&w=1200&q=80'
      ],
      amenities: [
        'Infinity Swimming Pool',
        'High-Speed Private Elevators',
        'Italian Marble Flooring',
        'Home Automation & Smart Access',
        '24/7 Multi-Tier Concierge & Security',
        'Covered Podium Parking'
      ]
    },
    {
      title: 'Ocean Breeze Serenade Luxury 3BHK',
      slug: 'ocean-breeze-serenade-luxury-bandra',
      description: 'Nestled in prime Bandra West off Carter Road, this bespoke 3 BHK home features expansive sundecks, gourmet German island kitchen, floor-to-ceiling glass fenestrations, and curated art niches in an ultra-private boutique residence.',
      purpose: 'sale',
      price: 89000000,
      priceDisplay: '₹8.90 Cr',
      propertyType: 'Apartment',
      categoryId: categoriesMap['luxury-apartment'],
      city: 'Mumbai',
      locality: 'Bandra West',
      fullAddress: 'Carter Road, Bandra West, Mumbai, Maharashtra 400050',
      latitude: 19.0657,
      longitude: 72.8273,
      locationId: locationsMap['Bandra West, Mumbai'],
      bedrooms: 3,
      bathrooms: 3,
      balconies: 2,
      carpetArea: 1950,
      builtUpArea: 2500,
      furnishing: 'Semi-Furnished',
      propertyAge: '0-1 years',
      floorNumber: 12,
      totalFloors: 16,
      possessionStatus: 'Ready to Move',
      isFeatured: true,
      isVerified: true,
      isLuxury: true,
      isCommercial: false,
      status: 'approved',
      viewsCount: 980,
      agentId: agentIds[0],
      images: [
        'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=80'
      ],
      amenities: [
        'Private Balcony with Sea View',
        'State-of-the-Art Fitness Center',
        'Italian Marble Flooring',
        'EV Fast Charging Stations',
        '100% DG Power Backup'
      ]
    },
    {
      title: 'Palm Haven Contemporary Villa',
      slug: 'palm-haven-contemporary-villa-juhu',
      description: 'An exclusive standalone tropical modern villa spanning 6,800 sq ft carpet in serene Juhu lanes. Private heated swimming pool, sprawling landscaped terrace lounge, personal spa room, elevator, and quarters for domestic staff.',
      purpose: 'sale',
      price: 320000000,
      priceDisplay: '₹32.00 Cr',
      propertyType: 'Villa',
      categoryId: categoriesMap['gated-villa-estate'],
      city: 'Mumbai',
      locality: 'Juhu',
      fullAddress: 'Gulmohar Cross Road 9, JVPD Scheme, Juhu, Mumbai, Maharashtra 400049',
      latitude: 19.1075,
      longitude: 72.8263,
      locationId: locationsMap['Juhu, Mumbai'],
      bedrooms: 5,
      bathrooms: 6,
      balconies: 4,
      carpetArea: 6800,
      builtUpArea: 8500,
      furnishing: 'Fully-Furnished',
      propertyAge: 'New Construction',
      floorNumber: 1,
      totalFloors: 3,
      possessionStatus: 'Ready to Move',
      isFeatured: true,
      isVerified: true,
      isLuxury: true,
      isCommercial: false,
      status: 'approved',
      viewsCount: 2150,
      agentId: agentIds[0],
      images: [
        'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80'
      ],
      amenities: [
        'Infinity Swimming Pool',
        'Designer Landscaped Gardens',
        'Home Automation & Smart Access',
        'State-of-the-Art Fitness Center',
        'High-Speed Private Elevators',
        '24/7 Multi-Tier Concierge & Security'
      ]
    },
    {
      title: 'Park View Luxury Residence for Lease',
      slug: 'park-view-luxury-residence-dlf-gurgaon',
      description: 'Exquisitely decorated 3 BHK residence overlooking Golf Course Road. Features bespoke designer furnishings, high-end Miele appliances, large wrap-around balcony, 2 car parking bays, and 5-star condominium club access.',
      purpose: 'rent',
      price: 185000,
      priceDisplay: '₹1.85 Lac / month',
      securityDeposit: 550000,
      availableFrom: new Date('2026-12-01'),
      preferredTenant: 'Family / Corporate Executives',
      propertyType: 'Apartment',
      categoryId: categoriesMap['luxury-apartment'],
      city: 'Gurgaon',
      locality: 'DLF Phase 5',
      fullAddress: 'The Magnolias Avenue, DLF Phase 5, Golf Course Road, Gurgaon 122009',
      latitude: 28.4595,
      longitude: 77.0945,
      locationId: locationsMap['DLF Phase 5, Gurgaon'],
      bedrooms: 3,
      bathrooms: 4,
      balconies: 2,
      carpetArea: 2800,
      builtUpArea: 3400,
      furnishing: 'Fully-Furnished',
      propertyAge: '2-3 years',
      floorNumber: 15,
      totalFloors: 28,
      possessionStatus: 'Ready to Move',
      isFeatured: false,
      isVerified: true,
      isLuxury: true,
      isCommercial: false,
      status: 'approved',
      viewsCount: 760,
      agentId: agentIds[1],
      images: [
        'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80'
      ],
      amenities: [
        'State-of-the-Art Fitness Center',
        'Clubhouse & Banquet Hall',
        'EV Fast Charging Stations',
        '100% DG Power Backup',
        'Covered Podium Parking'
      ]
    },
    {
      title: 'Green Oasis Garden Duplex for Rent',
      slug: 'green-oasis-garden-duplex-whitefield',
      description: 'Charming 4 BHK garden duplex in a premium gated tech enclave in Whitefield. Features private lawn, skylit double-height living room, timber deck, solar water heating, and club privileges.',
      purpose: 'rent',
      price: 120000,
      priceDisplay: '₹1.20 Lac / month',
      securityDeposit: 400000,
      availableFrom: new Date('2026-11-20'),
      preferredTenant: 'Any',
      propertyType: 'Villa',
      categoryId: categoriesMap['gated-villa-estate'],
      city: 'Bengaluru',
      locality: 'Whitefield',
      fullAddress: 'Palm Meadows Avenue, Whitefield, Bengaluru, Karnataka 560066',
      latitude: 12.9698,
      longitude: 77.7499,
      locationId: locationsMap['Whitefield, Bengaluru'],
      bedrooms: 4,
      bathrooms: 4,
      balconies: 2,
      carpetArea: 3200,
      builtUpArea: 3900,
      furnishing: 'Semi-Furnished',
      propertyAge: '1-2 years',
      floorNumber: 1,
      totalFloors: 2,
      possessionStatus: 'Ready to Move',
      isFeatured: false,
      isVerified: true,
      isLuxury: false,
      isCommercial: false,
      status: 'approved',
      viewsCount: 640,
      agentId: agentIds[2],
      images: [
        'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80'
      ],
      amenities: [
        'Designer Landscaped Gardens',
        'Clubhouse & Banquet Hall',
        'Infinity Swimming Pool',
        '24/7 Multi-Tier Concierge & Security'
      ]
    },
    {
      title: 'Grade-A Financial District Corporate Tower Floor',
      slug: 'grade-a-financial-district-corporate-tower-bkc',
      description: 'Prestigious full floor commercial office in Bandra Kurla Complex (BKC). LEED Platinum certified green building, 100-seater workstation floor, 6 executive cabins, board room with video conference facilities, cafeteria, and 12 reserved basement bays.',
      purpose: 'lease',
      price: 1650000,
      priceDisplay: '₹16.50 Lac / month',
      securityDeposit: 9900000,
      availableFrom: new Date('2026-11-15'),
      preferredTenant: 'MNC / Financial Institution / Tech Enterprise',
      propertyType: 'Office',
      categoryId: categoriesMap['commercial-office'],
      city: 'Mumbai',
      locality: 'Bandra Kurla Complex (BKC)',
      fullAddress: 'G Block, Bandra Kurla Complex, Bandra East, Mumbai, Maharashtra 400051',
      latitude: 19.0607,
      longitude: 72.8687,
      locationId: locationsMap['Bandra West, Mumbai'],
      bedrooms: 0,
      bathrooms: 6,
      balconies: 0,
      carpetArea: 7500,
      builtUpArea: 9500,
      furnishing: 'Fully-Furnished',
      propertyAge: 'New Construction',
      floorNumber: 8,
      totalFloors: 24,
      possessionStatus: 'Ready to Move',
      isFeatured: true,
      isVerified: true,
      isLuxury: false,
      isCommercial: true,
      status: 'approved',
      viewsCount: 1840,
      agentId: agentIds[1],
      images: [
        'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1527192491265-7e15c55b1ed2?auto=format&fit=crop&w=1200&q=80'
      ],
      amenities: [
        '100% DG Power Backup',
        'High-Speed Private Elevators',
        '24/7 Multi-Tier Concierge & Security',
        'Covered Podium Parking',
        'EV Fast Charging Stations'
      ]
    },
    {
      title: 'Flagship High-Street Retail Showroom',
      slug: 'flagship-high-street-retail-showroom-jubilee-hills',
      description: 'High visibility double-height glass frontage showroom on Road No. 36 Jubilee Hills. Prime commercial frontage ideal for luxury jewelry, fashion atelier, premium automobile, or flagship salon experience center.',
      purpose: 'lease',
      price: 850000,
      priceDisplay: '₹8.50 Lac / month',
      securityDeposit: 5000000,
      availableFrom: new Date('2026-12-01'),
      preferredTenant: 'Retail Brand / Premium Commercial',
      propertyType: 'Shop',
      categoryId: categoriesMap['retail-showroom'],
      city: 'Hyderabad',
      locality: 'Jubilee Hills',
      fullAddress: 'Road No. 36, Jubilee Hills, Hyderabad, Telangana 500033',
      latitude: 17.4319,
      longitude: 78.4073,
      locationId: locationsMap['Jubilee Hills, Hyderabad'],
      bedrooms: 0,
      bathrooms: 2,
      balconies: 0,
      carpetArea: 3800,
      builtUpArea: 4600,
      furnishing: 'Semi-Furnished',
      propertyAge: '0-1 years',
      floorNumber: 0,
      totalFloors: 4,
      possessionStatus: 'Ready to Move',
      isFeatured: false,
      isVerified: true,
      isLuxury: false,
      isCommercial: true,
      status: 'approved',
      viewsCount: 1120,
      agentId: agentIds[1],
      images: [
        'https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=80'
      ],
      amenities: [
        '100% DG Power Backup',
        'Covered Podium Parking',
        '24/7 Multi-Tier Concierge & Security'
      ]
    },
    {
      title: 'The Royal Estate Hillside Mansion',
      slug: 'the-royal-estate-hillside-mansion-jubilee-hills',
      description: 'Perched high in the serene enclave of Jubilee Hills, this regal 6-bedroom estate blends classical architecture with modern luxury. Complete with Italian stone exterior, temperature-controlled indoor pool, private cinema, wine cellar, and manicured lawns.',
      purpose: 'sale',
      price: 450000000,
      priceDisplay: '₹45.00 Cr',
      propertyType: 'Villa',
      categoryId: categoriesMap['gated-villa-estate'],
      city: 'Hyderabad',
      locality: 'Jubilee Hills',
      fullAddress: 'Road No. 10, Jubilee Hills Enclave, Hyderabad, Telangana 500033',
      latitude: 17.4334,
      longitude: 78.4112,
      locationId: locationsMap['Jubilee Hills, Hyderabad'],
      bedrooms: 6,
      bathrooms: 7,
      balconies: 5,
      carpetArea: 9500,
      builtUpArea: 12500,
      furnishing: 'Fully-Furnished',
      propertyAge: 'New Construction',
      floorNumber: 1,
      totalFloors: 3,
      possessionStatus: 'Ready to Move',
      isFeatured: true,
      isVerified: true,
      isLuxury: true,
      isCommercial: false,
      status: 'approved',
      viewsCount: 3200,
      agentId: agentIds[0],
      images: [
        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80'
      ],
      amenities: [
        'Infinity Swimming Pool',
        'Designer Landscaped Gardens',
        'Home Automation & Smart Access',
        'High-Speed Private Elevators',
        'Italian Marble Flooring',
        'State-of-the-Art Fitness Center'
      ]
    }
  ];

  for (const prop of propertiesData) {
    const { images, amenities, ...data } = prop;
    const property = await prisma.property.upsert({
      where: { slug: prop.slug },
      update: data,
      create: data
    });

    // Images
    await prisma.propertyImage.deleteMany({ where: { propertyId: property.id } });
    for (let i = 0; i < images.length; i++) {
      await prisma.propertyImage.create({
        data: {
          propertyId: property.id,
          url: images[i],
          isFeatured: i === 0,
          order: i
        }
      });
    }

    // Amenities
    await prisma.propertyAmenity.deleteMany({ where: { propertyId: property.id } });
    for (const amenName of amenities) {
      if (amenitiesMap[amenName]) {
        await prisma.propertyAmenity.create({
          data: {
            propertyId: property.id,
            amenityId: amenitiesMap[amenName]
          }
        });
      }
    }
  }

  // 9. Projects
  const projectsData = [
    {
      title: 'Lodha Altamount Marquee',
      slug: 'lodha-altamount-marquee',
      developerName: 'Lodha Luxury',
      tagline: 'Ultra-exclusive private residences on Billionaires Row',
      description: 'Standing gracefully on Altamount Road, this landmark tower is crafted by master architect Hadi Teherani. Each residence offers 360-degree views of the Arabian Sea and Mumbai harbour with tailored butler service and curated wellness facilities.',
      status: 'Ready to Move',
      priceRange: '₹40 Cr - 110 Cr',
      location: 'Altamount Road, South Mumbai',
      city: 'Mumbai',
      possessionDate: 'Ready for Fit-out',
      configurations: '4 & 5 BHK Custom Sky Mansions',
      totalUnits: 28,
      bannerImage: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80',
      featured: true
    },
    {
      title: 'Prestige Ocean Crest',
      slug: 'prestige-ocean-crest',
      developerName: 'Prestige Group',
      tagline: 'Seaside luxury integrated community',
      description: 'An iconic waterfront sanctuary offering sea-facing suites, private marina access, rooftop sky lounge, infinity cantilever pool, and direct access to coastal promenades.',
      status: 'Under Construction',
      priceRange: '₹4.5 Cr - 14.5 Cr',
      location: 'Marine Drive Extension, Worli',
      city: 'Mumbai',
      possessionDate: 'March 2027',
      configurations: '3, 4 BHK & Duplex Penthouses',
      totalUnits: 140,
      bannerImage: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80',
      featured: true
    },
    {
      title: 'Godrej Sky Reserve',
      slug: 'godrej-sky-reserve',
      developerName: 'Godrej Properties',
      tagline: 'Biophilic luxury residences amidst protected greens',
      description: 'Surrounded by 100 acres of lush reserve foliage, these sustainable smart homes feature private plunge pools, thermal-insulation facades, and a 50,000 sq ft world-class clubhouse.',
      status: 'Newly Launched',
      priceRange: '₹3.2 Cr - 7.8 Cr',
      location: 'Golf Course Extension, Gurgaon',
      city: 'Gurgaon',
      possessionDate: 'December 2027',
      configurations: '3 & 4 BHK Luxury Residences',
      totalUnits: 220,
      bannerImage: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
      featured: true
    }
  ];

  for (const proj of projectsData) {
    await prisma.project.upsert({
      where: { slug: proj.slug },
      update: proj,
      create: proj
    });
  }

  // 10. Blogs
  const blogCats = [
    { name: 'Market Insights', slug: 'market-insights' },
    { name: 'Luxury Living', slug: 'luxury-living' },
    { name: 'Investment Advisory', slug: 'investment-advisory' }
  ];

  const blogCatMap = {};
  for (const bc of blogCats) {
    const created = await prisma.blogCategory.upsert({
      where: { slug: bc.slug },
      update: bc,
      create: bc
    });
    blogCatMap[bc.slug] = created.id;
  }

  const blogsData = [
    {
      title: 'Why Mumbai & Bangalore Luxury Real Estate is Outperforming Global Metros',
      slug: 'mumbai-bangalore-luxury-real-estate-outperforming-global-metros',
      excerpt: 'HNIs and family offices are reallocating capital into trophy residential assets and prime commercial REIT assets with consistent 14%+ annual capital appreciation.',
      content: `The Indian prime residential sector has entered a golden super-cycle. Driven by robust macroeconomic fundamentals, surging entrepreneurial wealth, and strong repatriation of NRI capital from Silicon Valley and Dubai, demand for residences priced above ₹15 Crore has grown by 42% year-on-year.\n\nCities like Mumbai, Bengaluru, and Hyderabad are seeing record absorption of ultra-luxury penthouses and gated villas. Discerning buyers are no longer merely seeking square footage; they prioritize branded residences, biophilic design, concierge privileges, and multi-tier privacy protections.`,
      coverImage: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80',
      author: 'Aditya Singhania',
      readTime: '6 min read',
      isFeatured: true,
      categoryId: blogCatMap['market-insights'],
      tags: 'Luxury Real Estate, Market Trends, Wealth Advisory'
    },
    {
      title: 'The Art of Curating a Trophy Home: Architecture, Art & Acoustic Privacy',
      slug: 'the-art-of-curating-a-trophy-home',
      excerpt: 'Inside the architectural principles that define India’s most coveted high-altitude penthouses and hillside sanctuaries.',
      content: `A true trophy residence is a collector's masterpiece. From acoustic decoupling techniques that eliminate urban sound to museum-grade lighting that showcases contemporary art collections, architectural connoisseurs demand uncompromised craft.\n\nIn this feature, we speak with leading global architects who reveal how smart structural spans and carbon-neutral materials are shaping modern skyline estates.`,
      coverImage: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
      author: 'Hevan Editorial Team',
      readTime: '4 min read',
      isFeatured: false,
      categoryId: blogCatMap['luxury-living'],
      tags: 'Architecture, Interior Design, Penthouse Life'
    },
    {
      title: 'Commercial Real Estate vs Residential Yields: Navigating 2026 Asset Allocation',
      slug: 'commercial-real-estate-vs-residential-yields',
      excerpt: 'A comprehensive comparative analysis between Grade-A office pre-leases and premium residential rental yields across top metropolitan corridors.',
      content: `With Grade-A office vacancies in prime business districts like BKC Mumbai and Outer Ring Road Bengaluru remaining near multi-year lows, commercial real estate yields are hovering between 8.2% and 9.5%.\n\nMeanwhile, luxury residential rentals have witnessed a sharp spike as senior expatriates and startup leaders seek furnished short and long-term residences. We dissect how smart investors balance both asset classes for steady cash flow and exponential capital growth.`,
      coverImage: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80',
      author: 'Ananya Mehra',
      readTime: '5 min read',
      isFeatured: false,
      categoryId: blogCatMap['investment-advisory'],
      tags: 'Commercial Real Estate, ROI, Portfolio Strategy'
    }
  ];

  for (const b of blogsData) {
    await prisma.blog.upsert({
      where: { slug: b.slug },
      update: b,
      create: b
    });
  }

  // 11. Testimonials
  const testimonialsData = [
    {
      clientName: 'Sanjay & Sunita Singhal',
      role: 'Founders, Singhal Tech Ventures',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
      content: 'Hevan Property made our search for a sea-facing penthouse in Worli effortless. Their confidential advisory, impeccable legal due diligence, and white-glove visit scheduling are unmatched in India.',
      rating: 5,
      isFeatured: true
    },
    {
      clientName: 'Meera Nair',
      role: 'Managing Director, Horizon Capital',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
      content: 'We leased a 12,000 sq ft Grade-A commercial office space in BKC through Hevan Commercial Partners. Transparent negotiation, accurate floor plans, and rapid closure.',
      rating: 5,
      isFeatured: true
    },
    {
      clientName: 'Arjun Somani',
      role: 'Private Investor & NRI Homeowner',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
      content: 'Living in London, purchasing a luxury villa in Bangalore felt daunting until I engaged Hevan Property. The 3D tours, verified document trail, and dedicated concierge gave me 100% peace of mind.',
      rating: 5,
      isFeatured: true
    }
  ];

  for (const t of testimonialsData) {
    const existing = await prisma.testimonial.findFirst({ where: { clientName: t.clientName } });
    if (!existing) {
      await prisma.testimonial.create({ data: t });
    }
  }

  // 12. Banners
  const bannersData = [
    {
      title: "Find a Place You'll Love to Call Home",
      subtitle: "Discover exceptional properties, explore new opportunities, and find your perfect space.",
      imageUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1920&q=80',
      buttonText: 'Explore Exclusive Properties',
      buttonLink: '/buy',
      order: 1
    }
  ];

  for (const ban of bannersData) {
    const existing = await prisma.banner.findFirst({ where: { title: ban.title } });
    if (!existing) {
      await prisma.banner.create({ data: ban });
    }
  }

  // 13. Sample Enquiry and Appointment for demo
  const sampleProp = await prisma.property.findFirst();
  if (sampleProp) {
    await prisma.enquiry.create({
      data: {
        propertyId: sampleProp.id,
        userId: demoUser.id,
        name: 'Vikram Malhotra',
        phone: '+91 9876543210',
        email: 'vikram.malhotra@example.com',
        subject: 'Inquiry regarding payment schedule & sea-facing view orientation',
        message: 'Hello, I am interested in scheduling a private weekend walkthrough for this residence. Please share floor plans and maintenance particulars.',
        status: 'Site Visit Scheduled',
        source: 'website'
      }
    });

    await prisma.appointment.create({
      data: {
        propertyId: sampleProp.id,
        userId: demoUser.id,
        agentId: sampleProp.agentId,
        clientName: 'Vikram Malhotra',
        clientPhone: '+91 9876543210',
        clientEmail: 'vikram.malhotra@example.com',
        date: '2026-11-18',
        timeSlot: '11:00 AM - 12:30 PM',
        note: 'Requires parking for 2 cars during private site inspection.',
        status: 'Confirmed'
      }
    });

    await prisma.wishlist.upsert({
      where: {
        userId_propertyId: {
          userId: demoUser.id,
          propertyId: sampleProp.id
        }
      },
      update: {},
      create: {
        userId: demoUser.id,
        propertyId: sampleProp.id
      }
    });
  }

  console.log('✅ Hevan Property database seeded successfully!');
}

main()
  .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
