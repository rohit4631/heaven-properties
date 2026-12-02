const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Agent Portal & Real Estate Management data...');

  const passwordHash = await bcrypt.hash('agent123', 10);

  // 1. Teams
  const teamMumbai = await prisma.agentTeam.upsert({
    where: { name: 'Mumbai Luxury Sales' },
    update: {},
    create: {
      name: 'Mumbai Luxury Sales',
      department: 'Luxury',
      city: 'Mumbai',
      description: 'Marquee sea-facing penthouses, duplexes, and private gated bungalows in South Mumbai & Bandra.'
    }
  });

  const teamCommercial = await prisma.agentTeam.upsert({
    where: { name: 'Corporate Commercial Group' },
    update: {},
    create: {
      name: 'Corporate Commercial Group',
      department: 'Commercial',
      city: 'Mumbai',
      description: 'Grade-A office leases, tech park acquisitions, and high-yield retail showrooms.'
    }
  });

  const teamBangalore = await prisma.agentTeam.upsert({
    where: { name: 'Bengaluru Prime Living' },
    update: {},
    create: {
      name: 'Bengaluru Prime Living',
      department: 'Residential',
      city: 'Bengaluru',
      description: 'Gated luxury villas, eco-communities, and smart residences for tech founders & CXOs.'
    }
  });

  // 2. Agents with credentials & roles
  const rohan = await prisma.agent.upsert({
    where: { email: 'rohan.deshmukh@hevanproperty.com' },
    update: {
      agentCode: 'AGT-1001',
      passwordHash,
      role: 'Senior Agent',
      status: 'active',
      city: 'Mumbai',
      state: 'Maharashtra',
      address: 'Tower 4, Level 18, One World Center, Lower Parel, Mumbai',
      teamId: teamMumbai.id,
      languages: 'English, Hindi, Marathi',
      reraNumber: 'MAHARERA/AG/2021/00892',
    },
    create: {
      name: 'Rohan Deshmukh',
      agentCode: 'AGT-1001',
      email: 'rohan.deshmukh@hevanproperty.com',
      phone: '+91 98201 55443',
      passwordHash,
      role: 'Senior Agent',
      status: 'active',
      company: 'Hevan Property Advisory',
      avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80',
      experience: 12,
      specialization: 'Luxury Seafront Estates & Penthouses',
      location: 'Worli & South Mumbai',
      city: 'Mumbai',
      state: 'Maharashtra',
      address: 'Tower 4, Level 18, One World Center, Lower Parel, Mumbai',
      teamId: teamMumbai.id,
      languages: 'English, Hindi, Marathi',
      reraNumber: 'MAHARERA/AG/2021/00892',
      bio: 'Rohan has closed over ₹450 Cr in marquee residential transactions across South Mumbai and Bandra over 12+ years of prime advisory.',
      rating: 4.95,
      reviewCount: 48,
      isVerified: true,
      isActive: true,
    }
  });

  const ananya = await prisma.agent.upsert({
    where: { email: 'ananya.mehra@hevanproperty.com' },
    update: {
      agentCode: 'AGT-1002',
      passwordHash,
      role: 'Team Leader',
      status: 'active',
      city: 'Mumbai',
      state: 'Maharashtra',
      address: 'Level 12, Platina Tower, Bandra Kurla Complex, Mumbai',
      teamId: teamCommercial.id,
      languages: 'English, Hindi, Punjabi',
      reraNumber: 'MAHARERA/AG/2020/01142',
    },
    create: {
      name: 'Ananya Mehra',
      agentCode: 'AGT-1002',
      email: 'ananya.mehra@hevanproperty.com',
      phone: '+91 98110 99887',
      passwordHash,
      role: 'Team Leader',
      status: 'active',
      company: 'Hevan Commercial Partners',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
      experience: 9,
      specialization: 'Commercial Grade-A Leasing & Offices',
      location: 'BKC, Lower Parel & Gurugram',
      city: 'Mumbai',
      state: 'Maharashtra',
      address: 'Level 12, Platina Tower, Bandra Kurla Complex, Mumbai',
      teamId: teamCommercial.id,
      languages: 'English, Hindi, Punjabi',
      reraNumber: 'MAHARERA/AG/2020/01142',
      bio: 'Specialist in multinational HQ relocations, tech park acquisitions, and high-yield commercial real estate investments.',
      rating: 4.9,
      reviewCount: 36,
      isVerified: true,
      isActive: true,
    }
  });

  const kabir = await prisma.agent.upsert({
    where: { email: 'kabir.varma@hevanproperty.com' },
    update: {
      agentCode: 'AGT-1003',
      passwordHash,
      role: 'Senior Agent',
      status: 'active',
      city: 'Bengaluru',
      state: 'Karnataka',
      address: 'Level 5, Embassy Heights, Magrath Road, Bengaluru',
      teamId: teamBangalore.id,
      languages: 'English, Hindi, Kannada',
      reraNumber: 'K-RERA/AG/2022/00561',
    },
    create: {
      name: 'Kabir Varma',
      agentCode: 'AGT-1003',
      email: 'kabir.varma@hevanproperty.com',
      phone: '+91 99001 77665',
      passwordHash,
      role: 'Senior Agent',
      status: 'active',
      company: 'Hevan Prime Bangalore',
      avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=400&q=80',
      experience: 7,
      specialization: 'Gated Luxury Villas & Tech Corridor Living',
      location: 'Whitefield & Indiranagar, Bengaluru',
      city: 'Bengaluru',
      state: 'Karnataka',
      address: 'Level 5, Embassy Heights, Magrath Road, Bengaluru',
      teamId: teamBangalore.id,
      languages: 'English, Hindi, Kannada',
      reraNumber: 'K-RERA/AG/2022/00561',
      bio: 'Advising tech entrepreneurs, founders, and CXOs on premier gated communities and golf villas across Bengaluru.',
      rating: 4.88,
      reviewCount: 29,
      isVerified: true,
      isActive: true,
    }
  });

  // 3. Commission Policies
  await prisma.commissionPolicy.upsert({
    where: { title: 'Standard Residential Luxury Sale' },
    update: {},
    create: {
      title: 'Standard Residential Luxury Sale',
      propertyType: 'All',
      transactionType: 'Sale',
      commissionBasis: 'Percentage',
      defaultRate: 1.5,
      teamLeaderIncentive: 0.5,
      isActive: true,
    }
  });

  await prisma.commissionPolicy.upsert({
    where: { title: 'Commercial Office Long-Term Lease' },
    update: {},
    create: {
      title: 'Commercial Office Long-Term Lease',
      propertyType: 'Commercial',
      transactionType: 'Lease',
      commissionBasis: 'Brokerage Share',
      defaultRate: 2.0,
      teamLeaderIncentive: 0.75,
      isActive: true,
    }
  });

  // 4. Sample Properties lookup
  const properties = await prisma.property.findMany({ take: 5 });
  const prop1 = properties[0];
  const prop2 = properties[1];

  // 5. Connect Rohan to Property 1
  if (prop1) {
    await prisma.property.update({
      where: { id: prop1.id },
      data: { agentId: rohan.id }
    });

    await prisma.propertyAgentAssignment.upsert({
      where: {
        propertyId_agentId: {
          propertyId: prop1.id,
          agentId: rohan.id
        }
      },
      update: {},
      create: {
        propertyId: prop1.id,
        agentId: rohan.id,
        assignedBy: 'Admin',
        role: 'Managing Agent'
      }
    });
  }

  // 6. Agent Leads for Rohan Deshmukh
  const lead1 = await prisma.agentLead.upsert({
    where: { leadCode: 'LD-2026-001' },
    update: {},
    create: {
      leadCode: 'LD-2026-001',
      agentId: rohan.id,
      customerName: 'Sanjay Singhania',
      customerPhone: '+91 98200 99881',
      customerEmail: 'sanjay.singhania@indocapital.com',
      propertyTitle: prop1 ? prop1.title : 'The Sky Crest Signature Residence',
      propertyId: prop1 ? prop1.id : null,
      preferredLocation: 'Worli Sea Face / Bandra West',
      propertyType: 'Penthouse',
      budgetRange: '₹15 Cr - ₹22 Cr',
      budgetMin: 150000000,
      budgetMax: 220000000,
      requirement: 'Buy',
      source: 'Website Enquiry',
      status: 'Negotiation',
      priority: 'High',
      lastContactDate: '2026-11-03',
      nextFollowUpDate: '2026-11-06',
      customerNotes: 'Looking for high floor with private deck. Wants to close before fiscal year end. Token discussion ongoing.',
      assignedBy: 'Aditya Singhania (Admin)',
      activities: {
        create: [
          { actionType: 'Call', description: 'Initial qualification call. Customer verified proof of funds.' },
          { actionType: 'Site Visit Scheduled', description: 'Private inspection conducted on 2nd Nov at 11:30 AM.' },
          { actionType: 'Status Change', description: 'Moved to Negotiation stage after seller counter-offer.' }
        ]
      }
    }
  });

  const lead2 = await prisma.agentLead.upsert({
    where: { leadCode: 'LD-2026-002' },
    update: {},
    create: {
      leadCode: 'LD-2026-002',
      agentId: rohan.id,
      customerName: 'Pooja Oberoi',
      customerPhone: '+91 98112 44332',
      customerEmail: 'pooja.oberoi@luxeliving.in',
      propertyTitle: 'Bespoke Palm Villa Estate',
      preferredLocation: 'Juhu / Bandra West',
      propertyType: 'Villa',
      budgetRange: '₹20 Cr - ₹30 Cr',
      budgetMin: 200000000,
      budgetMax: 300000000,
      requirement: 'Buy',
      source: 'Direct Referral',
      status: 'Site Visit Scheduled',
      priority: 'High',
      lastContactDate: '2026-11-04',
      nextFollowUpDate: '2026-11-07',
      customerNotes: 'Wants private pool and minimum 4 covered car parks. Family visit planned this weekend.'
    }
  });

  const lead3 = await prisma.agentLead.upsert({
    where: { leadCode: 'LD-2026-003' },
    update: {},
    create: {
      leadCode: 'LD-2026-003',
      agentId: rohan.id,
      customerName: 'Dr. Alok Mittal',
      customerPhone: '+91 98330 11223',
      customerEmail: 'alok.mittal@apexcare.org',
      propertyTitle: 'Sea-Facing Sky Villa',
      preferredLocation: 'Lower Parel / Worli',
      propertyType: 'Apartment',
      budgetRange: '₹8 Cr - ₹12 Cr',
      budgetMin: 80000000,
      budgetMax: 120000000,
      requirement: 'Buy',
      source: 'Website Enquiry',
      status: 'Contacted',
      priority: 'Medium',
      lastContactDate: '2026-11-02',
      nextFollowUpDate: '2026-11-08',
      customerNotes: 'Sent digital brochure and floor plans. Awaiting architect review.'
    }
  });

  // 7. Agent Tasks for Rohan
  await prisma.agentTask.upsert({
    where: { taskCode: 'TSK-1001' },
    update: {},
    create: {
      taskCode: 'TSK-1001',
      agentId: rohan.id,
      title: 'Token Advance Collection & KYC Verification',
      description: 'Collect signed token agreement and PAN/Aadhaar copies for Worli Sea Crest penthouse deal.',
      taskType: 'Document Collection',
      priority: 'Urgent',
      status: 'In Progress',
      dueDate: '2026-11-06',
      dueTime: '03:00 PM',
      relatedLeadId: lead1.id,
      assignedBy: 'Aditya Singhania (Admin)'
    }
  });

  await prisma.agentTask.upsert({
    where: { taskCode: 'TSK-1002' },
    update: {},
    create: {
      taskCode: 'TSK-1002',
      agentId: rohan.id,
      title: 'Host Private Evening Walkthrough for Oberoi Family',
      description: 'Prepare welcome dossier and test automated lighting before client arrival at 05:30 PM.',
      taskType: 'Site Visit',
      priority: 'High',
      status: 'Pending',
      dueDate: '2026-11-07',
      dueTime: '05:30 PM',
      relatedLeadId: lead2.id,
      assignedBy: 'Aditya Singhania (Admin)'
    }
  });

  // 8. Completed Deal & Commission for Rohan
  const completedDeal = await prisma.realEstateDeal.upsert({
    where: { dealCode: 'DEAL-2026-042' },
    update: {},
    create: {
      dealCode: 'DEAL-2026-042',
      agentId: rohan.id,
      propertyTitle: 'The Imperial Panorama Sky Residence, Worli',
      customerName: 'Rajiv Chokhani',
      customerPhone: '+91 98200 44556',
      customerEmail: 'rajiv.c@chokhanigroup.com',
      propertyOwnerName: 'Nariman Builders Corp',
      transactionType: 'Sale',
      originalAskingPrice: 190000000,
      dealAmount: 180000000, // ₹18.0 Cr
      brokeragePercentage: 2.0,
      commissionRate: 1.5,
      commissionAmount: 2700000, // ₹27.00 Lakh
      dealStage: 'Deal Completed',
      paymentStatus: 'Fully Paid',
      approvalStatus: 'Approved',
      dealDate: '2026-10-18',
      agreementDate: '2026-10-22',
      actualClosingDate: '2026-10-28',
      notes: 'Registration completed at Bandra Sub-Registrar Office. Stamp duty paid in full.',
      approvalNotes: 'Verified by Aditya Singhania on 2026-10-29. Ready for commission disbursement.'
    }
  });

  // Commission Record
  await prisma.agentCommission.upsert({
    where: { dealId: completedDeal.id },
    update: {},
    create: {
      dealId: completedDeal.id,
      agentId: rohan.id,
      dealAmount: 180000000,
      commissionBasis: 'Percentage of Property Value',
      commissionRate: 1.5,
      grossCommission: 2700000,
      deductions: 270000, // 10% TDS
      netPayable: 2430000, // ₹24.30 Lakh
      approvalStatus: 'Approved',
      paymentStatus: 'Paid',
      paymentDate: '2026-11-01',
      paymentReference: 'NEFT-HDFC-9920114402',
      approvedBy: 'Aditya Singhania',
      approvedAt: new Date('2026-10-29'),
      notes: 'Commission paid to Rohan Deshmukh via direct corporate NEFT transfer.'
    }
  });

  // Active in-progress deal for Rohan
  const activeDeal = await prisma.realEstateDeal.upsert({
    where: { dealCode: 'DEAL-2026-055' },
    update: {},
    create: {
      dealCode: 'DEAL-2026-055',
      agentId: rohan.id,
      leadId: lead1.id,
      propertyTitle: prop1 ? prop1.title : 'The Sky Crest Signature Residence',
      propertyId: prop1 ? prop1.id : null,
      customerName: 'Sanjay Singhania',
      customerPhone: '+91 98200 99881',
      customerEmail: 'sanjay.singhania@indocapital.com',
      propertyOwnerName: 'Horizon Luxury Realty LLC',
      transactionType: 'Sale',
      originalAskingPrice: 185000000,
      dealAmount: 178000000, // ₹17.80 Cr
      brokeragePercentage: 2.0,
      commissionRate: 1.5,
      commissionAmount: 2670000, // ₹26.70 Lakh
      dealStage: 'Token Received',
      paymentStatus: 'Token Received',
      approvalStatus: 'Pending Review',
      dealDate: '2026-11-02',
      expectedClosingDate: '2026-11-25',
      notes: 'Token payment of ₹10,00,000 received via RTGS. Drafting sale agreement.'
    }
  });

  await prisma.agentCommission.upsert({
    where: { dealId: activeDeal.id },
    update: {},
    create: {
      dealId: activeDeal.id,
      agentId: rohan.id,
      dealAmount: 178000000,
      commissionBasis: 'Percentage of Property Value',
      commissionRate: 1.5,
      grossCommission: 2670000,
      deductions: 267000,
      netPayable: 2403000,
      approvalStatus: 'Pending Review',
      paymentStatus: 'Pending',
      notes: 'Will be disbursed upon registry confirmation.'
    }
  });

  // 9. Agent Notifications
  await prisma.agentNotification.createMany({
    data: [
      {
        agentId: rohan.id,
        title: 'New High-Value Lead Assigned',
        message: 'Admin has assigned you lead LD-2026-001 (Sanjay Singhania, Budget ₹15-22 Cr).',
        type: 'lead',
        link: '/agent/leads',
        isRead: false,
      },
      {
        agentId: rohan.id,
        title: 'Commission Payment Disbursed',
        message: '₹24,30,000 paid for closed deal DEAL-2026-042 (Ref: NEFT-HDFC-9920114402).',
        type: 'commission',
        link: '/agent/commissions',
        isRead: true,
      },
      {
        agentId: rohan.id,
        title: 'Task Due Tomorrow',
        message: 'Token Advance Collection & KYC Verification is due on 6th Nov at 3:00 PM.',
        type: 'task',
        link: '/agent/tasks',
        isRead: false,
      }
    ]
  });

  console.log('Agent database seeded successfully!');
  console.log('Login credentials for demo agent:');
  console.log('Email: rohan.deshmukh@hevanproperty.com');
  console.log('Password: agent123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
