import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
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

  // Seed Resources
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
Global cooperation should enhance, not diminish, the diversity of nations and peoples.

## Implementation Framework

This ordinance provides the foundation for:
- Community empowerment initiatives
- Diplomatic engagement protocols
- Resource distribution guidelines
- Accountability mechanisms`,
      category: "Ordinances",
      tags: ["foundational", "ordinances", "legal", "principles"],
      featured: false,
      downloadCount: 450,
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
- Develop governance structures

### 3. Grow Your Network
- Host community events
- Create educational content
- Facilitate meaningful connections

## Tools and Templates

This toolkit includes templates for:
- Community meeting agendas
- Outreach communications
- Survey and feedback forms
- Partnership proposals`,
      category: "Toolkits",
      tags: ["community", "toolkit", "engagement", "resources"],
      featured: false,
      downloadCount: 280,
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
Translating abstract patterns of global governance into grounded, actionable models.

### Pillar 3: Community Empowerment
Ensuring unity does not mean uniformity, and diplomacy serves liberation not control.

### Pillar 4: Global Cooperation
Building alliances across nations while protecting inherent sovereignty.

## Implementation Steps

1. Study existing frameworks
2. Identify alignment opportunities
3. Build local coalitions
4. Connect to global networks
5. Advocate for change`,
      category: "Guides",
      tags: ["diplomacy", "framework", "guide", "architecture"],
      featured: false,
      downloadCount: 195,
    },
  ];

  for (const resource of resources) {
    await prisma.resource.upsert({
      where: { slug: resource.slug },
      update: resource,
      create: resource,
    });
    console.log(`Created resource: ${resource.title}`);
  }

  // Seed Projects
  const projects = [
    {
      title: "Global Sovereignty Initiative",
      slug: "global-sovereignty-initiative",
      description: `A comprehensive initiative to educate communities about their inherent sovereignty rights and provide tools for reclaiming lawful governance.

This project works with communities worldwide to:
- Understand existing constitutional frameworks
- Navigate international law provisions
- Build local accountability structures
- Connect with aligned global networks

Our goal is to ensure that every community has the knowledge and resources to participate meaningfully in governance decisions that affect their lives.`,
      category: "Education",
      progress: 65,
      goalAmount: 50000,
      raisedAmount: 32500,
      donorCount: 145,
      beneficiaryCount: 2500,
      volunteerCount: 85,
      partnerCount: 12,
      startDate: new Date("2024-01-01"),
      featured: false,
    },
    {
      title: "Community Empowerment Network",
      slug: "community-empowerment-network",
      description: `Building a global network of empowered communities working together for meaningful change.

This initiative focuses on:
- Creating local community hubs
- Facilitating knowledge exchange
- Building solidarity networks
- Amplifying community voices

Through this network, communities can share resources, strategies, and support to achieve common goals while maintaining their unique identities and sovereignty.`,
      category: "Community",
      progress: 45,
      goalAmount: 75000,
      raisedAmount: 33750,
      donorCount: 210,
      beneficiaryCount: 5000,
      volunteerCount: 120,
      partnerCount: 25,
      startDate: new Date("2024-02-01"),
      featured: false,
    },
    {
      title: "Diplomatic Training Program",
      slug: "diplomatic-training-program",
      description: `An educational program designed to train community leaders in diplomatic engagement and governance participation.

This program provides:
- Understanding of international frameworks
- Skills for effective advocacy
- Tools for transparent governance
- Networks for collaborative action

Graduates of this program are equipped to represent their communities in meaningful diplomatic engagements at local, national, and international levels.`,
      category: "Training",
      progress: 30,
      goalAmount: 35000,
      raisedAmount: 10500,
      donorCount: 78,
      beneficiaryCount: 150,
      volunteerCount: 25,
      partnerCount: 8,
      startDate: new Date("2024-03-01"),
      featured: false,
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
  console.log(`- Resources: ${resources.length} records`);
  console.log(`- Projects: ${projects.length} records`);

  // Seed Roles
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

  console.log(`- Roles: ${roles.length} records`);
  console.log(`- Permissions: ${permissions.length} records`);
  console.log(`- Super Admin: admin@nwa.org (password: Admin123!)`);
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
