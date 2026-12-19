import bcrypt from 'bcryptjs';
import prisma from './prisma.js';

const INDIAN_CITIES = [
  'Mumbai', 'Pune', 'Bengaluru', 'Delhi', 'Hyderabad', 
  'Chennai', 'Kolkata', 'Ahmedabad', 'Surat', 'Nagpur', 
  'Jaipur', 'Lucknow', 'Indore', 'Bhopal', 'Kochi', 
  'Goa', 'Guwahati', 'Patna', 'Varanasi', 'Bhubaneswar'
];

async function main() {
  console.log('🌱 Starting ROUTOGETHER database seeding...');

  // Clean existing data for clean slate
  await prisma.auditLog.deleteMany();
  await prisma.refund.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.groupOffer.deleteMany();
  await prisma.providerQuotation.deleteMany();
  await prisma.groupPassenger.deleteMany();
  await prisma.supportTicket.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.savedRoute.deleteMany();
  await prisma.travelGroup.deleteMany();
  await prisma.transportRoute.deleteMany();
  await prisma.transportProvider.deleteMany();
  await prisma.userProfile.deleteMany();
  await prisma.user.deleteMany();

  const salt = await bcrypt.genSalt(10);
  const adminPassword = await bcrypt.hash('admin123', salt);
  const opsPassword = await bcrypt.hash('ops123', salt);
  const customerPassword = await bcrypt.hash('travel123', salt);

  // 1. Create Users
  const admin = await prisma.user.create({
    data: {
      email: 'admin@routogether.com',
      passwordHash: adminPassword,
      fullName: 'Vikramaditya Singhania',
      phone: '+91 98765 43210',
      role: 'ADMIN',
      city: 'Delhi',
      profile: {
        create: {
          bio: 'Head of Operations & Platform Architecture at Routogether.',
          preferredTransport: 'FLIGHT',
          travelFrequency: 'FREQUENT',
          verifiedIdentity: true
        }
      }
    }
  });

  const opsManager = await prisma.user.create({
    data: {
      email: 'ops@routogether.com',
      passwordHash: opsPassword,
      fullName: 'Ananya Deshmukh',
      phone: '+91 98111 22334',
      role: 'OPS_MANAGER',
      city: 'Bengaluru',
      profile: {
        create: {
          bio: 'Bulk transport procurement & airline group desk negotiator.',
          preferredTransport: 'FLIGHT',
          travelFrequency: 'FREQUENT',
          verifiedIdentity: true
        }
      }
    }
  });

  const customerArjun = await prisma.user.create({
    data: {
      email: 'arjun.sharma@example.com',
      passwordHash: customerPassword,
      fullName: 'Arjun Sharma',
      phone: '+91 99887 76655',
      role: 'CUSTOMER',
      city: 'Bengaluru',
      profile: {
        create: {
          bio: 'Software engineer in Whitefield, heading home to Delhi for Diwali every year.',
          preferredTransport: 'FLIGHT',
          travelFrequency: 'FESTIVAL_ONLY',
          verifiedIdentity: true
        }
      }
    }
  });

  const customerPriya = await prisma.user.create({
    data: {
      email: 'priya.patel@example.com',
      passwordHash: customerPassword,
      fullName: 'Priya Patel',
      phone: '+91 91234 56789',
      role: 'CUSTOMER',
      city: 'Mumbai',
      profile: {
        create: {
          bio: 'Product designer travelling to Patna for Chhath Puja celebrations.',
          preferredTransport: 'MULTI_MODAL',
          travelFrequency: 'FESTIVAL_ONLY',
          verifiedIdentity: true
        }
      }
    }
  });

  const customerRohit = await prisma.user.create({
    data: {
      email: 'rohit.verma@example.com',
      passwordHash: customerPassword,
      fullName: 'Rohit Verma',
      phone: '+91 93456 78901',
      role: 'CUSTOMER',
      city: 'Pune',
      profile: {
        create: {
          bio: 'Senior consultant returning to Lucknow for festive holidays.',
          preferredTransport: 'BUS',
          travelFrequency: 'FREQUENT',
          verifiedIdentity: true
        }
      }
    }
  });

  const customerSneha = await prisma.user.create({
    data: {
      email: 'sneha.reddy@example.com',
      passwordHash: customerPassword,
      fullName: 'Sneha Reddy',
      phone: '+91 94567 89012',
      role: 'CUSTOMER',
      city: 'Hyderabad',
      profile: {
        create: {
          bio: 'College student & frequent weekend traveler between Hyderabad and Chennai.',
          preferredTransport: 'TRAIN',
          travelFrequency: 'FREQUENT',
          verifiedIdentity: true
        }
      }
    }
  });

  console.log('✅ Created users and profiles.');

  // 2. Create Transport Providers
  const indigo = await prisma.transportProvider.create({
    data: {
      name: 'IndiGo Airlines Group Desk',
      code: 'INDIGO',
      category: 'FLIGHT',
      contactEmail: 'groupdesk@goindigo.in',
      contactPhone: '+91 124 6173838',
      routesServed: 'Delhi, Bengaluru, Mumbai, Kolkata, Chennai, Hyderabad, Patna, Goa, Kochi',
      supportedMinGroupSize: 20,
      rating: 4.6,
      status: 'ACTIVE',
      verified: true
    }
  });

  const airIndia = await prisma.transportProvider.create({
    data: {
      name: 'Air India Commercial Group Desk',
      code: 'AIR_INDIA',
      category: 'FLIGHT',
      contactEmail: 'groups@airindia.com',
      contactPhone: '+91 11 24624074',
      routesServed: 'All Metro & Tier 1 Indian Hubs',
      supportedMinGroupSize: 25,
      rating: 4.4,
      status: 'ACTIVE',
      verified: true
    }
  });

  const zingbus = await prisma.transportProvider.create({
    data: {
      name: 'Zingbus Intercity Premium',
      code: 'ZINGBUS',
      category: 'BUS',
      contactEmail: 'corporate@zingbus.com',
      contactPhone: '+91 88820 44044',
      routesServed: 'Delhi, Lucknow, Jaipur, Varanasi, Pune, Mumbai, Ahmedabad',
      supportedMinGroupSize: 15,
      rating: 4.5,
      status: 'ACTIVE',
      verified: true
    }
  });

  const intrcity = await prisma.transportProvider.create({
    data: {
      name: 'IntrCity SmartBus Network',
      code: 'INTRCITY',
      category: 'BUS',
      contactEmail: 'bulk@intrcity.com',
      contactPhone: '+91 98860 12345',
      routesServed: 'Bengaluru, Hyderabad, Chennai, Pune, Goa, Mumbai',
      supportedMinGroupSize: 15,
      rating: 4.7,
      status: 'ACTIVE',
      verified: true
    }
  });

  const irctcPartner = await prisma.transportProvider.create({
    data: {
      name: 'Authorized Rail Facilitation Network',
      code: 'IRCTC_PARTNER',
      category: 'TRAIN_PARTNER',
      contactEmail: 'railgroups@routogether.com',
      contactPhone: '+91 11 23340000',
      routesServed: 'National Indian Railways & Vande Bharat Network',
      supportedMinGroupSize: 10,
      rating: 4.3,
      status: 'ACTIVE',
      verified: true
    }
  });

  const bharatCharter = await prisma.transportProvider.create({
    data: {
      name: 'Bharat Luxury Shuttles & Fleet',
      code: 'BHARAT_CHARTER',
      category: 'PRIVATE_CHARTER',
      contactEmail: 'charters@bharatshuttle.in',
      contactPhone: '+91 99000 11223',
      routesServed: 'Delhi-Jaipur, Bengaluru-Goa, Mumbai-Pune, Chennai-Puducherry',
      supportedMinGroupSize: 12,
      rating: 4.8,
      status: 'ACTIVE',
      verified: true
    }
  });

  console.log('✅ Created transport providers.');

  // 3. Create Core Transport Routes
  const routesData = [
    { originCity: 'Bengaluru', destinationCity: 'Delhi', mode: 'FLIGHT', standardDurationHours: 2.75, avgIndividualFare: 8500, popularFestivalSeason: 'DIWALI' },
    { originCity: 'Mumbai', destinationCity: 'Patna', mode: 'FLIGHT', standardDurationHours: 2.5, avgIndividualFare: 9800, popularFestivalSeason: 'CHHATH' },
    { originCity: 'Pune', destinationCity: 'Lucknow', mode: 'BUS', standardDurationHours: 24, avgIndividualFare: 2800, popularFestivalSeason: 'DIWALI' },
    { originCity: 'Delhi', destinationCity: 'Kolkata', mode: 'FLIGHT', standardDurationHours: 2.25, avgIndividualFare: 8200, popularFestivalSeason: 'DURGA_PUJA' },
    { originCity: 'Bengaluru', destinationCity: 'Goa', mode: 'BUS', standardDurationHours: 11, avgIndividualFare: 1600, popularFestivalSeason: 'NEW_YEAR' },
    { originCity: 'Hyderabad', destinationCity: 'Chennai', mode: 'TRAIN', standardDurationHours: 8.5, avgIndividualFare: 1450, popularFestivalSeason: 'PONGAL' },
    { originCity: 'Delhi', destinationCity: 'Jaipur', mode: 'PRIVATE_CHARTER', standardDurationHours: 5, avgIndividualFare: 2200, popularFestivalSeason: 'WEDDING_SEASON' }
  ];

  for (const r of routesData) {
    await prisma.transportRoute.create({ data: r });
  }

  // 4. Create Travel Groups
  // Group 1: Bengaluru -> Delhi (Diwali)
  const group1 = await prisma.travelGroup.create({
    data: {
      groupCode: 'RTG-BLRDEL-401',
      title: 'Bengaluru → Delhi Diwali Homecoming Flight Collective',
      originCity: 'Bengaluru',
      destinationCity: 'Delhi',
      travelDate: '2026-11-10',
      dateFlexibilityDays: 1,
      preferredTransport: 'FLIGHT',
      departureTimeSlot: 'MORNING',
      status: 'THRESHOLD_REACHED',
      minThreshold: 30,
      maxCapacity: 60,
      targetBudgetPerPax: 7500,
      estIndividualFare: 14500,
      estimatedGroupFare: 7200,
      creatorId: customerArjun.id,
      description: 'Bringing together techies & professionals travelling from Bengaluru to Delhi for Diwali 2026. Avoid paying ₹15k+ surge pricing.'
    }
  });

  // Group 2: Mumbai -> Patna (Chhath)
  const group2 = await prisma.travelGroup.create({
    data: {
      groupCode: 'RTG-BOMPAT-782',
      title: 'Mumbai → Patna Chhath Puja Community Group',
      originCity: 'Mumbai',
      destinationCity: 'Patna',
      travelDate: '2026-11-14',
      dateFlexibilityDays: 2,
      preferredTransport: 'MULTI_MODAL',
      departureTimeSlot: 'ANY',
      status: 'NEGOTIATION_INITIATED',
      minThreshold: 35,
      maxCapacity: 70,
      targetBudgetPerPax: 6500,
      estIndividualFare: 16800,
      estimatedGroupFare: 6800,
      creatorId: customerPriya.id,
      description: 'Chhath Mahaparv travel group from Mumbai/Thane to Patna/Gaya. Aggregating demand for charter flight or dedicated AC sleeper bus block.'
    }
  });

  // Group 3: Pune -> Lucknow (Festive return)
  const group3 = await prisma.travelGroup.create({
    data: {
      groupCode: 'RTG-PUNLKO-219',
      title: 'Pune → Lucknow Festive Intercity Bus Collective',
      originCity: 'Pune',
      destinationCity: 'Lucknow',
      travelDate: '2026-11-09',
      dateFlexibilityDays: 1,
      preferredTransport: 'BUS',
      departureTimeSlot: 'EVENING',
      status: 'QUOTE_RECEIVED',
      minThreshold: 25,
      maxCapacity: 45,
      targetBudgetPerPax: 2200,
      estIndividualFare: 3400,
      estimatedGroupFare: 1950,
      creatorId: customerRohit.id,
      description: 'Coordinating a dedicated Volvo multi-axle sleeper bus block from Pune (Hinjawadi/Wakad) to Lucknow.'
    }
  });

  // Group 4: Delhi -> Kolkata (Durga Puja Special)
  const group4 = await prisma.travelGroup.create({
    data: {
      groupCode: 'RTG-DELCCU-504',
      title: 'Delhi → Kolkata Durga Puja Express Flight Group',
      originCity: 'Delhi',
      destinationCity: 'Kolkata',
      travelDate: '2026-10-18',
      dateFlexibilityDays: 1,
      preferredTransport: 'FLIGHT',
      departureTimeSlot: 'MORNING',
      status: 'OFFER_SENT',
      minThreshold: 25,
      maxCapacity: 50,
      targetBudgetPerPax: 6000,
      estIndividualFare: 9800,
      estimatedGroupFare: 5800,
      creatorId: customerArjun.id,
      description: 'Durga Puja travel collective! Official negotiated flight offer received from IndiGo airlines.'
    }
  });

  // Group 5: Bengaluru -> Goa (New Year Vacation)
  const group5 = await prisma.travelGroup.create({
    data: {
      groupCode: 'RTG-BLRGOA-331',
      title: 'Bengaluru → Goa Year-End Getaway Group',
      originCity: 'Bengaluru',
      destinationCity: 'Goa',
      travelDate: '2026-12-28',
      dateFlexibilityDays: 2,
      preferredTransport: 'BUS',
      departureTimeSlot: 'NIGHT',
      status: 'COLLECTING',
      minThreshold: 20,
      maxCapacity: 40,
      targetBudgetPerPax: 1500,
      estIndividualFare: 2600,
      estimatedGroupFare: 1400,
      creatorId: customerSneha.id,
      description: 'Shared AC Sleeper bus from Indiranagar/Koramangala to Panaji for Year-End vacationers.'
    }
  });

  // Group 6: Hyderabad -> Chennai (Rail / Multi-Modal)
  const group6 = await prisma.travelGroup.create({
    data: {
      groupCode: 'RTG-HYDCHE-890',
      title: 'Hyderabad → Chennai Vande Bharat / Coordinated Rail',
      originCity: 'Hyderabad',
      destinationCity: 'Chennai',
      travelDate: '2026-11-20',
      dateFlexibilityDays: 0,
      preferredTransport: 'TRAIN',
      departureTimeSlot: 'MORNING',
      status: 'COLLECTING',
      minThreshold: 15,
      maxCapacity: 30,
      targetBudgetPerPax: 1600,
      estIndividualFare: 1600,
      estimatedGroupFare: 1600,
      creatorId: customerSneha.id,
      description: 'Coordinated travel group for tech professionals visiting Chennai office/families via morning Vande Bharat.'
    }
  });

  console.log('✅ Created travel groups.');

  // 5. Populate Group Passengers (Demonstrating 3-stage participation: INTERESTED, COMMITTED, CONFIRMED)
  // Group 1 passengers (Total ~32 pax)
  await prisma.groupPassenger.createMany({
    data: [
      { groupId: group1.id, userId: customerArjun.id, passengerCount: 2, stage: 'COMMITTED', maxBudgetPerPax: 7500 },
      { groupId: group1.id, userId: customerPriya.id, passengerCount: 3, stage: 'COMMITTED', maxBudgetPerPax: 8000 },
      { groupId: group1.id, userId: customerRohit.id, passengerCount: 1, stage: 'COMMITTED', maxBudgetPerPax: 7000 },
      { groupId: group1.id, userId: customerSneha.id, passengerCount: 2, stage: 'INTERESTED', maxBudgetPerPax: 6500 }
    ]
  });

  // Group 2 passengers (~38 committed)
  await prisma.groupPassenger.createMany({
    data: [
      { groupId: group2.id, userId: customerPriya.id, passengerCount: 4, stage: 'COMMITTED', maxBudgetPerPax: 7000 },
      { groupId: group2.id, userId: customerRohit.id, passengerCount: 2, stage: 'COMMITTED', maxBudgetPerPax: 6500 },
      { groupId: group2.id, userId: customerArjun.id, passengerCount: 1, stage: 'INTERESTED', maxBudgetPerPax: 6000 }
    ]
  });

  // Group 3 passengers (~26 committed)
  await prisma.groupPassenger.createMany({
    data: [
      { groupId: group3.id, userId: customerRohit.id, passengerCount: 3, stage: 'COMMITTED', maxBudgetPerPax: 2200 },
      { groupId: group3.id, userId: customerPriya.id, passengerCount: 2, stage: 'COMMITTED', maxBudgetPerPax: 2000 }
    ]
  });

  // Group 4 passengers (Active Offer state - passengers moving to CONFIRMED)
  await prisma.groupPassenger.createMany({
    data: [
      { groupId: group4.id, userId: customerArjun.id, passengerCount: 2, stage: 'CONFIRMED', maxBudgetPerPax: 6000 },
      { groupId: group4.id, userId: customerSneha.id, passengerCount: 2, stage: 'COMMITTED', maxBudgetPerPax: 6200 }
    ]
  });

  console.log('✅ Created group passenger participations.');

  // 6. Create Provider Quotations & Offers for Group 4 (Delhi to Kolkata)
  const quoteIndigo = await prisma.providerQuotation.create({
    data: {
      groupId: group4.id,
      providerId: indigo.id,
      transportMode: 'FLIGHT',
      totalQuotedFare: 174000,
      perPaxFare: 5800,
      seatsAllocated: 30,
      taxesAndFees: 450,
      cancellationPolicy: 'Full refund minus ₹500 fee up to 72 hours prior to flight departure.',
      baggageDetails: '15kg check-in + 7kg cabin baggage per passenger included.',
      validUntil: new Date(Date.now() + 5 * 24 * 3600 * 1000),
      status: 'ACCEPTED',
      termsConditions: 'Special festive group block rate. PNR issued within 4 hours of payment settlement.'
    }
  });

  const offerDelCcu = await prisma.groupOffer.create({
    data: {
      groupId: group4.id,
      quotationId: quoteIndigo.id,
      title: 'IndiGo Special Festive Group Block (Morning Departure)',
      offerPerPaxFare: 5800,
      originalRetailPerPax: 9800,
      bookingFeePerPax: 199,
      expiresAt: new Date(Date.now() + 4 * 24 * 3600 * 1000),
      status: 'ACTIVE',
      summaryTerms: 'Direct flight 6E-204 departing IGI T2 at 07:45 AM. 15kg baggage included. Group savings of ₹4,000/passenger.'
    }
  });

  // Quotation for Group 3 (Pune -> Lucknow)
  await prisma.providerQuotation.create({
    data: {
      groupId: group3.id,
      providerId: zingbus.id,
      transportMode: 'BUS',
      totalQuotedFare: 58500,
      perPaxFare: 1950,
      seatsAllocated: 30,
      taxesAndFees: 120,
      cancellationPolicy: 'Refundable with 80% credit up to 24 hours before pickup.',
      baggageDetails: '2 bags up to 25kg total per passenger.',
      validUntil: new Date(Date.now() + 3 * 24 * 3600 * 1000),
      status: 'PENDING',
      termsConditions: 'AC Sleeper multi-axle direct bus with live tracking and female-safe berths.'
    }
  });

  // 7. Create Sample Confirmed Booking
  const confirmedBooking = await prisma.booking.create({
    data: {
      bookingReference: 'RTG-CCU-9842',
      groupId: group4.id,
      userId: customerArjun.id,
      offerId: offerDelCcu.id,
      passengerCount: 2,
      baseAmount: 11600,
      bookingFee: 398,
      totalPaid: 11998,
      status: 'CONFIRMED',
      ticketDetailsJson: JSON.stringify({
        pnr: '6E7849',
        flightNumber: '6E-204',
        departureAirport: 'DEL (Indira Gandhi Intnl, T2)',
        arrivalAirport: 'CCU (Netaji Subhash Chandra Bose Intnl)',
        departureTime: '2026-10-18 07:45 AM',
        allocatedSeats: ['14B', '14C'],
        passengers: [
          { fullName: 'Arjun Sharma', age: 29, gender: 'Male' },
          { fullName: 'Kavita Sharma', age: 27, gender: 'Female' }
        ]
      })
    }
  });

  await prisma.payment.create({
    data: {
      bookingId: confirmedBooking.id,
      paymentGateway: 'SIMULATED_RAZORPAY',
      gatewayPaymentId: 'pay_sim_9823487192',
      gatewayOrderId: 'order_sim_88123',
      amount: 11998,
      currency: 'INR',
      status: 'SUCCESS',
      paymentMethod: 'UPI',
      paidAt: new Date()
    }
  });

  // 8. Create Sample Support Ticket
  await prisma.supportTicket.create({
    data: {
      ticketNumber: 'TKT-104928',
      userId: customerPriya.id,
      groupId: group2.id,
      category: 'GROUP_QUERY',
      subject: 'Inquiry on luggage allowance for Mumbai-Patna collective',
      message: 'Hello, our family is carrying festival sweets and puja materials. Could you please confirm if extra baggage can be negotiated with the airline?',
      priority: 'MEDIUM',
      status: 'OPEN'
    }
  });

  // 9. Initial Notifications
  await prisma.notification.create({
    data: {
      userId: customerArjun.id,
      title: 'Booking Confirmed! 🎟️ Ref: RTG-CCU-9842',
      message: 'Your booking for Delhi → Kolkata flight is confirmed at ₹5,800/pax. PNR: 6E7849.',
      type: 'BOOKING_CONFIRMED',
      link: `/bookings/${confirmedBooking.id}`
    }
  });

  await prisma.notification.create({
    data: {
      userId: customerArjun.id,
      title: 'Threshold Reached for RTG-BLRDEL-401! 🚀',
      message: 'Your created group for Bengaluru → Delhi has reached 30 committed passengers! Bulk negotiation with airlines has initiated.',
      type: 'THRESHOLD_MET',
      link: `/groups/${group1.id}`
    }
  });

  console.log('🎉 Seeding successfully completed! Test database populated with rich Indian travel data.');
}

main()
  .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

