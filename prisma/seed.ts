import "dotenv/config";
import { PrismaClient, ProjectCategory, ProjectStatus, ResourceSection } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Starting database seed...");

  // Seed Site Stats
  const siteStats = await prisma.siteStats.upsert({
    where: { id: "site-stats-1" },
    update: {
      label: "Global Impact",
      value: 150,
      suffix: "K+",
      displayOrder: 1,
      subscriberCount: 2500,
      donorCount: 850,
      volunteerCount: 320,
      partnerCount: 45,
      memberCount: 15000,
      blogPostPublished: 12,
      resourcesPublished: 25,
      projectsActive: true,
    },
    create: {
      id: "site-stats-1",
      label: "Global Impact",
      value: 150,
      suffix: "K+",
      displayOrder: 1,
      subscriberCount: 2500,
      donorCount: 850,
      volunteerCount: 320,
      partnerCount: 45,
      memberCount: 15000,
      blogPostPublished: 12,
      resourcesPublished: 25,
      projectsActive: true,
    },
  });

  console.log("Created site stats:", siteStats);

  // Seed Site Settings
  const siteSettings = await prisma.siteSettings.upsert({
    where: { id: "site-settings-1" },
    update: {
      siteName: "New World Alliances Foundation",
      siteTagline: "Guardians of Humanity's Agency in an Emergent World",
      footerText: "Empowering communities through diplomacy, cooperation, and practical resources for global change.",
      primaryColor: "#14B8A7",
      accentColor: "#F97316",
    },
    create: {
      id: "site-settings-1",
      siteName: "New World Alliances Foundation",
      siteTagline: "Guardians of Humanity's Agency in an Emergent World",
      footerText: "Empowering communities through diplomacy, cooperation, and practical resources for global change.",
      primaryColor: "#14B8A7",
      accentColor: "#F97316",
    },
  });

  console.log("Created site settings:", siteSettings);

  // Seed Blog Categories
  const blogCategories = [
    { name: "News", slug: "news", description: "Latest news and announcements", color: "#14B8A7", sortOrder: 1 },
    { name: "Updates", slug: "updates", description: "Platform updates and changes", color: "#F97316", sortOrder: 2 },
    { name: "Resources", slug: "resources", description: "Helpful resources and guides", color: "#8B5CF6", sortOrder: 3 },
    { name: "Community", slug: "community", description: "Community spotlights and stories", color: "#EC4899", sortOrder: 4 },
    { name: "Sovereignty", slug: "sovereignty", description: "Sovereignty-related articles", color: "#10B981", sortOrder: 5 },
    { name: "Diplomacy", slug: "diplomacy", description: "Diplomacy and cooperation topics", color: "#3B82F6", sortOrder: 6 },
  ];

  const createdCategories: Record<string, string> = {};
  for (const category of blogCategories) {
    const created = await prisma.blogCategory.upsert({
      where: { slug: category.slug },
      update: category,
      create: category,
    });
    createdCategories[category.slug] = created.id;
    console.log(`Created blog category: ${category.name}`);
  }

  // Seed Blog Tags
  const blogTags = [
    { name: "sovereignty", slug: "sovereignty" },
    { name: "governance", slug: "governance" },
    { name: "international-law", slug: "international-law" },
    { name: "cooperation", slug: "cooperation" },
    { name: "community", slug: "community" },
    { name: "grassroots", slug: "grassroots" },
    { name: "change", slug: "change" },
    { name: "empowerment", slug: "empowerment" },
    { name: "diplomacy", slug: "diplomacy" },
    { name: "architecture", slug: "architecture" },
    { name: "transparency", slug: "transparency" },
  ];

  const createdTags: Record<string, string> = {};
  for (const tag of blogTags) {
    const created = await prisma.blogTag.upsert({
      where: { slug: tag.slug },
      update: tag,
      create: tag,
    });
    createdTags[tag.slug] = created.id;
    console.log(`Created blog tag: ${tag.name}`);
  }

  // Seed Blog Posts - 5 posts per category (30 total)
  const blogPostsData = [
    // === NEWS CATEGORY (5 posts) ===
    {
      title: "New World Alliances Launches Global Initiative",
      slug: "nwa-launches-global-initiative",
      excerpt: "We are excited to announce the launch of our newest global initiative aimed at empowering communities worldwide.",
      content: `# New World Alliances Launches Global Initiative

We are thrilled to announce the official launch of our most ambitious project yet—a global initiative designed to empower communities and strengthen sovereignty at every level.

## What This Means

This initiative represents years of planning, collaboration, and dedication from our team and partners around the world. Our goal is simple: ensure that every community has access to the resources and knowledge they need to thrive.

## Key Features

- Educational resources in multiple languages
- Community support networks
- Direct assistance programs
- Advocacy and representation

## How to Get Involved

We invite everyone to participate in this journey. Whether you're a community leader, activist, or simply someone who believes in our mission, there's a place for you here.`,
      author: "NWA Communications Team",
      categoryId: createdCategories["news"],
      tagSlugs: ["community", "change"],
      status: "PUBLISHED" as const,
      featured: true,
      views: 2450,
      readTime: 4,
      publishedAt: new Date("2024-03-01"),
    },
    {
      title: "Quarterly Report: Community Growth Metrics",
      slug: "quarterly-report-community-growth",
      excerpt: "Our latest quarterly report shows significant growth in community engagement and participation across all regions.",
      content: `# Quarterly Report: Community Growth Metrics

This quarter has been exceptional for New World Alliances. We've seen unprecedented growth in community engagement and participation.

## Key Statistics

- 45% increase in active community members
- 30 new local chapters established
- 12,000+ resources downloaded
- 85 countries represented in our network

## Regional Highlights

### Americas
Strong growth in both North and South American communities, with particular success in Brazil and Canada.

### Europe
New partnerships formed with organizations in 8 European countries.

### Asia-Pacific
Rapid expansion in Southeast Asia, with new chapters in Thailand and Vietnam.

## Looking Ahead

We're on track to exceed our annual goals and are planning even more ambitious initiatives for the coming year.`,
      author: "Analytics Team",
      categoryId: createdCategories["news"],
      tagSlugs: ["community", "empowerment"],
      status: "PUBLISHED" as const,
      featured: false,
      views: 890,
      readTime: 5,
      publishedAt: new Date("2024-02-20"),
    },
    {
      title: "Partnership Announcement: Global Coalition Formed",
      slug: "partnership-global-coalition-formed",
      excerpt: "New World Alliances joins forces with leading organizations to form a powerful global coalition for change.",
      content: `# Partnership Announcement: Global Coalition Formed

We are proud to announce the formation of a new global coalition, bringing together organizations from around the world united by a common vision.

## Coalition Members

- New World Alliances
- Sovereignty First Foundation
- Community Empowerment Network
- Global Justice Initiative
- International Cooperation Alliance

## Our Shared Mission

Together, we are committed to:

1. Promoting transparent governance
2. Protecting national sovereignty
3. Empowering local communities
4. Advocating for accountability in global institutions

## What This Means for You

This coalition means stronger support, better resources, and a louder voice for all our community members. Together, we are unstoppable.`,
      author: "Partnership Team",
      categoryId: createdCategories["news"],
      tagSlugs: ["cooperation", "community"],
      status: "PUBLISHED" as const,
      featured: false,
      views: 1200,
      readTime: 4,
      publishedAt: new Date("2024-02-10"),
    },
    {
      title: "Upcoming Events Calendar for 2024",
      slug: "upcoming-events-calendar-2024",
      excerpt: "Mark your calendars! Here's our complete lineup of events, workshops, and conferences for 2024.",
      content: `# Upcoming Events Calendar for 2024

We have an exciting year ahead with events planned across the globe. Here's your complete guide to what's coming up.

## Q1 Events

- **March 15**: Virtual Community Summit
- **March 22**: Regional Workshop - North America

## Q2 Events

- **April 5-7**: Global Conference 2024 (Amsterdam)
- **May 12**: Youth Leadership Forum
- **June 3**: Sovereignty Workshop Series Begins

## Q3 Events

- **July 15-17**: Summer Institute
- **August 20**: Community Organizing Training
- **September 8**: International Day of Action

## Q4 Events

- **October 10-12**: Annual General Assembly
- **November 15**: Year-End Celebration

## Registration

All events are open to members. Early registration is recommended as space is limited.`,
      author: "Events Team",
      categoryId: createdCategories["news"],
      tagSlugs: ["community", "empowerment"],
      status: "PUBLISHED" as const,
      featured: false,
      views: 750,
      readTime: 3,
      publishedAt: new Date("2024-01-25"),
    },
    {
      title: "New Resource Library Now Available",
      slug: "new-resource-library-available",
      excerpt: "We've launched our comprehensive resource library with hundreds of documents, guides, and tools.",
      content: `# New Resource Library Now Available

Our new resource library is now live and accessible to all members. This comprehensive collection represents years of research and collaboration.

## What's Included

- Foundational documents and ordinances
- Community organizing toolkits
- Legal reference guides
- Educational materials in 12 languages
- Template documents for local initiatives

## How to Access

Simply log in to your account and navigate to the Resources section. All materials are available for download at no cost to members.

## Contributing

Have resources to share? We welcome submissions from community members. Contact our team to contribute your knowledge and expertise.

This library will continue to grow with new additions every month.`,
      author: "Resources Team",
      categoryId: createdCategories["news"],
      tagSlugs: ["community", "empowerment"],
      status: "PUBLISHED" as const,
      featured: false,
      views: 650,
      readTime: 3,
      publishedAt: new Date("2024-01-10"),
    },

    // === UPDATES CATEGORY (5 posts) ===
    {
      title: "Platform Update: New Community Features",
      slug: "platform-update-community-features",
      excerpt: "We've added exciting new features to help you connect and collaborate with community members worldwide.",
      content: `# Platform Update: New Community Features

We're excited to announce several new features designed to enhance your experience and strengthen community connections.

## New Features

### Enhanced Messaging
Direct messaging between members with improved privacy controls and group chat capabilities.

### Event Calendar
Integrated calendar showing all upcoming events with RSVP functionality and reminders.

### Resource Sharing
Easily share documents and resources with specific groups or the entire community.

### Discussion Forums
New topic-based forums for in-depth conversations on issues that matter to you.

## Coming Soon

- Mobile app improvements
- Video conferencing integration
- Multi-language support expansion

We value your feedback—let us know what you think!`,
      author: "Development Team",
      categoryId: createdCategories["updates"],
      tagSlugs: ["community", "change"],
      status: "PUBLISHED" as const,
      featured: false,
      views: 890,
      readTime: 4,
      publishedAt: new Date("2024-03-05"),
    },
    {
      title: "Security Update: Enhanced Protection Measures",
      slug: "security-update-enhanced-protection",
      excerpt: "Your security is our priority. Learn about the new measures we've implemented to protect your data.",
      content: `# Security Update: Enhanced Protection Measures

We take your privacy and security seriously. Here's what we've done to better protect your information.

## New Security Features

- Two-factor authentication (2FA) now available
- Enhanced encryption for all communications
- Improved password requirements
- Session management tools
- Real-time security alerts

## Best Practices

We recommend all members:

1. Enable two-factor authentication
2. Use a unique, strong password
3. Review your connected devices regularly
4. Report any suspicious activity immediately

## Our Commitment

We will never share your data with third parties without your explicit consent. Your trust is essential to our mission.`,
      author: "Security Team",
      categoryId: createdCategories["updates"],
      tagSlugs: ["community"],
      status: "PUBLISHED" as const,
      featured: false,
      views: 560,
      readTime: 3,
      publishedAt: new Date("2024-02-28"),
    },
    {
      title: "Mobile App Version 2.0 Released",
      slug: "mobile-app-version-2-released",
      excerpt: "Our completely redesigned mobile app is now available for iOS and Android with improved performance and new features.",
      content: `# Mobile App Version 2.0 Released

The wait is over! Our completely redesigned mobile app is now available for download.

## What's New

- **Redesigned Interface**: Cleaner, more intuitive navigation
- **Offline Mode**: Access key resources without internet
- **Push Notifications**: Stay updated on important news and events
- **Faster Performance**: 50% faster load times
- **Battery Optimization**: Reduced power consumption

## Download Now

- iOS: Available on the App Store
- Android: Available on Google Play

## Feedback Welcome

We're constantly improving based on your feedback. Rate us and let us know what features you'd like to see next!`,
      author: "Mobile Team",
      categoryId: createdCategories["updates"],
      tagSlugs: ["community"],
      status: "PUBLISHED" as const,
      featured: false,
      views: 1200,
      readTime: 3,
      publishedAt: new Date("2024-02-15"),
    },
    {
      title: "Website Redesign: Better User Experience",
      slug: "website-redesign-better-ux",
      excerpt: "We've completely redesigned our website to make it easier to find what you need and connect with others.",
      content: `# Website Redesign: Better User Experience

Welcome to our newly redesigned website! We've made significant improvements to enhance your experience.

## Key Improvements

- **Simplified Navigation**: Find what you need in fewer clicks
- **Mobile Optimization**: Better experience on all devices
- **Faster Loading**: Optimized for speed
- **Accessibility**: WCAG 2.1 compliant
- **Modern Design**: Clean, professional appearance

## New Sections

- Enhanced member directory
- Improved resource library
- Interactive community map
- Integrated event registration

## Feedback

We want to hear from you! Use the feedback button on any page to share your thoughts and suggestions.`,
      author: "Web Team",
      categoryId: createdCategories["updates"],
      tagSlugs: ["community"],
      status: "PUBLISHED" as const,
      featured: false,
      views: 780,
      readTime: 3,
      publishedAt: new Date("2024-01-30"),
    },
    {
      title: "API Updates for Developers",
      slug: "api-updates-developers",
      excerpt: "New API endpoints and documentation for developers building on our platform.",
      content: `# API Updates for Developers

We've expanded our API to support more integrations and custom applications.

## New Endpoints

- Community data access
- Event management
- Resource library integration
- User authentication (OAuth 2.0)
- Webhook support

## Documentation

Complete API documentation is now available at our developer portal, including:

- Getting started guides
- Code examples in multiple languages
- Rate limiting information
- Best practices

## Developer Community

Join our developer community to share ideas, ask questions, and collaborate on projects.`,
      author: "API Team",
      categoryId: createdCategories["updates"],
      tagSlugs: ["community"],
      status: "PUBLISHED" as const,
      featured: false,
      views: 340,
      readTime: 3,
      publishedAt: new Date("2024-01-18"),
    },

    // === RESOURCES CATEGORY (5 posts) ===
    {
      title: "Complete Guide to Community Organizing",
      slug: "complete-guide-community-organizing",
      excerpt: "Everything you need to know about building and maintaining effective community organizations.",
      content: `# Complete Guide to Community Organizing

This comprehensive guide covers all aspects of building and maintaining successful community organizations.

## Getting Started

### Define Your Mission
A clear mission statement is the foundation of any successful organization. It should be:
- Specific and actionable
- Inspiring and motivating
- Achievable but ambitious

### Build Your Core Team
Start with 5-10 committed individuals who share your vision and bring diverse skills.

### Create Structure
Establish clear roles, responsibilities, and decision-making processes.

## Growing Your Organization

### Outreach Strategies
- Community events and meetings
- Social media campaigns
- Partnership development
- Word of mouth

### Member Retention
- Regular communication
- Meaningful involvement opportunities
- Recognition and appreciation
- Continuous learning

## Measuring Success

Track your progress with:
- Membership numbers
- Event attendance
- Action outcomes
- Community impact`,
      author: "Education Team",
      categoryId: createdCategories["resources"],
      tagSlugs: ["community", "grassroots", "empowerment"],
      status: "PUBLISHED" as const,
      featured: false,
      views: 3200,
      readTime: 10,
      publishedAt: new Date("2024-03-08"),
    },
    {
      title: "Legal Framework Reference Guide",
      slug: "legal-framework-reference-guide",
      excerpt: "Understanding the legal frameworks that protect sovereignty and enable community action.",
      content: `# Legal Framework Reference Guide

This guide provides an overview of the key legal frameworks relevant to our work.

## International Law

### United Nations Charter
The foundational document establishing principles of sovereign equality and non-intervention.

### Universal Declaration of Human Rights
Protects fundamental rights including self-determination and freedom of association.

### International Covenants
- Civil and Political Rights
- Economic, Social and Cultural Rights

## National Frameworks

### Constitutional Protections
Most national constitutions include protections for:
- Freedom of assembly
- Freedom of speech
- Right to organize

### Local Regulations
Understanding and working within local legal frameworks is essential for effective action.

## Practical Application

This guide includes templates and checklists for ensuring your activities remain within legal bounds.`,
      author: "Legal Team",
      categoryId: createdCategories["resources"],
      tagSlugs: ["governance", "international-law", "sovereignty"],
      status: "PUBLISHED" as const,
      featured: false,
      views: 2100,
      readTime: 8,
      publishedAt: new Date("2024-02-25"),
    },
    {
      title: "Digital Security Toolkit",
      slug: "digital-security-toolkit",
      excerpt: "Protect yourself and your community online with these essential digital security practices.",
      content: `# Digital Security Toolkit

In today's digital world, security is everyone's responsibility. This toolkit provides essential guidance.

## Password Security

- Use unique passwords for every account
- Minimum 12 characters recommended
- Consider using a password manager
- Enable two-factor authentication everywhere

## Communication Security

### Encrypted Messaging
Use end-to-end encrypted messaging apps for sensitive communications.

### Email Security
- Use encrypted email services
- Be cautious of phishing attempts
- Verify sender identity

## Device Security

- Keep software updated
- Use antivirus software
- Enable device encryption
- Regular backups

## Organizational Practices

- Security training for all members
- Clear data handling policies
- Regular security audits
- Incident response plans`,
      author: "Security Team",
      categoryId: createdCategories["resources"],
      tagSlugs: ["community", "empowerment"],
      status: "PUBLISHED" as const,
      featured: false,
      views: 1800,
      readTime: 6,
      publishedAt: new Date("2024-02-12"),
    },
    {
      title: "Grant Writing Success Guide",
      slug: "grant-writing-success-guide",
      excerpt: "Learn how to write winning grant proposals to fund your community initiatives.",
      content: `# Grant Writing Success Guide

Securing funding is often essential for community initiatives. This guide will help you succeed.

## Research Phase

### Finding Opportunities
- Foundation directories
- Government grant databases
- Corporate giving programs
- Community foundations

### Eligibility Check
Carefully review requirements before investing time in an application.

## Writing Your Proposal

### Key Components
1. Executive Summary
2. Problem Statement
3. Project Description
4. Budget
5. Evaluation Plan
6. Sustainability Plan

### Tips for Success
- Be specific and concrete
- Use data and evidence
- Tell a compelling story
- Follow guidelines exactly
- Get feedback before submitting

## Common Mistakes to Avoid

- Vague objectives
- Unrealistic budgets
- Missing deadlines
- Ignoring guidelines`,
      author: "Funding Team",
      categoryId: createdCategories["resources"],
      tagSlugs: ["community", "empowerment"],
      status: "PUBLISHED" as const,
      featured: false,
      views: 1500,
      readTime: 7,
      publishedAt: new Date("2024-01-28"),
    },
    {
      title: "Public Speaking and Presentation Skills",
      slug: "public-speaking-presentation-skills",
      excerpt: "Develop your ability to communicate effectively and inspire others through public speaking.",
      content: `# Public Speaking and Presentation Skills

Effective communication is essential for community leaders. This guide will help you improve.

## Preparation

### Know Your Audience
Understand who you're speaking to and tailor your message accordingly.

### Structure Your Talk
1. Hook - Grab attention
2. Problem - Define the issue
3. Solution - Present your ideas
4. Call to Action - What should they do?

## Delivery Techniques

### Body Language
- Make eye contact
- Use purposeful gestures
- Stand confidently
- Move intentionally

### Voice
- Vary your pace and volume
- Pause for emphasis
- Speak clearly
- Project confidence

## Managing Nerves

- Practice thoroughly
- Know your material
- Arrive early
- Connect with your audience
- Remember: they want you to succeed`,
      author: "Training Team",
      categoryId: createdCategories["resources"],
      tagSlugs: ["community", "empowerment"],
      status: "PUBLISHED" as const,
      featured: false,
      views: 1100,
      readTime: 5,
      publishedAt: new Date("2024-01-15"),
    },

    // === COMMUNITY CATEGORY (5 posts) ===
    {
      title: "Community Spotlight: Grassroots Success in Brazil",
      slug: "community-spotlight-brazil-success",
      excerpt: "How one community in Brazil organized to protect their land rights and preserve their way of life.",
      content: `# Community Spotlight: Grassroots Success in Brazil

In the heart of Brazil, a remarkable story of community organizing has unfolded. Here's how they did it.

## The Challenge

A small community in rural Brazil faced the threat of displacement due to a large development project. With limited resources and no legal representation, they seemed powerless.

## The Solution

### Building Unity
The community came together, setting aside differences to focus on their common cause.

### Finding Allies
They connected with:
- Legal aid organizations
- International human rights groups
- Media outlets
- Other affected communities

### Strategic Action
- Documented their historical land use
- Mobilized public support
- Engaged with government officials
- Maintained peaceful resistance

## The Outcome

After 18 months of sustained effort, the community won formal recognition of their land rights. Their success has inspired similar communities across the region.

## Lessons Learned

- Unity is strength
- Persistence pays off
- Strategic partnerships multiply impact
- Documentation is essential`,
      author: "Community Team",
      categoryId: createdCategories["community"],
      tagSlugs: ["community", "grassroots", "change", "empowerment"],
      status: "PUBLISHED" as const,
      featured: false,
      views: 2800,
      readTime: 7,
      publishedAt: new Date("2024-03-10"),
    },
    {
      title: "Member Profile: Sarah Chen's Journey",
      slug: "member-profile-sarah-chen",
      excerpt: "Meet Sarah Chen, a community organizer who has helped establish 12 local chapters in the Pacific Northwest.",
      content: `# Member Profile: Sarah Chen's Journey

Sarah Chen joined New World Alliances three years ago as a volunteer. Today, she's one of our most impactful community organizers.

## Getting Started

"I was looking for a way to make a difference," Sarah recalls. "When I found NWA, I knew this was where I belonged."

## Building Networks

Sarah started by organizing monthly meetups in her hometown of Portland. Within a year, she had established a thriving local chapter with over 200 active members.

## Expanding Impact

Not content to stop there, Sarah began reaching out to neighboring communities:

- Seattle chapter: 150 members
- Vancouver (BC) chapter: 120 members
- Eugene chapter: 80 members

## Her Secret

"I focus on relationships," Sarah explains. "Every member has something valuable to contribute. My job is to help them find their place."

## Advice for New Organizers

"Start small, think big, and never underestimate the power of showing up consistently."

Sarah continues to inspire and mentor new organizers across the region.`,
      author: "Member Team",
      categoryId: createdCategories["community"],
      tagSlugs: ["community", "grassroots", "empowerment"],
      status: "PUBLISHED" as const,
      featured: false,
      views: 1400,
      readTime: 5,
      publishedAt: new Date("2024-02-22"),
    },
    {
      title: "Youth Leadership: The Next Generation",
      slug: "youth-leadership-next-generation",
      excerpt: "Young people are leading the charge for change. Here's how we're supporting youth leadership.",
      content: `# Youth Leadership: The Next Generation

The future belongs to those who prepare for it today. That's why youth leadership is central to our mission.

## Youth Programs

### Leadership Academy
Our annual leadership academy trains 100+ young people in:
- Community organizing
- Public speaking
- Project management
- Advocacy techniques

### Mentorship Program
Experienced leaders are paired with emerging youth leaders for guidance and support.

### Youth Council
Our youth council provides input on organizational strategy and programming.

## Success Stories

- Marcus, 22: Founded environmental justice group in Detroit
- Aisha, 19: Organized voter registration drive reaching 5,000 youth
- Liam, 24: Built network of 15 campus chapters

## Get Involved

Youth programs are open to members aged 16-30. Applications for the next Leadership Academy cohort are now open!`,
      author: "Youth Team",
      categoryId: createdCategories["community"],
      tagSlugs: ["community", "grassroots", "empowerment"],
      status: "PUBLISHED" as const,
      featured: false,
      views: 1600,
      readTime: 5,
      publishedAt: new Date("2024-02-08"),
    },
    {
      title: "Regional Network: Africa Rising",
      slug: "regional-network-africa-rising",
      excerpt: "Our African regional network has grown to include 25 countries. Here's an update on their incredible work.",
      content: `# Regional Network: Africa Rising

Our African regional network has experienced remarkable growth and impact over the past year.

## Growth Highlights

- 25 countries now represented
- 15,000+ active members
- 50 local chapters
- 200+ community projects

## Key Initiatives

### West Africa
Community health programs reaching 50,000 people in rural areas.

### East Africa
Youth entrepreneurship training with 2,000 graduates.

### Southern Africa
Land rights advocacy supporting 30 communities.

### North Africa
Digital literacy programs empowering women.

## Regional Leadership

Our Africa Regional Council provides strategic guidance and coordinates cross-border initiatives.

## Looking Ahead

Plans for 2024 include expanding to 5 new countries and launching a pan-African youth network.`,
      author: "Regional Team",
      categoryId: createdCategories["community"],
      tagSlugs: ["community", "grassroots", "change"],
      status: "PUBLISHED" as const,
      featured: false,
      views: 1900,
      readTime: 6,
      publishedAt: new Date("2024-01-20"),
    },
    {
      title: "Volunteer Appreciation: Celebrating Our Heroes",
      slug: "volunteer-appreciation-celebrating-heroes",
      excerpt: "This month we recognize the incredible volunteers who make our work possible.",
      content: `# Volunteer Appreciation: Celebrating Our Heroes

Behind every successful initiative are dedicated volunteers. This month, we celebrate them.

## By the Numbers

- 5,000+ active volunteers worldwide
- 250,000 volunteer hours contributed last year
- 45 countries represented
- Ages 16 to 85

## Volunteer Spotlight

### Maria Santos - Brazil
Maria has translated 50+ documents into Portuguese, making resources accessible to thousands.

### James Okonkwo - Nigeria
James organized 20 community events last year, reaching over 3,000 people.

### Dr. Aisha Rahman - UK
Aisha provides free legal consultations to members navigating complex legal situations.

### Chen Wei - China
Wei manages our Chinese-language social media, growing our following to 100,000+.

## Thank You

To all our volunteers: your dedication and passion inspire us every day. You are the heart of our movement.`,
      author: "Volunteer Team",
      categoryId: createdCategories["community"],
      tagSlugs: ["community", "grassroots", "empowerment"],
      status: "PUBLISHED" as const,
      featured: false,
      views: 1200,
      readTime: 4,
      publishedAt: new Date("2024-01-05"),
    },

    // === SOVEREIGNTY CATEGORY (5 posts) ===
    {
      title: "Understanding Sovereignty in Modern Governance",
      slug: "understanding-sovereignty-modern-governance",
      excerpt: "An exploration of how nations can maintain their sovereignty while participating in global cooperation.",
      content: `# Understanding Sovereignty in Modern Governance

In an era of increasing global interconnection, the concept of sovereignty has never been more critical—or more complex.

## The Foundation of Sovereign Rights

Sovereignty is the fundamental right of nations and peoples to self-determination. This right is enshrined in numerous international agreements.

### Key Principles

1. **Territorial Integrity**: The right of nations to govern within their recognized borders
2. **Self-Determination**: The ability of peoples to choose their political status
3. **Non-Intervention**: States should not interfere in internal affairs of others
4. **Equality of States**: All nations have equal rights under international law

## Balancing Act: Unity Without Uniformity

The challenge of our time is maintaining unity in global cooperation while preserving the diversity of sovereign nations.

## Moving Forward

True global cooperation enhances rather than diminishes national sovereignty. The goal is not homogenization, but a tapestry of nations working together while maintaining their unique identities.`,
      author: "New World Alliances Team",
      categoryId: createdCategories["sovereignty"],
      tagSlugs: ["sovereignty", "governance", "international-law", "cooperation"],
      status: "PUBLISHED" as const,
      featured: false,
      views: 1250,
      readTime: 8,
      publishedAt: new Date("2024-01-15"),
    },
    {
      title: "Reclaiming Local Governance",
      slug: "reclaiming-local-governance",
      excerpt: "Practical strategies for communities to reclaim and strengthen local governance structures.",
      content: `# Reclaiming Local Governance

Communities around the world are rediscovering their power to shape local governance. Here's how.

## Understanding Local Power

Local governance is the foundation of democracy. When communities control local decisions, they can:

- Protect community interests
- Ensure accountable leadership
- Direct resources to local needs
- Preserve local culture and values

## Strategies for Reclaiming Power

### Civic Engagement
- Attend local government meetings
- Run for local office
- Organize voter registration drives
- Build coalitions around local issues

### Community Organizing
- Identify shared concerns
- Develop collective solutions
- Build lasting organizations
- Train new leaders

### Legal Frameworks
- Understand local governance structures
- Know your rights
- Use legal tools effectively

## Case Studies

Communities in 15 countries have successfully reclaimed local governance using these strategies.`,
      author: "Governance Team",
      categoryId: createdCategories["sovereignty"],
      tagSlugs: ["sovereignty", "governance", "empowerment"],
      status: "PUBLISHED" as const,
      featured: false,
      views: 1800,
      readTime: 7,
      publishedAt: new Date("2024-02-18"),
    },
    {
      title: "International Law and Sovereign Rights",
      slug: "international-law-sovereign-rights",
      excerpt: "A practical guide to understanding how international law protects sovereign rights.",
      content: `# International Law and Sovereign Rights

International law provides crucial protections for sovereign rights. Here's what you need to know.

## Key Treaties and Agreements

### United Nations Charter
Establishes principles of sovereign equality and prohibits the use of force against territorial integrity.

### Vienna Convention
Defines the rules of diplomatic relations and protections for sovereign states.

### Human Rights Instruments
Universal Declaration of Human Rights and related covenants protect self-determination.

## Practical Applications

### Documentation
- Know which treaties your country has ratified
- Understand reporting requirements
- Monitor compliance

### Advocacy
- Use international forums
- File complaints with relevant bodies
- Build international coalitions

### Legal Action
- Domestic courts
- Regional human rights courts
- International tribunals

## Resources

This guide includes templates and checklists for utilizing international legal frameworks.`,
      author: "Legal Team",
      categoryId: createdCategories["sovereignty"],
      tagSlugs: ["sovereignty", "governance", "international-law"],
      status: "PUBLISHED" as const,
      featured: false,
      views: 1500,
      readTime: 9,
      publishedAt: new Date("2024-02-05"),
    },
    {
      title: "Economic Sovereignty in a Globalized World",
      slug: "economic-sovereignty-globalized-world",
      excerpt: "How nations can maintain economic independence while participating in global markets.",
      content: `# Economic Sovereignty in a Globalized World

Economic sovereignty is essential for true independence. Here's how nations can protect it.

## The Challenge

Global economic systems often undermine national sovereignty through:
- Conditional lending requirements
- Trade agreements that limit policy space
- Corporate influence over national decisions
- Currency manipulation

## Strategies for Economic Independence

### Diversification
- Multiple trading partners
- Varied economic sectors
- Alternative currencies

### Local Production
- Support local businesses
- Develop domestic industries
- Reduce import dependency

### Fair Trade
- Negotiate equitable agreements
- Protect workers and environment
- Maintain regulatory authority

### Financial Independence
- Develop local banking systems
- Avoid predatory lending
- Build foreign exchange reserves

## Success Stories

Several nations have successfully maintained economic sovereignty while engaging globally. Their lessons can guide others.`,
      author: "Economic Team",
      categoryId: createdCategories["sovereignty"],
      tagSlugs: ["sovereignty", "governance", "cooperation"],
      status: "PUBLISHED" as const,
      featured: false,
      views: 1300,
      readTime: 8,
      publishedAt: new Date("2024-01-22"),
    },
    {
      title: "Digital Sovereignty: Protecting Data and Identity",
      slug: "digital-sovereignty-protecting-data",
      excerpt: "In the digital age, protecting your data and digital identity is essential for sovereignty.",
      content: `# Digital Sovereignty: Protecting Data and Identity

As our lives move online, digital sovereignty becomes increasingly important.

## Why Digital Sovereignty Matters

Your data is:
- Personal and valuable
- Often exploited by corporations
- Vulnerable to surveillance
- Essential for autonomy

## Key Principles

### Data Ownership
You should control your own data—where it's stored, who can access it, and how it's used.

### Privacy Protection
The right to privacy extends to digital spaces. Encryption and anonymity tools protect this right.

### Infrastructure Independence
Communities and nations should have control over their digital infrastructure.

## Practical Steps

- Use open-source software
- Choose privacy-respecting services
- Support decentralized technologies
- Advocate for digital rights

## The Future

Digital sovereignty will only become more important. Communities that act now will be better positioned for the future.`,
      author: "Digital Team",
      categoryId: createdCategories["sovereignty"],
      tagSlugs: ["sovereignty", "empowerment"],
      status: "PUBLISHED" as const,
      featured: false,
      views: 1700,
      readTime: 6,
      publishedAt: new Date("2024-01-08"),
    },

    // === DIPLOMACY CATEGORY (5 posts) ===
    {
      title: "Diplomatic Architecture for the 21st Century",
      slug: "diplomatic-architecture-21st-century",
      excerpt: "Reimagining how diplomacy can serve liberation rather than control in our interconnected world.",
      content: `# Diplomatic Architecture for the 21st Century

Traditional diplomacy was built for a different era. Today, we need new frameworks that serve humanity's liberation.

## The Problem with Old Models

Existing diplomatic structures often:
- Prioritize state interests over human welfare
- Operate with limited transparency
- Exclude voices of ordinary people
- Serve established power structures

## A New Approach

New World Alliances proposes a diplomatic architecture that:

### Puts People First
Every diplomatic initiative should answer: Does this serve humanity's agency?

### Operates Transparently
No more backroom deals. Communities deserve to understand and participate.

### Preserves Sovereignty
Global cooperation should enhance, not diminish, sovereignty.

### Embraces Diversity
Unity does not require uniformity. Our model celebrates diversity.

## Implementation Strategy

1. Document and Translate
2. Educate and Empower
3. Connect and Collaborate
4. Advocate and Act

## Join the Conversation

This isn't about rejecting global cooperation—it's about reshaping it to serve humanity.`,
      author: "New World Alliances Team",
      categoryId: createdCategories["diplomacy"],
      tagSlugs: ["diplomacy", "cooperation", "transparency"],
      status: "PUBLISHED" as const,
      featured: false,
      views: 1560,
      readTime: 7,
      publishedAt: new Date("2024-02-15"),
    },
    {
      title: "People-Centered Diplomacy",
      slug: "people-centered-diplomacy",
      excerpt: "A new model of diplomacy that puts people at the center of international relations.",
      content: `# People-Centered Diplomacy

Traditional diplomacy serves states. People-centered diplomacy serves humanity.

## The Shift

### From State to People
- Traditional: State interests paramount
- People-centered: Human welfare primary

### From Secrecy to Transparency
- Traditional: Closed-door negotiations
- People-centered: Open, participatory processes

### From Elite to Inclusive
- Traditional: Professional diplomats only
- People-centered: Community voices included

## Implementation

### Community Diplomats
Training community members to engage in diplomatic processes.

### Open Forums
Creating spaces for public input on international agreements.

### Accountability Mechanisms
Ensuring diplomats answer to the people they affect.

## Case Studies

Several communities have successfully used people-centered diplomacy to influence international decisions.`,
      author: "Diplomacy Team",
      categoryId: createdCategories["diplomacy"],
      tagSlugs: ["diplomacy", "community", "transparency"],
      status: "PUBLISHED" as const,
      featured: false,
      views: 1400,
      readTime: 6,
      publishedAt: new Date("2024-02-28"),
    },
    {
      title: "Building International Coalitions",
      slug: "building-international-coalitions",
      excerpt: "How to build effective coalitions across borders to advance shared goals.",
      content: `# Building International Coalitions

No single community or nation can solve global challenges alone. Coalitions multiply our impact.

## Why Coalitions Matter

- Amplify voices
- Share resources
- Build solidarity
- Increase legitimacy
- Enable collective action

## Building Blocks

### Shared Vision
Start with common goals and values that unite diverse partners.

### Trust Building
Invest in relationships before asking for commitments.

### Clear Structure
Define roles, responsibilities, and decision-making processes.

### Effective Communication
Maintain regular, transparent communication across all partners.

## Common Challenges

- Language barriers
- Cultural differences
- Resource disparities
- Competing priorities

## Success Factors

- Patience and persistence
- Flexibility and adaptability
- Mutual respect
- Celebration of diversity

This guide includes templates for coalition agreements and communication plans.`,
      author: "Coalition Team",
      categoryId: createdCategories["diplomacy"],
      tagSlugs: ["diplomacy", "cooperation", "community"],
      status: "PUBLISHED" as const,
      featured: false,
      views: 1100,
      readTime: 7,
      publishedAt: new Date("2024-02-10"),
    },
    {
      title: "Negotiation Strategies for Communities",
      slug: "negotiation-strategies-communities",
      excerpt: "Practical negotiation techniques for communities engaging with governments and corporations.",
      content: `# Negotiation Strategies for Communities

Communities often negotiate from positions of apparent weakness. These strategies can level the playing field.

## Preparation

### Know Your BATNA
Best Alternative to Negotiated Agreement—know what you'll do if talks fail.

### Research the Other Side
Understand their interests, constraints, and decision-makers.

### Build Your Coalition
Stronger together—unite with allies before negotiating.

## During Negotiations

### Active Listening
Understand their concerns before advocating for yours.

### Interest-Based Negotiation
Focus on underlying interests, not positions.

### Creative Solutions
Look for win-win options that address both sides' needs.

### Strategic Concessions
Give something to get something—plan your concessions.

## Power Dynamics

- Use moral authority
- Leverage public opinion
- Document everything
- Maintain unity

## After Negotiations

- Get agreements in writing
- Monitor implementation
- Celebrate successes
- Learn from challenges`,
      author: "Training Team",
      categoryId: createdCategories["diplomacy"],
      tagSlugs: ["diplomacy", "community", "empowerment"],
      status: "PUBLISHED" as const,
      featured: false,
      views: 1300,
      readTime: 8,
      publishedAt: new Date("2024-01-25"),
    },
    {
      title: "Transparency in International Agreements",
      slug: "transparency-international-agreements",
      excerpt: "Why transparency in international agreements matters and how to advocate for it.",
      content: `# Transparency in International Agreements

International agreements affect everyone. Everyone should have a voice in shaping them.

## The Problem

Many international agreements are:
- Negotiated in secret
- Written in technical language
- Not subject to public input
- Difficult to access

## Why Transparency Matters

### Accountability
Public scrutiny ensures agreements serve public interests.

### Legitimacy
Open processes create broader support for outcomes.

### Quality
Diverse input improves agreements.

### Democracy
People affected by decisions should participate in making them.

## Advocating for Transparency

### Before Negotiations
- Demand public disclosure of negotiating positions
- Call for civil society participation
- Push for open meetings

### During Negotiations
- Monitor progress
- Report on developments
- Organize public pressure

### After Negotiations
- Demand full text publication
- Allow time for public review
- Enable meaningful input

## Tools

This guide includes templates for transparency advocacy campaigns.`,
      author: "Advocacy Team",
      categoryId: createdCategories["diplomacy"],
      tagSlugs: ["diplomacy", "transparency", "cooperation"],
      status: "PUBLISHED" as const,
      featured: false,
      views: 950,
      readTime: 6,
      publishedAt: new Date("2024-01-12"),
    },
  ];

  for (const postData of blogPostsData) {
    const { tagSlugs, ...postFields } = postData;
    const post = await prisma.blogPost.upsert({
      where: { slug: postFields.slug },
      update: {
        ...postFields,
        categoryId: postFields.categoryId,
      },
      create: {
        ...postFields,
        categoryId: postFields.categoryId,
      },
    });

    // Create tag relations
    for (const tagSlug of tagSlugs) {
      const tagId = createdTags[tagSlug];
      if (tagId) {
        await prisma.blogPostTag.upsert({
          where: {
            postId_tagId: { postId: post.id, tagId },
          },
          update: {},
          create: { postId: post.id, tagId },
        });
      }
    }
    console.log(`Created blog post: ${post.title}`);
  }

  // Note: Resources will be seeded after categories are created

  // Seed Humanitarian Projects
  const projects = [
    // AFRICA
    {
      title: "Solar Power for Congo Villages",
      slug: "solar-power-congo-villages",
      summary: "Bringing off-grid solar energy to remote villages in the Democratic Republic of Congo for self-reliance and sustainable development.",
      description: `This initiative brings clean, renewable solar energy to remote villages in the Democratic Republic of Congo that have never had access to electricity.

Our mission is to:
- Install solar panels in 50 village communities
- Provide solar-powered water pumps for clean drinking water
- Set up solar-powered community centers for education and healthcare
- Train local technicians for maintenance and repairs
- Enable small businesses to operate with reliable power

Each installation transforms lives by enabling children to study after dark, clinics to refrigerate medicines, and families to charge phones for communication.`,
      category: ProjectCategory.SOLAR_ENERGY,
      status: ProjectStatus.ACTIVE,
      tags: ["solar", "renewable-energy", "africa", "off-grid"],
      country: "Democratic Republic of Congo",
      countryCode: "CD",
      region: "Katanga Province",
      city: "Lubumbashi",
      latitude: -11.6608,
      longitude: 27.4794,
      organization: "African Solar Initiative",
      organizationType: "NGO",
      websiteUrl: "https://example.org/solar-congo",
      donateUrl: "https://example.org/donate/solar-congo",
      progress: 35,
      goalAmount: 15000000, // $150,000 in cents
      raisedAmount: 5250000,
      currency: "USD",
      donorCount: 312,
      beneficiaryCount: 15000,
      volunteerCount: 45,
      volunteerNeeded: 30,
      staffCount: 12,
      startDate: new Date("2024-01-15"),
      featured: true,
      isActive: true,
    },
    {
      title: "Clean Water Wells - Kenya",
      slug: "clean-water-wells-kenya",
      summary: "Drilling boreholes and building water infrastructure to provide clean drinking water to communities in rural Kenya.",
      description: `Access to clean water is a fundamental human right. This project drills deep boreholes and builds sustainable water infrastructure in rural Kenyan communities.

Our approach includes:
- Geological surveying to locate sustainable water sources
- Drilling boreholes with hand pumps and solar-powered pumps
- Building water storage tanks and distribution systems
- Training community water committees for maintenance
- Hygiene and sanitation education programs

Each well serves an average of 500 people and reduces waterborne diseases by up to 80% in the community.`,
      category: ProjectCategory.CLEAN_WATER,
      status: ProjectStatus.ACTIVE,
      tags: ["water", "wells", "kenya", "infrastructure"],
      country: "Kenya",
      countryCode: "KE",
      region: "Turkana County",
      city: "Lodwar",
      latitude: 3.1122,
      longitude: 35.5978,
      organization: "Water for Africa Foundation",
      organizationType: "NON_PROFIT",
      websiteUrl: "https://example.org/water-kenya",
      progress: 60,
      goalAmount: 8000000,
      raisedAmount: 4800000,
      currency: "USD",
      donorCount: 445,
      beneficiaryCount: 8500,
      volunteerCount: 28,
      volunteerNeeded: 15,
      staffCount: 8,
      startDate: new Date("2023-06-01"),
      featured: false,
      isActive: true,
    },
    {
      title: "Village Rebuilding - Mozambique",
      slug: "village-rebuilding-mozambique",
      summary: "Rebuilding homes and infrastructure in villages devastated by Cyclone Freddy in Mozambique.",
      description: `After Cyclone Freddy devastated communities in Mozambique, leaving thousands homeless, this project focuses on rebuilding resilient homes and infrastructure.

Our rebuilding efforts include:
- Constructing cyclone-resistant homes using local materials
- Rebuilding schools and health clinics
- Restoring agricultural land and providing seeds
- Creating sustainable drainage systems
- Training locals in disaster-resistant construction techniques

We work with local communities to build back better, ensuring structures can withstand future storms.`,
      category: ProjectCategory.DISASTER_RELIEF,
      status: ProjectStatus.ACTIVE,
      tags: ["disaster-relief", "housing", "mozambique", "cyclone"],
      country: "Mozambique",
      countryCode: "MZ",
      region: "Sofala Province",
      city: "Beira",
      latitude: -19.8436,
      longitude: 34.8389,
      organization: "ShelterBox International",
      organizationType: "NGO",
      progress: 45,
      goalAmount: 25000000,
      raisedAmount: 11250000,
      currency: "USD",
      donorCount: 892,
      beneficiaryCount: 4500,
      volunteerCount: 120,
      volunteerNeeded: 50,
      staffCount: 25,
      startDate: new Date("2024-02-01"),
      featured: false,
      isActive: true,
    },
    {
      title: "Medical Clinic - Rural Nigeria",
      slug: "medical-clinic-rural-nigeria",
      summary: "Establishing a fully-equipped medical clinic to serve underserved communities in rural Nigeria.",
      description: `This project establishes a comprehensive medical clinic serving communities that previously had to travel over 50km for basic healthcare.

The clinic provides:
- Primary healthcare services
- Maternal and child health services
- Vaccination programs
- Minor surgical procedures
- Pharmacy services
- Health education programs

We train local health workers and ensure the clinic can operate sustainably through community support and partnerships.`,
      category: ProjectCategory.MEDICAL,
      status: ProjectStatus.ACTIVE,
      tags: ["healthcare", "clinic", "nigeria", "medical"],
      country: "Nigeria",
      countryCode: "NG",
      region: "Kaduna State",
      city: "Zaria",
      latitude: 11.0855,
      longitude: 7.7199,
      organization: "Doctors for Development",
      organizationType: "NGO",
      progress: 70,
      goalAmount: 12000000,
      raisedAmount: 8400000,
      currency: "USD",
      donorCount: 567,
      beneficiaryCount: 25000,
      volunteerCount: 15,
      volunteerNeeded: 10,
      staffCount: 18,
      startDate: new Date("2023-09-01"),
      featured: false,
      isActive: true,
    },
    {
      title: "School Construction - Tanzania",
      slug: "school-construction-tanzania",
      summary: "Building primary schools in rural Tanzania to provide education access to children who currently walk hours to attend school.",
      description: `Education is the foundation for breaking the cycle of poverty. This project builds primary schools in remote Tanzanian villages where children currently walk hours each way to attend school.

Each school includes:
- Six classrooms with proper ventilation and lighting
- Administrative block and staff room
- Library and computer room (solar-powered)
- Kitchen and dining hall
- Separate latrines for boys and girls
- Rainwater harvesting system
- Sports field

We also provide teacher training and educational materials to ensure quality education.`,
      category: ProjectCategory.EDUCATION,
      status: ProjectStatus.ACTIVE,
      tags: ["education", "school", "tanzania", "children"],
      country: "Tanzania",
      countryCode: "TZ",
      region: "Dodoma Region",
      city: "Dodoma",
      latitude: -6.1630,
      longitude: 35.7516,
      organization: "Education Without Borders",
      organizationType: "NON_PROFIT",
      progress: 55,
      goalAmount: 18000000,
      raisedAmount: 9900000,
      currency: "USD",
      donorCount: 423,
      beneficiaryCount: 800,
      volunteerCount: 35,
      volunteerNeeded: 20,
      staffCount: 10,
      startDate: new Date("2024-01-01"),
      featured: false,
      isActive: true,
    },
    // ASIA
    {
      title: "Refugee Food Program - Bangladesh",
      slug: "refugee-food-bangladesh",
      summary: "Providing nutritious meals to Rohingya refugee families in the world's largest refugee camp.",
      description: `The Rohingya refugee crisis has created the world's largest refugee camp in Cox's Bazar, Bangladesh. This program provides essential food assistance to families who have fled persecution.

Our program includes:
- Daily meal distribution to 5,000 families
- Nutritional supplements for children and pregnant women
- Community kitchen facilities
- Sustainable vegetable gardens within the camp
- Vocational training in food production

We work closely with local partners to ensure culturally appropriate meals and sustainable operations.`,
      category: ProjectCategory.FOOD_AID,
      status: ProjectStatus.ACTIVE,
      tags: ["food", "refugees", "bangladesh", "rohingya"],
      country: "Bangladesh",
      countryCode: "BD",
      region: "Cox's Bazar District",
      city: "Cox's Bazar",
      latitude: 21.4272,
      longitude: 92.0059,
      organization: "World Food Aid",
      organizationType: "NGO",
      progress: 80,
      goalAmount: 5000000,
      raisedAmount: 4000000,
      currency: "USD",
      donorCount: 2341,
      beneficiaryCount: 25000,
      volunteerCount: 200,
      volunteerNeeded: 100,
      staffCount: 45,
      startDate: new Date("2022-01-01"),
      featured: false,
      isActive: true,
    },
    {
      title: "Earthquake Recovery - Nepal",
      slug: "earthquake-recovery-nepal",
      summary: "Rebuilding homes and schools destroyed by earthquakes in remote Nepalese mountain villages.",
      description: `Following devastating earthquakes, many remote villages in Nepal lost their homes and schools. This project focuses on rebuilding using earthquake-resistant techniques.

Our recovery efforts include:
- Building earthquake-resistant homes for 200 families
- Reconstructing 3 village schools
- Training local masons in seismic-resistant construction
- Restoring agricultural terraces and irrigation
- Establishing emergency supply caches

The remote locations require innovative solutions including helicopter transport for materials.`,
      category: ProjectCategory.DISASTER_RELIEF,
      status: ProjectStatus.ACTIVE,
      tags: ["earthquake", "recovery", "nepal", "housing"],
      country: "Nepal",
      countryCode: "NP",
      region: "Gorkha District",
      city: "Barpak",
      latitude: 28.2000,
      longitude: 84.6167,
      organization: "Himalayan Relief Foundation",
      organizationType: "NGO",
      progress: 50,
      goalAmount: 30000000,
      raisedAmount: 15000000,
      currency: "USD",
      donorCount: 1567,
      beneficiaryCount: 1200,
      volunteerCount: 85,
      volunteerNeeded: 40,
      staffCount: 20,
      startDate: new Date("2023-04-01"),
      featured: false,
      isActive: true,
    },
    {
      title: "Floating Schools - Cambodia",
      slug: "floating-schools-cambodia",
      summary: "Providing education to children in floating villages on Tonle Sap Lake through boat-based schools.",
      description: `On Cambodia's Tonle Sap Lake, entire communities live in floating villages with no access to education. Our floating schools bring education directly to these children.

The program features:
- Solar-powered floating classroom boats
- Mobile libraries visiting different villages
- Trained teachers from local communities
- Nutrition programs for students
- Adult literacy classes in evenings

Each boat serves 3-4 villages on a rotating schedule, reaching children who would otherwise have no access to education.`,
      category: ProjectCategory.EDUCATION,
      status: ProjectStatus.ACTIVE,
      tags: ["education", "floating-schools", "cambodia", "tonle-sap"],
      country: "Cambodia",
      countryCode: "KH",
      region: "Siem Reap Province",
      city: "Tonle Sap",
      latitude: 13.0000,
      longitude: 104.0000,
      organization: "Floating Education Initiative",
      organizationType: "NGO",
      progress: 65,
      goalAmount: 6000000,
      raisedAmount: 3900000,
      currency: "USD",
      donorCount: 312,
      beneficiaryCount: 1500,
      volunteerCount: 25,
      volunteerNeeded: 15,
      staffCount: 12,
      startDate: new Date("2023-08-01"),
      featured: false,
      isActive: true,
    },
    {
      title: "Micro-Hydro Power - Sri Lanka",
      slug: "micro-hydro-sri-lanka",
      summary: "Installing micro-hydroelectric systems in remote Sri Lankan villages to provide clean, reliable electricity.",
      description: `Using the natural power of mountain streams, we install micro-hydro systems that provide 24/7 electricity to remote villages not connected to the national grid.

Each installation provides:
- Clean electricity for 50-100 households
- Power for small businesses and cottage industries
- Evening lighting for schools and community centers
- Reduced dependency on kerosene and diesel
- Zero carbon emissions

Local technicians are trained to maintain the systems, creating skilled jobs and ensuring long-term sustainability.`,
      category: ProjectCategory.SOLAR_ENERGY,
      status: ProjectStatus.ACTIVE,
      tags: ["renewable-energy", "hydro", "sri-lanka", "electricity"],
      country: "Sri Lanka",
      countryCode: "LK",
      region: "Central Province",
      city: "Nuwara Eliya",
      latitude: 6.9497,
      longitude: 80.7891,
      organization: "Renewable Energy for All",
      organizationType: "NON_PROFIT",
      progress: 40,
      goalAmount: 10000000,
      raisedAmount: 4000000,
      currency: "USD",
      donorCount: 278,
      beneficiaryCount: 3000,
      volunteerCount: 18,
      volunteerNeeded: 12,
      staffCount: 8,
      startDate: new Date("2024-02-15"),
      featured: false,
      isActive: true,
    },
    // AMERICAS
    {
      title: "Rainwater Harvesting - Mexico",
      slug: "rainwater-harvesting-mexico",
      summary: "Building rainwater collection systems in drought-prone communities in central Mexico.",
      description: `In regions facing severe drought, we help communities build rainwater harvesting systems that provide water throughout the dry season.

Each system includes:
- Roof collection systems on homes and community buildings
- First-flush diverters for water quality
- Ferrocement storage tanks (10,000-50,000 liters)
- Filtration and purification systems
- Gravity-fed distribution to households

The systems are built by local community members, creating jobs and ensuring ownership.`,
      category: ProjectCategory.CLEAN_WATER,
      status: ProjectStatus.ACTIVE,
      tags: ["water", "rainwater", "mexico", "drought"],
      country: "Mexico",
      countryCode: "MX",
      region: "Guanajuato",
      city: "San Miguel de Allende",
      latitude: 20.9144,
      longitude: -100.7442,
      organization: "Water Harvesting International",
      organizationType: "NGO",
      progress: 55,
      goalAmount: 7500000,
      raisedAmount: 4125000,
      currency: "USD",
      donorCount: 389,
      beneficiaryCount: 4500,
      volunteerCount: 42,
      volunteerNeeded: 20,
      staffCount: 10,
      startDate: new Date("2023-11-01"),
      featured: false,
      isActive: true,
    },
    {
      title: "Community Health Workers - Guatemala",
      slug: "community-health-guatemala",
      summary: "Training and equipping local health workers to provide basic healthcare in remote Mayan communities.",
      description: `In remote highland communities where healthcare facilities are days away, we train and equip local health workers to provide essential care.

The program provides:
- 6-month training program for community health workers
- Medical kits with essential supplies and medications
- Mobile phones for telemedicine consultations
- Regular supervision and continuing education
- Emergency evacuation protocols

Each trained health worker serves approximately 500 people, providing basic care, health education, and referrals.`,
      category: ProjectCategory.MEDICAL,
      status: ProjectStatus.ACTIVE,
      tags: ["healthcare", "training", "guatemala", "mayan"],
      country: "Guatemala",
      countryCode: "GT",
      region: "Quiché Department",
      city: "Santa Cruz del Quiché",
      latitude: 15.0289,
      longitude: -91.1486,
      organization: "Maya Health Alliance",
      organizationType: "NGO",
      progress: 75,
      goalAmount: 5000000,
      raisedAmount: 3750000,
      currency: "USD",
      donorCount: 445,
      beneficiaryCount: 12000,
      volunteerCount: 30,
      volunteerNeeded: 15,
      staffCount: 15,
      startDate: new Date("2023-05-01"),
      featured: false,
      isActive: true,
    },
    {
      title: "Hurricane Recovery - Puerto Rico",
      slug: "hurricane-recovery-puerto-rico",
      summary: "Rebuilding resilient infrastructure in Puerto Rican communities affected by Hurricane Maria.",
      description: `Years after Hurricane Maria, many Puerto Rican communities are still recovering. This project focuses on building back stronger and more resilient.

Our efforts include:
- Solar panel installations for community resilience
- Rainwater collection and filtration systems
- Strengthening community centers as emergency shelters
- Micro-grid installations for critical facilities
- Training community emergency response teams

The goal is to ensure communities can weather future storms with minimal disruption.`,
      category: ProjectCategory.DISASTER_RELIEF,
      status: ProjectStatus.ACTIVE,
      tags: ["hurricane", "recovery", "puerto-rico", "resilience"],
      country: "Puerto Rico",
      countryCode: "PR",
      region: "Central Mountains",
      city: "Aibonito",
      latitude: 18.1408,
      longitude: -66.2658,
      organization: "Resilient Caribbean Initiative",
      organizationType: "NON_PROFIT",
      progress: 60,
      goalAmount: 20000000,
      raisedAmount: 12000000,
      currency: "USD",
      donorCount: 1234,
      beneficiaryCount: 8000,
      volunteerCount: 150,
      volunteerNeeded: 50,
      staffCount: 22,
      startDate: new Date("2023-01-01"),
      featured: false,
      isActive: true,
    },
    // MIDDLE EAST
    {
      title: "Mobile Medical Clinic - Syria",
      slug: "mobile-clinic-syria",
      summary: "Operating mobile medical clinics to provide healthcare in conflict-affected areas of Syria.",
      description: `In areas of Syria where healthcare infrastructure has been destroyed, our mobile clinics bring essential medical care directly to displaced populations.

The mobile clinics provide:
- Primary healthcare consultations
- Chronic disease management
- Maternal and child health services
- Mental health support
- Medication distribution
- Emergency referrals

Each clinic serves multiple locations on a rotating schedule, reaching populations with no other access to healthcare.`,
      category: ProjectCategory.MEDICAL,
      status: ProjectStatus.ACTIVE,
      tags: ["healthcare", "conflict", "syria", "mobile-clinic"],
      country: "Syria",
      countryCode: "SY",
      region: "Northwest Syria",
      city: "Idlib",
      latitude: 35.9310,
      longitude: 36.6425,
      organization: "Doctors Without Borders",
      organizationType: "NGO",
      progress: 85,
      goalAmount: 35000000,
      raisedAmount: 29750000,
      currency: "USD",
      donorCount: 4567,
      beneficiaryCount: 75000,
      volunteerCount: 80,
      volunteerNeeded: 40,
      staffCount: 65,
      startDate: new Date("2022-01-01"),
      featured: false,
      isActive: true,
    },
    {
      title: "Water for Gaza",
      slug: "water-gaza",
      summary: "Providing emergency water access and sanitation facilities for families affected by the ongoing crisis.",
      description: `The humanitarian crisis in Gaza has severely damaged water infrastructure. This project provides emergency water access and sanitation for affected families.

Our response includes:
- Water trucking to displaced families
- Portable water filtration units
- Emergency latrine construction
- Water storage tank installation
- Hygiene kit distribution

Every day of operation provides clean water to thousands of people in desperate need.`,
      category: ProjectCategory.CLEAN_WATER,
      status: ProjectStatus.ACTIVE,
      tags: ["water", "emergency", "gaza", "humanitarian"],
      country: "Palestine",
      countryCode: "PS",
      region: "Gaza Strip",
      city: "Gaza City",
      latitude: 31.3891,
      longitude: 34.3522,
      organization: "UNICEF",
      organizationType: "UN_AGENCY",
      progress: 70,
      goalAmount: 50000000,
      raisedAmount: 35000000,
      currency: "USD",
      donorCount: 8901,
      beneficiaryCount: 150000,
      volunteerCount: 120,
      volunteerNeeded: 80,
      staffCount: 45,
      startDate: new Date("2023-10-01"),
      featured: false,
      isActive: true,
    },
    {
      title: "Refugee Education - Lebanon",
      slug: "refugee-education-lebanon",
      summary: "Providing education for Syrian refugee children in informal settlements across Lebanon.",
      description: `Syrian refugee children in Lebanon often have no access to formal education. Our program creates learning opportunities in informal settlements.

The program includes:
- Tent-based classrooms in settlements
- Trained teachers from refugee communities
- Accelerated learning programs
- Psychosocial support services
- Vocational training for adolescents
- Integration support for Lebanese schools

Education provides hope and normalcy for children who have experienced trauma and displacement.`,
      category: ProjectCategory.EDUCATION,
      status: ProjectStatus.ACTIVE,
      tags: ["education", "refugees", "lebanon", "syria"],
      country: "Lebanon",
      countryCode: "LB",
      region: "Beqaa Valley",
      city: "Zahle",
      latitude: 33.8462,
      longitude: 35.9019,
      organization: "Education Cannot Wait",
      organizationType: "UN_AGENCY",
      progress: 55,
      goalAmount: 12000000,
      raisedAmount: 6600000,
      currency: "USD",
      donorCount: 678,
      beneficiaryCount: 5500,
      volunteerCount: 65,
      volunteerNeeded: 35,
      staffCount: 28,
      startDate: new Date("2023-03-01"),
      featured: false,
      isActive: true,
    },
    // EUROPE
    {
      title: "Ukraine Shelter Program",
      slug: "ukraine-shelter-program",
      summary: "Providing temporary housing and shelter repairs for families displaced by the conflict in Ukraine.",
      description: `The ongoing conflict in Ukraine has displaced millions. This program provides shelter solutions for families who have lost their homes.

Our shelter response includes:
- Emergency shelter kits for home repairs
- Temporary housing units for displaced families
- Winterization of damaged homes
- Collective center improvements
- Rental assistance programs
- Support for host families

We work to ensure families have safe, dignified shelter through the seasons.`,
      category: ProjectCategory.SHELTER,
      status: ProjectStatus.ACTIVE,
      tags: ["shelter", "ukraine", "conflict", "housing"],
      country: "Ukraine",
      countryCode: "UA",
      region: "Eastern Ukraine",
      city: "Kharkiv",
      latitude: 49.9935,
      longitude: 36.2304,
      organization: "Habitat for Humanity",
      organizationType: "NGO",
      progress: 65,
      goalAmount: 25000000,
      raisedAmount: 16250000,
      currency: "USD",
      donorCount: 3456,
      beneficiaryCount: 12000,
      volunteerCount: 180,
      volunteerNeeded: 60,
      staffCount: 35,
      startDate: new Date("2022-03-01"),
      featured: false,
      isActive: true,
    },
    // OCEANIA
    {
      title: "Cyclone Resilience - Vanuatu",
      slug: "cyclone-resilience-vanuatu",
      summary: "Building cyclone-resistant infrastructure and emergency preparedness in Vanuatu communities.",
      description: `Vanuatu faces increasing cyclone intensity due to climate change. This project helps communities build resilience against future storms.

Our resilience program includes:
- Training in cyclone-resistant construction
- Strengthening community buildings as shelters
- Early warning system installation
- Emergency supply pre-positioning
- Mangrove restoration for coastal protection
- Climate-adaptive agriculture training

Communities are empowered to protect themselves against increasingly severe weather events.`,
      category: ProjectCategory.DISASTER_RELIEF,
      status: ProjectStatus.ACTIVE,
      tags: ["cyclone", "resilience", "vanuatu", "climate"],
      country: "Vanuatu",
      countryCode: "VU",
      region: "Tafea Province",
      city: "Port Vila",
      latitude: -17.7333,
      longitude: 168.3273,
      organization: "Pacific Resilience Network",
      organizationType: "NGO",
      progress: 45,
      goalAmount: 8000000,
      raisedAmount: 3600000,
      currency: "USD",
      donorCount: 234,
      beneficiaryCount: 6000,
      volunteerCount: 55,
      volunteerNeeded: 25,
      staffCount: 12,
      startDate: new Date("2023-07-01"),
      featured: false,
      isActive: true,
    },
    {
      title: "Solar Freezers - Pacific Islands",
      slug: "solar-freezers-pacific",
      summary: "Installing solar-powered freezers in remote Pacific island communities for food preservation and income generation.",
      description: `Remote Pacific island communities often lack reliable electricity for food preservation. Solar freezers transform food security and create economic opportunities.

Each installation provides:
- Solar-powered freezer units
- Cold storage for fish and produce
- Ice making capability for fish preservation
- Small business opportunities for women
- Reduced food waste
- Income generation through ice sales

The freezers are maintained by trained local technicians, ensuring long-term sustainability.`,
      category: ProjectCategory.SOLAR_ENERGY,
      status: ProjectStatus.ACTIVE,
      tags: ["solar", "food-security", "pacific", "islands"],
      country: "Fiji",
      countryCode: "FJ",
      region: "Northern Division",
      city: "Labasa",
      latitude: -16.4333,
      longitude: 179.3667,
      organization: "Pacific Solar Initiative",
      organizationType: "NON_PROFIT",
      progress: 50,
      goalAmount: 4000000,
      raisedAmount: 2000000,
      currency: "USD",
      donorCount: 189,
      beneficiaryCount: 2500,
      volunteerCount: 22,
      volunteerNeeded: 15,
      staffCount: 6,
      startDate: new Date("2024-01-01"),
      featured: false,
      isActive: true,
    },
    {
      title: "Indigenous Language Schools - Australia",
      slug: "indigenous-language-australia",
      summary: "Supporting Aboriginal communities to establish language schools and cultural education programs.",
      description: `This initiative supports Aboriginal communities in preserving and revitalizing their traditional languages through community-led education programs.

The program supports:
- Language documentation and recording
- Community language schools
- Elder-youth mentorship programs
- Digital language resources
- Teacher training for community members
- Cultural immersion camps

Language is central to cultural identity and community wellbeing. This program empowers communities to pass on their heritage.`,
      category: ProjectCategory.EDUCATION,
      status: ProjectStatus.ACTIVE,
      tags: ["language", "indigenous", "australia", "culture"],
      country: "Australia",
      countryCode: "AU",
      region: "Northern Territory",
      city: "Alice Springs",
      latitude: -23.6980,
      longitude: 133.8807,
      organization: "First Languages Australia",
      organizationType: "COMMUNITY",
      progress: 60,
      goalAmount: 3500000,
      raisedAmount: 2100000,
      currency: "USD",
      donorCount: 456,
      beneficiaryCount: 2000,
      volunteerCount: 35,
      volunteerNeeded: 20,
      staffCount: 8,
      startDate: new Date("2023-06-01"),
      featured: false,
      isActive: true,
    },
    {
      title: "Food Security - Papua New Guinea",
      slug: "food-security-papua-new-guinea",
      summary: "Establishing sustainable farming projects to address food insecurity in remote PNG highlands.",
      description: `Food insecurity affects many communities in Papua New Guinea's remote highlands. This project establishes sustainable farming initiatives.

Our approach includes:
- Training in sustainable agriculture techniques
- Distribution of climate-resilient seed varieties
- Establishment of community seed banks
- Small livestock programs (chickens, pigs)
- Nutrition education programs
- Market access support

The goal is to ensure families have reliable, nutritious food sources year-round.`,
      category: ProjectCategory.FOOD_AID,
      status: ProjectStatus.ACTIVE,
      tags: ["food-security", "farming", "papua-new-guinea", "agriculture"],
      country: "Papua New Guinea",
      countryCode: "PG",
      region: "Eastern Highlands Province",
      city: "Goroka",
      latitude: -6.0833,
      longitude: 145.3833,
      organization: "PNG Agricultural Development",
      organizationType: "NGO",
      progress: 40,
      goalAmount: 5500000,
      raisedAmount: 2200000,
      currency: "USD",
      donorCount: 267,
      beneficiaryCount: 4500,
      volunteerCount: 38,
      volunteerNeeded: 25,
      staffCount: 10,
      startDate: new Date("2024-02-01"),
      featured: false,
      isActive: true,
    },
  ];

  for (const project of projects) {
    await prisma.project.upsert({
      where: { slug: project.slug },
      update: project,
      create: project,
    });
    console.log(`Created project: ${project.title}`);
  }

  console.log("\n=== Seed completed successfully! ===");
  console.log(`- Site Stats: 1 record`);
  console.log(`- Site Settings: 1 record`);
  console.log(`- Blog Posts: ${blogPostsData.length} records`);
  console.log(`- Projects: ${projects.length} records`);

  // Seed Resource Categories
  console.log("\nSeeding resource categories...");
  const resourceCategories = [
    // DOCUMENTS SECTION
    { name: "Ordinances", slug: "ordinances", description: "Foundational legal documents", icon: "Scroll", color: "#3B82F6", section: ResourceSection.DOCUMENTS, sortOrder: 1, showInNav: true },
    { name: "Charge Sheets", slug: "charge-sheets", description: "Formal charges and lawful remedy", icon: "FileWarning", color: "#EF4444", section: ResourceSection.DOCUMENTS, sortOrder: 2, showInNav: true },
    { name: "UN Relationship", slug: "un-relationship", description: "UN structures and international law", icon: "Globe", color: "#10B981", section: ResourceSection.DOCUMENTS, sortOrder: 3, showInNav: true },
    { name: "Sovereignty", slug: "sovereignty", description: "Sovereignty and governance documents", icon: "Shield", color: "#8B5CF6", section: ResourceSection.DOCUMENTS, sortOrder: 4, showInNav: true },
    { name: "Tacit Agreements", slug: "tacit-agreements", description: "Lawful protection documents", icon: "FileCheck", color: "#06B6D4", section: ResourceSection.DOCUMENTS, sortOrder: 5, showInNav: true },
    { name: "Reforming Humanity", slug: "reforming-humanity", description: "Systemic reform reflections", icon: "RefreshCw", color: "#EC4899", section: ResourceSection.DOCUMENTS, sortOrder: 6, showInNav: true },
    { name: "Organization", slug: "organization", description: "Internal organization documents", icon: "Building", color: "#6B7280", section: ResourceSection.DOCUMENTS, sortOrder: 7, showInNav: false },

    // MEDIA SECTION
    { name: "Videos", slug: "videos", description: "Video content and discussions", icon: "Video", color: "#DC2626", section: ResourceSection.MEDIA, sortOrder: 1, showInNav: true },
    { name: "Audio & Podcasts", slug: "audio-podcasts", description: "Audio content and podcasts", icon: "Headphones", color: "#7C3AED", section: ResourceSection.MEDIA, sortOrder: 2, showInNav: true },
    { name: "Images", slug: "images", description: "Graphics and visual content", icon: "Image", color: "#F59E0B", section: ResourceSection.MEDIA, sortOrder: 3, showInNav: true },

    // NEWSLETTERS SECTION
    { name: "Newsletters", slug: "newsletters", description: "Updates and insights", icon: "Mail", color: "#F59E0B", section: ResourceSection.NEWSLETTERS, sortOrder: 1, showInNav: true },

    // HELP & SUPPORT SECTION
    { name: "Help & Support", slug: "help-support", description: "User guides and help files", icon: "HelpCircle", color: "#84CC16", section: ResourceSection.HELP_SUPPORT, sortOrder: 1, showInNav: true },
    { name: "Guides", slug: "guides", description: "Step-by-step guides", icon: "BookOpen", color: "#14B8A7", section: ResourceSection.HELP_SUPPORT, sortOrder: 2, showInNav: true },
    { name: "Toolkits", slug: "toolkits", description: "Practical toolkits and templates", icon: "Wrench", color: "#F97316", section: ResourceSection.HELP_SUPPORT, sortOrder: 3, showInNav: true },
  ];

  for (const category of resourceCategories) {
    await prisma.resourceCategory.upsert({
      where: { slug: category.slug },
      update: category,
      create: category,
    });
    console.log(`Created resource category: ${category.name}`);
  }

  // Seed Resource Tags
  const resourceTags = [
    { name: "legal", slug: "legal" },
    { name: "foundation", slug: "foundation" },
    { name: "governance", slug: "governance" },
    { name: "international", slug: "international" },
    { name: "community", slug: "community" },
    { name: "education", slug: "education" },
    { name: "reference", slug: "reference" },
    { name: "template", slug: "template" },
    { name: "guide", slug: "guide" },
  ];

  for (const tag of resourceTags) {
    await prisma.resourceTag.upsert({
      where: { slug: tag.slug },
      update: tag,
      create: tag,
    });
    console.log(`Created resource tag: ${tag.name}`);
  }

  console.log(`- Resource Categories: ${resourceCategories.length} records`);
  console.log(`- Resource Tags: ${resourceTags.length} records`);

  // Seed Resources
  console.log("\nSeeding resources...");
  const resourceCategoryMap = new Map<string, string>();
  for (const cat of resourceCategories) {
    const found = await prisma.resourceCategory.findUnique({ where: { slug: cat.slug } });
    if (found) resourceCategoryMap.set(cat.name, found.id);
  }

  const resources = [
    {
      title: "Foundational Ordinances Document",
      slug: "foundational-ordinances-document",
      description: "The core document establishing the legal framework and principles of New World Alliances.",
      content: `# Foundational Ordinances

This document outlines the foundational principles and legal framework that guides New World Alliances in its mission to ensure emerging global structures remain accountable to the people they serve.

## Core Principles

### Principle 1: Sovereignty of Nations
Every nation maintains its inherent right to self-governance and territorial integrity.

### Principle 2: Accountability
All global governance structures must remain accountable to the people they claim to serve.

### Principle 3: Transparency
Decisions affecting humanity must be made through transparent processes.

### Principle 4: Unity Without Uniformity
Global cooperation should enhance, not diminish, the diversity of nations and peoples.`,
      categoryId: resourceCategoryMap.get("Ordinances"),
      type: "ARTICLE" as const,
      featured: true,
      isActive: true,
    },
    {
      title: "Community Engagement Toolkit",
      slug: "community-engagement-toolkit",
      description: "Practical resources for building and engaging community networks.",
      content: `# Community Engagement Toolkit

A comprehensive guide for building strong, engaged communities around shared values and goals.

## Getting Started

### 1. Identify Your Community
- Define shared values and interests
- Map existing networks and relationships
- Identify potential allies and partners

### 2. Build Your Foundation
- Establish clear communication channels
- Create shared spaces for dialogue
- Develop governance structures`,
      categoryId: resourceCategoryMap.get("Help & Support"),
      type: "ARTICLE" as const,
      featured: false,
      isActive: true,
    },
    {
      title: "Diplomatic Framework Guide",
      slug: "diplomatic-framework-guide",
      description: "Understanding the diplomatic architecture proposed by New World Alliances.",
      content: `# Diplomatic Framework Guide

An in-depth guide to understanding and implementing the diplomatic architecture proposed by New World Alliances.

## Framework Overview

Our diplomatic framework is built on four pillars:

### Pillar 1: Sovereignty & Lawful Governance
Clarifying and reclaiming lawful jurisdiction through existing constitutions and international law.

### Pillar 2: Diplomatic Architecture
Translating abstract patterns of global governance into grounded, actionable models.`,
      categoryId: resourceCategoryMap.get("UN Relationship"),
      type: "ARTICLE" as const,
      featured: false,
      isActive: true,
    },
  ];

  for (const resource of resources) {
    if (resource.categoryId) {
      await prisma.resource.upsert({
        where: { slug: resource.slug },
        update: resource,
        create: resource,
      });
      console.log(`Created resource: ${resource.title}`);
    }
  }

  console.log(`- Resources: ${resources.length} records`);

  console.log("\nSeeding roles and permissions...");
  const roles = [
    { name: "Super Admin", slug: "super-admin", description: "Full system access", isSystem: true, priority: 100 },
    { name: "Admin", slug: "admin", description: "Administrative access", isSystem: true, priority: 90 },
    { name: "Editor", slug: "editor", description: "Content management", isSystem: true, priority: 70 },
    { name: "Member", slug: "member", description: "Paid member access", isSystem: true, priority: 50 },
    { name: "User", slug: "user", description: "Basic registered user", isSystem: true, priority: 10 },
  ];

  for (const role of roles) {
    await prisma.role.upsert({
      where: { slug: role.slug },
      update: role,
      create: role,
    });
    console.log(`Created role: ${role.name}`);
  }

  // Seed Permissions
  const permissions = [
    // User Management
    { name: "View Users", slug: "users.view", module: "users", action: "view" },
    { name: "Create Users", slug: "users.create", module: "users", action: "create" },
    { name: "Update Users", slug: "users.update", module: "users", action: "update" },
    { name: "Delete Users", slug: "users.delete", module: "users", action: "delete" },

    // Documents
    { name: "View Documents", slug: "documents.view", module: "documents", action: "view" },
    { name: "Create Documents", slug: "documents.create", module: "documents", action: "create" },
    { name: "Update Documents", slug: "documents.update", module: "documents", action: "update" },
    { name: "Delete Documents", slug: "documents.delete", module: "documents", action: "delete" },

    // Blog Management
    { name: "View Blog Posts", slug: "blog.view", module: "blog", action: "view" },
    { name: "Create Blog Posts", slug: "blog.create", module: "blog", action: "create" },
    { name: "Edit Any Blog Post", slug: "blog.edit", module: "blog", action: "edit" },
    { name: "Edit Own Blog Posts", slug: "blog.edit_own", module: "blog", action: "edit_own" },
    { name: "Publish Blog Posts", slug: "blog.publish", module: "blog", action: "publish" },
    { name: "Delete Blog Posts", slug: "blog.delete", module: "blog", action: "delete" },
    { name: "Manage Blog Categories", slug: "blog.categories", module: "blog", action: "categories" },
    { name: "Manage Blog Tags", slug: "blog.tags", module: "blog", action: "tags" },

    // Admin Access
    { name: "Access Admin", slug: "admin.access", module: "admin", action: "access" },
    { name: "Manage Site Settings", slug: "admin.settings", module: "admin", action: "settings" },
  ];

  for (const permission of permissions) {
    await prisma.permission.upsert({
      where: { slug: permission.slug },
      update: permission,
      create: permission,
    });
    console.log(`Created permission: ${permission.name}`);
  }

  // Assign all permissions to super-admin
  const superAdminRole = await prisma.role.findUnique({ where: { slug: "super-admin" } });
  if (superAdminRole) {
    for (const permission of permissions) {
      const perm = await prisma.permission.findUnique({ where: { slug: permission.slug } });
      if (perm) {
        await prisma.rolePermission.upsert({
          where: { roleId_permissionId: { roleId: superAdminRole.id, permissionId: perm.id } },
          update: {},
          create: { roleId: superAdminRole.id, permissionId: perm.id },
        });
      }
    }
  }

  // Create super admin user
  const hashedPassword = await bcrypt.hash("Admin123!", 10);
  const superAdmin = await prisma.user.upsert({
    where: { email: "admin@nwa.org" },
    update: { passwordHash: hashedPassword, name: "System Administrator", slug: "system-administrator", status: "ACTIVE", emailVerified: new Date() },
    create: { email: "admin@nwa.org", passwordHash: hashedPassword, name: "System Administrator", slug: "system-administrator", status: "ACTIVE", emailVerified: new Date() },
  });

  // Assign super-admin role to user
  if (superAdminRole) {
    await prisma.userRole.upsert({
      where: { userId_roleId: { userId: superAdmin.id, roleId: superAdminRole.id } },
      update: {},
      create: { userId: superAdmin.id, roleId: superAdminRole.id, assignedBy: "system" },
    });
  }

  // ============================================
  // AMBASSADOR PACKAGES
  // ============================================
  console.log("\n📦 Seeding Ambassador Packages...");

  const ambassadorPackages = [
    {
      name: "Individual",
      slug: "individual",
      description: "Single adult Peace Ambassador membership",
      price: 9900, // $99.00 in cents
      currency: "USD",
      adults: 1,
      children: 0,
      minAge: 18,
      maxAge: 64,
      sortOrder: 1,
      color: "#14B8A7",
    },
    {
      name: "Senior",
      slug: "senior",
      description: "Discounted Peace Ambassador membership for seniors (65+)",
      price: 4999, // $49.99 in cents
      currency: "USD",
      adults: 1,
      children: 0,
      minAge: 65,
      maxAge: null,
      sortOrder: 2,
      color: "#F59E0B",
    },
    {
      name: "Family - Basic",
      slug: "family-basic",
      description: "Peace Ambassador membership for 2 adults and 2 children",
      price: 24900, // $249.00 in cents
      currency: "USD",
      adults: 2,
      children: 2,
      maxChildren: 2,
      sortOrder: 3,
      color: "#3B82F6",
    },
    {
      name: "Family - Extended",
      slug: "family-extended",
      description: "Peace Ambassador membership for 2 adults and 3 children",
      price: 29900, // $299.00 in cents
      currency: "USD",
      adults: 2,
      children: 3,
      maxChildren: 3,
      sortOrder: 4,
      color: "#8B5CF6",
    },
  ];

  for (const pkg of ambassadorPackages) {
    await prisma.ambassadorPackage.upsert({
      where: { slug: pkg.slug },
      update: pkg,
      create: pkg,
    });
  }

  console.log(`- Ambassador Packages: ${ambassadorPackages.length} records`);

  // ============================================
  // HUMANITARIAN GLOBE MARKERS
  // ============================================
  console.log("\n🌍 Seeding Globe Markers...");

  const globeMarkers = [
    // CRISES
    {
      title: "Ukraine Conflict",
      slug: "ukraine-conflict",
      markerType: "CRISIS" as const,
      summary: "Ongoing armed conflict causing significant humanitarian needs including displacement, food insecurity, and healthcare access.",
      description: "The conflict in Ukraine has resulted in millions of displaced persons, widespread infrastructure damage, and urgent humanitarian needs.",
      country: "Ukraine",
      region: "Eastern Europe",
      latitude: 49.0,
      longitude: 32.0,
      category: "CONFLICT" as const,
      severity: "CRITICAL" as const,
      status: "ACTIVE" as const,
      featured: true,
      isActive: true,
    },
    {
      title: "Gaza Humanitarian Crisis",
      slug: "gaza-humanitarian-crisis",
      markerType: "CRISIS" as const,
      summary: "Severe humanitarian crisis affecting civilian population with urgent needs for food, water, medical supplies, and shelter.",
      description: "The ongoing crisis has created catastrophic conditions with limited access to basic necessities.",
      country: "Palestine",
      region: "Middle East",
      latitude: 31.35,
      longitude: 34.35,
      category: "CONFLICT" as const,
      severity: "CRITICAL" as const,
      status: "ESCALATING" as const,
      featured: true,
      isActive: true,
    },
    {
      title: "Sudan Conflict",
      slug: "sudan-conflict",
      markerType: "CRISIS" as const,
      summary: "Armed conflict causing mass displacement and severe food insecurity across Sudan.",
      description: "The conflict has displaced millions and created one of the world's largest displacement crises.",
      country: "Sudan",
      region: "East Africa",
      latitude: 15.5,
      longitude: 32.5,
      category: "CONFLICT" as const,
      severity: "CRITICAL" as const,
      status: "ACTIVE" as const,
      featured: false,
      isActive: true,
    },
    {
      title: "Yemen Humanitarian Crisis",
      slug: "yemen-humanitarian-crisis",
      markerType: "CRISIS" as const,
      summary: "Long-running conflict creating widespread famine risk and healthcare system collapse.",
      description: "Years of conflict have left millions in need of humanitarian assistance.",
      country: "Yemen",
      region: "Middle East",
      latitude: 15.5,
      longitude: 48.0,
      category: "FAMINE" as const,
      severity: "CRITICAL" as const,
      status: "ACTIVE" as const,
      featured: false,
      isActive: true,
    },
    {
      title: "Haiti Gang Violence",
      slug: "haiti-gang-violence",
      markerType: "CRISIS" as const,
      summary: "Widespread gang violence causing displacement and humanitarian access challenges.",
      description: "Armed groups control large areas, creating severe security and humanitarian concerns.",
      country: "Haiti",
      region: "Caribbean",
      latitude: 18.5,
      longitude: -72.3,
      category: "CONFLICT" as const,
      severity: "HIGH" as const,
      status: "ESCALATING" as const,
      featured: false,
      isActive: true,
    },
    {
      title: "Somalia Drought",
      slug: "somalia-drought",
      markerType: "CRISIS" as const,
      summary: "Severe drought conditions causing food insecurity and displacement.",
      description: "Multiple failed rainy seasons have created urgent food and water needs.",
      country: "Somalia",
      region: "East Africa",
      latitude: 5.0,
      longitude: 46.0,
      category: "FAMINE" as const,
      severity: "HIGH" as const,
      status: "ACTIVE" as const,
      featured: false,
      isActive: true,
    },
    {
      title: "Myanmar Crisis",
      slug: "myanmar-crisis",
      markerType: "CRISIS" as const,
      summary: "Political instability and conflict causing displacement and humanitarian needs.",
      description: "Ongoing conflict and political crisis affecting millions.",
      country: "Myanmar",
      region: "Southeast Asia",
      latitude: 21.0,
      longitude: 96.0,
      category: "HUMAN_RIGHTS" as const,
      severity: "HIGH" as const,
      status: "ACTIVE" as const,
      featured: false,
      isActive: true,
    },
    {
      title: "Afghanistan Economic Crisis",
      slug: "afghanistan-economic-crisis",
      markerType: "CRISIS" as const,
      summary: "Economic collapse creating widespread poverty and humanitarian needs.",
      description: "Millions face acute food insecurity and lack of basic services.",
      country: "Afghanistan",
      region: "Central Asia",
      latitude: 34.5,
      longitude: 69.0,
      category: "POVERTY" as const,
      severity: "HIGH" as const,
      status: "ACTIVE" as const,
      featured: false,
      isActive: true,
    },
    // PROJECTS
    {
      title: "Doctors Without Borders",
      slug: "doctors-without-borders",
      markerType: "PROJECT" as const,
      summary: "Providing emergency medical care to communities affected by conflict, natural disasters, and healthcare crises around the world.",
      description: "MSF provides medical care where it's needed most, operating in over 70 countries with emergency medical programs.",
      country: "Global",
      region: "Worldwide",
      latitude: 0,
      longitude: 0,
      category: "MEDICAL" as const,
      severity: "HIGH" as const,
      status: "ACTIVE" as const,
      organization: "Médecins Sans Frontières",
      organizationType: "NGO" as const,
      websiteUrl: "https://www.doctorswithoutborders.org",
      donateUrl: "https://www.doctorswithoutborders.org/donate",
      staffCount: 50000,
      volunteerCount: 3000,
      volunteersNeeded: 500,
      budget: 2000000000, // $20M in cents
      fundingNeeded: 500000000, // $5M in cents
      currency: "USD",
      startDate: new Date("1971-01-01"),
      peopleHelped: 15000000,
      peopleTarget: 20000000,
      communitiesServed: 450,
      coverageType: "GLOBAL" as const,
      featured: true,
      isActive: true,
    },
    {
      title: "UNICEF",
      slug: "unicef",
      markerType: "PROJECT" as const,
      summary: "Working in over 190 countries to save children's lives, defend their rights, and help them fulfill their potential.",
      description: "UNICEF works in some of the world's toughest places to reach the most disadvantaged children.",
      country: "Global",
      region: "Worldwide",
      latitude: 0,
      longitude: 0,
      category: "HUMANITARIAN" as const,
      severity: "HIGH" as const,
      status: "ACTIVE" as const,
      organization: "United Nations Children's Fund",
      organizationType: "UN_AGENCY" as const,
      websiteUrl: "https://www.unicef.org",
      donateUrl: "https://www.unicef.org/donate",
      staffCount: 13000,
      volunteerCount: 5000,
      budget: 7200000000, // $72M in cents
      currency: "USD",
      startDate: new Date("1946-12-11"),
      peopleHelped: 100000000,
      communitiesServed: 190,
      coverageType: "GLOBAL" as const,
      featured: true,
      isActive: true,
    },
    {
      title: "Red Cross",
      slug: "red-cross",
      markerType: "PROJECT" as const,
      summary: "Humanitarian organization providing emergency assistance, disaster relief, and education in the United States and globally.",
      description: "The Red Cross prevents and alleviates human suffering in the face of emergencies.",
      country: "Global",
      region: "Worldwide",
      latitude: 0,
      longitude: 0,
      category: "HUMANITARIAN" as const,
      severity: "HIGH" as const,
      status: "ACTIVE" as const,
      organization: "International Federation of Red Cross",
      organizationType: "NGO" as const,
      websiteUrl: "https://www.ifrc.org",
      donateUrl: "https://www.ifrc.org/donate",
      staffCount: 100000,
      volunteerCount: 14000000,
      budget: 3000000000,
      currency: "USD",
      startDate: new Date("1863-02-17"),
      peopleHelped: 160000000,
      communitiesServed: 192,
      coverageType: "GLOBAL" as const,
      featured: true,
      isActive: true,
    },
    {
      title: "World Food Programme",
      slug: "world-food-programme",
      markerType: "PROJECT" as const,
      summary: "The world's largest humanitarian organization saving lives in emergencies and using food assistance to build a pathway to peace.",
      description: "WFP provides food assistance in emergencies and works with communities to improve nutrition and build resilience.",
      country: "Global",
      region: "Worldwide",
      latitude: 0,
      longitude: 0,
      category: "FOOD_AID" as const,
      severity: "HIGH" as const,
      status: "ACTIVE" as const,
      organization: "World Food Programme",
      organizationType: "UN_AGENCY" as const,
      websiteUrl: "https://www.wfp.org",
      donateUrl: "https://www.wfp.org/donate",
      staffCount: 23000,
      volunteerCount: 1000,
      budget: 15000000000,
      currency: "USD",
      startDate: new Date("1961-01-01"),
      peopleHelped: 150000000,
      peopleTarget: 200000000,
      communitiesServed: 120,
      coverageType: "GLOBAL" as const,
      featured: true,
      isActive: true,
    },
    {
      title: "Habitat for Humanity",
      slug: "habitat-for-humanity",
      markerType: "PROJECT" as const,
      summary: "Building homes, communities and hope in partnership with people in need of decent, affordable housing.",
      description: "Habitat helps families build and improve places to call home with affordable mortgages.",
      country: "Global",
      region: "Worldwide",
      latitude: 0,
      longitude: 0,
      category: "SHELTER" as const,
      severity: "MEDIUM" as const,
      status: "ACTIVE" as const,
      organization: "Habitat for Humanity International",
      organizationType: "NGO" as const,
      websiteUrl: "https://www.habitat.org",
      donateUrl: "https://www.habitat.org/donate",
      staffCount: 2000,
      volunteerCount: 2000000,
      volunteersNeeded: 100000,
      budget: 400000000,
      currency: "USD",
      startDate: new Date("1976-01-01"),
      peopleHelped: 59000000,
      communitiesServed: 70,
      coverageType: "GLOBAL" as const,
      featured: false,
      isActive: true,
    },
    {
      title: "Water.org",
      slug: "water-org",
      markerType: "PROJECT" as const,
      summary: "Transforming lives by providing access to safe water and sanitation through affordable financing.",
      description: "Water.org empowers people in need with access to small, affordable loans for water and sanitation solutions.",
      country: "Global",
      region: "Worldwide",
      latitude: 0,
      longitude: 0,
      category: "CLEAN_WATER" as const,
      severity: "HIGH" as const,
      status: "ACTIVE" as const,
      organization: "Water.org",
      organizationType: "NGO" as const,
      websiteUrl: "https://water.org",
      donateUrl: "https://water.org/donate",
      staffCount: 150,
      volunteerCount: 50,
      budget: 50000000,
      currency: "USD",
      startDate: new Date("2009-01-01"),
      peopleHelped: 60000000,
      peopleTarget: 100000000,
      communitiesServed: 17,
      coverageType: "GLOBAL" as const,
      featured: false,
      isActive: true,
    },
    {
      title: "Room to Read",
      slug: "room-to-read",
      markerType: "PROJECT" as const,
      summary: "Creating a world free from illiteracy and gender inequality in education through literacy and girls' education programs.",
      description: "Room to Read focuses on literacy and girls' education in low-income communities.",
      country: "Global",
      region: "Asia & Africa",
      latitude: 0,
      longitude: 0,
      category: "EDUCATION" as const,
      severity: "MEDIUM" as const,
      status: "ACTIVE" as const,
      organization: "Room to Read",
      organizationType: "NGO" as const,
      websiteUrl: "https://www.roomtoread.org",
      donateUrl: "https://www.roomtoread.org/donate",
      staffCount: 1000,
      volunteerCount: 5000,
      budget: 80000000,
      currency: "USD",
      startDate: new Date("2000-01-01"),
      peopleHelped: 32000000,
      peopleTarget: 40000000,
      communitiesServed: 21,
      coverageType: "REGIONAL" as const,
      featured: false,
      isActive: true,
    },
  ];

  const createdMarkers: Record<string, string> = {};
  for (const marker of globeMarkers) {
    const created = await prisma.globeMarker.upsert({
      where: { slug: marker.slug },
      update: marker,
      create: marker,
    });
    createdMarkers[marker.slug] = created.id;
    console.log(`Created globe marker: ${marker.title}`);
  }

  // Add sponsors to some projects
  const sponsors = [
    {
      projectId: createdMarkers["doctors-without-borders"],
      name: "United Nations",
      logoUrl: "/images/sponsors/un-logo.png",
      websiteUrl: "https://www.un.org",
      amount: 50000000, // $500K in cents
      currency: "USD",
      isPublic: true,
    },
    {
      projectId: createdMarkers["doctors-without-borders"],
      name: "World Health Organization",
      logoUrl: "/images/sponsors/who-logo.png",
      websiteUrl: "https://www.who.int",
      amount: 25000000,
      currency: "USD",
      isPublic: true,
    },
    {
      projectId: createdMarkers["world-food-programme"],
      name: "European Union",
      logoUrl: "/images/sponsors/eu-logo.png",
      websiteUrl: "https://europa.eu",
      amount: 2000000000,
      currency: "EUR",
      isPublic: true,
    },
    {
      projectId: createdMarkers["red-cross"],
      name: "United States Government",
      logoUrl: "/images/sponsors/usaid-logo.png",
      websiteUrl: "https://www.usaid.gov",
      amount: 500000000,
      currency: "USD",
      isPublic: true,
    },
  ];

  for (const sponsor of sponsors) {
    if (sponsor.projectId) {
      await prisma.projectSponsor.create({
        data: sponsor,
      });
    }
  }
  console.log(`- Globe Markers: ${globeMarkers.length} records`);
  console.log(`- Project Sponsors: ${sponsors.length} records`);

  console.log(`- Roles: ${roles.length} records`);
  console.log(`- Permissions: ${permissions.length} records`);
  console.log(`- Super Admin: admin@nwa.org (password: Admin123!)`);

  // ── Email Templates ──
  const emailTemplates = [
    {
      slug: "hardship-approved",
      name: "Hardship Approved",
      subject: "Your Peace Ambassador Application is Approved!",
      bodyHtml: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;">
  <div style="background:#14B8A7;color:white;padding:20px;border-radius:8px 8px 0 0;text-align:center;">
    <h1 style="margin:0;">Congratulations, {{firstName}}!</h1>
  </div>
  <div style="padding:20px;border:1px solid #e5e7eb;border-top:none;">
    <p>Dear {{firstName}} {{lastName}},</p>
    <p>Great news! Your application for a Peace Ambassador hardship grant has been <strong>approved</strong>.</p>
    <div style="background:#f0fdfa;border:1px solid #99f6e4;border-radius:8px;padding:16px;margin:16px 0;">
      <p style="margin:0 0 8px;font-weight:bold;">Your Promo Code:</p>
      <p style="font-size:24px;font-family:monospace;font-weight:bold;color:#14B8A7;margin:0;">{{promoCode}}</p>
    </div>
    <h3 style="color:#14B8A7;">Next Steps:</h3>
    <ol>
      <li>Click the link below to complete your registration</li>
      <li>Upload your photo and add your phone number</li>
      <li>On the payment screen, enter your promo code: <strong>{{promoCode}}</strong></li>
      <li>Your membership will be fully covered — no payment required</li>
    </ol>
    <div style="text-align:center;margin:24px 0;">
      <a href="{{magicLink}}" style="background:#14B8A7;color:white;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold;display:inline-block;">Complete Your Registration</a>
    </div>
    <p style="color:#6b7280;font-size:14px;">This link expires on <strong>{{expiryDate}}</strong>. Please complete your registration before then.</p>
    <hr style="border:none;border-top:1px solid #e5e7eb;margin:20px 0;">
    <p style="color:#6b7280;font-size:12px;">New World Alliances — Building Peace Together</p>
  </div>
</div>`,
      variables: JSON.stringify(["firstName", "lastName", "magicLink", "promoCode", "expiryDate"]),
      isActive: true,
    },
    {
      slug: "hardship-declined",
      name: "Hardship Declined",
      subject: "Update on Your Peace Ambassador Application",
      bodyHtml: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;">
  <div style="background:#6b7280;color:white;padding:20px;border-radius:8px 8px 0 0;text-align:center;">
    <h1 style="margin:0;">Application Update</h1>
  </div>
  <div style="padding:20px;border:1px solid #e5e7eb;border-top:none;">
    <p>Dear {{firstName}} {{lastName}},</p>
    <p>Thank you for your interest in becoming a Peace Ambassador. After careful review, we are unable to approve your hardship grant application at this time.</p>
    <div style="background:#fef2f2;border:1px solid #fecaca;border-radius:8px;padding:16px;margin:16px 0;">
      <p style="margin:0;font-weight:bold;">Reason:</p>
      <p style="margin:4px 0 0;color:#6b7280;">{{declinedReason}}</p>
    </div>
    <p>You are still welcome to register as a Peace Ambassador through our standard membership packages at <a href="https://newworldalliances.org/join">newworldalliances.org/join</a>.</p>
    <hr style="border:none;border-top:1px solid #e5e7eb;margin:20px 0;">
    <p style="color:#6b7280;font-size:12px;">New World Alliances — Building Peace Together</p>
  </div>
</div>`,
      variables: JSON.stringify(["firstName", "lastName", "declinedReason"]),
      isActive: true,
    },
    {
      slug: "welcome-ambassador",
      name: "Welcome Ambassador",
      subject: "Welcome to New World Alliances - Peace Ambassador",
      bodyHtml: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;">
  <div style="background:#14B8A7;color:white;padding:20px;border-radius:8px 8px 0 0;text-align:center;">
    <h1 style="margin:0;">Welcome, {{firstName}}!</h1>
  </div>
  <div style="padding:20px;border:1px solid #e5e7eb;border-top:none;">
    <p>Dear {{firstName}} {{lastName}},</p>
    <p>Welcome to New World Alliances as a <strong>Peace Ambassador</strong>!</p>
    <div style="background:#f0fdfa;border:1px solid #99f6e4;border-radius:8px;padding:16px;margin:16px 0;text-align:center;">
      <p style="margin:0;color:#6b7280;font-size:14px;">Your Ambassador ID</p>
      <p style="margin:4px 0 0;font-size:20px;font-weight:bold;color:#14B8A7;font-family:monospace;">{{ambassadorId}}</p>
    </div>
    <p>You are now part of a global community of {{packageName}} members working together for peace and unity.</p>
    <p>Your Peace Ambassador profile will be available shortly. You will receive your official ambassador number <strong>{{peaceAmbassadorNumber}}</strong> once your profile is activated.</p>
    <hr style="border:none;border-top:1px solid #e5e7eb;margin:20px 0;">
    <p style="color:#6b7280;font-size:12px;">New World Alliances — Building Peace Together</p>
  </div>
</div>`,
      variables: JSON.stringify(["firstName", "lastName", "ambassadorId", "peaceAmbassadorNumber", "packageName"]),
      isActive: true,
    },
    {
      slug: "payment-confirmation",
      name: "Payment Confirmation",
      subject: "Payment Confirmed - Order {{orderNumber}}",
      bodyHtml: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;">
  <div style="background:#14B8A7;color:white;padding:20px;border-radius:8px 8px 0 0;text-align:center;">
    <h1 style="margin:0;">Payment Confirmed</h1>
  </div>
  <div style="padding:20px;border:1px solid #e5e7eb;border-top:none;">
    <p>Dear {{firstName}} {{lastName}},</p>
    <p>Your payment has been confirmed. Thank you for joining New World Alliances!</p>
    <div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;padding:16px;margin:16px 0;">
      <table style="width:100%;border-collapse:collapse;">
        <tr><td style="padding:8px 0;color:#6b7280;">Order Number</td><td style="padding:8px 0;font-weight:bold;text-align:right;">{{orderNumber}}</td></tr>
        <tr><td style="padding:8px 0;color:#6b7280;">Package</td><td style="padding:8px 0;text-align:right;">{{packageName}}</td></tr>
        <tr><td style="padding:8px 0;color:#6b7280;">Amount</td><td style="padding:8px 0;font-weight:bold;text-align:right;">{{amount}}</td></tr>
      </table>
    </div>
    <p>You will receive a welcome email with your Ambassador ID shortly.</p>
    <hr style="border:none;border-top:1px solid #e5e7eb;margin:20px 0;">
    <p style="color:#6b7280;font-size:12px;">New World Alliances — Building Peace Together</p>
  </div>
</div>`,
      variables: JSON.stringify(["firstName", "lastName", "orderNumber", "amount", "packageName"]),
      isActive: true,
    },
  ];

  let templatesSeeded = 0;
  for (const tpl of emailTemplates) {
    const existing = await prisma.email_templates.upsert({
      where: { slug: tpl.slug },
      update: { subject: tpl.subject, bodyHtml: tpl.bodyHtml, variables: tpl.variables, name: tpl.name, isActive: tpl.isActive },
      create: {
        id: crypto.randomUUID(),
        slug: tpl.slug,
        name: tpl.name,
        subject: tpl.subject,
        bodyHtml: tpl.bodyHtml,
        variables: tpl.variables,
        isActive: tpl.isActive,
        updatedAt: new Date(),
      },
    });
    templatesSeeded++;
  }
  console.log(`- Email Templates: ${templatesSeeded} records`);
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
