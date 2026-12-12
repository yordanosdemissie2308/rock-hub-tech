-- Additive migration: stores editable public website content by section.
-- Safe to run on the existing database. No existing rows are updated or deleted.
-- Existing content rows are left untouched by the seed at the bottom.
--
-- Apply this file in the Supabase SQL editor for the intended project.

create table if not exists public.site_content (
  section text primary key check (section in ('home', 'about', 'portfolio', 'services', 'contact', 'navigation')),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by text references public.admins(id) on delete set null
);

comment on table public.site_content is
  'Editable public website content. One row per page or shared navigation section.';

alter table public.site_content enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'site_content' and policyname = 'site_content_public_read'
  ) then
    create policy site_content_public_read on public.site_content
      for select to anon, authenticated using (true);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'site_content' and policyname = 'site_content_admin_all'
  ) then
    create policy site_content_admin_all on public.site_content
      for all to authenticated using (public.is_admin()) with check (public.is_admin());
  end if;
end
$$;

grant select on public.site_content to anon, authenticated;
grant select, insert, update, delete on public.site_content to authenticated, service_role;

insert into public.site_content (section, data) values
  ('home', $content${
  "hero": {
    "eyebrow": "Technology • Innovation • Excellence",
    "titleLead": "Building",
    "titleAccent": "Tomorrow's",
    "titleTail": "Digital World.",
    "description": "Rock Hub Technology builds digital platforms and software that connect industries and support Ethiopia's digital future. We deliver innovative technology solutions that empower businesses to grow, transform, and succeed.",
    "primary": {
      "label": "Start a Conversation",
      "href": "/contact"
    },
    "secondary": {
      "label": "Explore Services",
      "href": "/services"
    },
    "highlights": [
      {
        "title": "Innovation",
        "body": "Forward Thinking"
      },
      {
        "title": "Quality",
        "body": "Excellence First"
      },
      {
        "title": "Impact",
        "body": "Results Driven"
      }
    ],
    "logo": {
      "url": "/images/rock-logo.png",
      "alt": "Rock Hub Technology company logo"
    },
    "overlayLabel": "ROCK HUB TECHNOLOGY",
    "tagline": "Beyond every dimension.",
    "topLabel": "EST. TECHNOLOGY"
  },
  "philosophy": {
    "eyebrow": "Our philosophy",
    "title": "We believe in building",
    "accent": "together.",
    "quote": "“Technology moves further when it serves real needs and brings people together.”",
    "body": "Rock Hub Technology is a technology hub advancing Ethiopia's digital future through cooperation and product engineering. Our work connects ideas, industries, and people through useful digital platforms.",
    "link": {
      "label": "Get to know Rock Hub",
      "href": "/about"
    }
  },
  "services": {
    "eyebrow": "What we do",
    "title": "Software shaped around",
    "accent": "your goals.",
    "link": {
      "label": "Explore all services",
      "href": "/services"
    },
    "count": 6
  },
  "platforms": {
    "eyebrow": "Selected platforms",
    "title": "Digital products with",
    "accent": "real purpose.",
    "link": {
      "label": "See the portfolio",
      "href": "/portfolio"
    },
    "count": 3
  },
  "stack": {
    "eyebrow": "Built on a thoughtful foundation",
    "title": "Tools chosen to",
    "accent": "fit the work.",
    "body": "We select technologies based on the product, delivery context, and support needs. The current website and platform workspace use modern web application technologies.",
    "link": {
      "label": "See current technology evidence",
      "href": "/services#technology-in-current-use"
    },
    "items": [
      "React",
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "Payload CMS"
    ]
  },
  "why": {
    "eyebrow": "Why work with us",
    "title": "A focused partner for",
    "accent": "meaningful work.",
    "items": [
      {
        "title": "Grounded in the problem",
        "body": "We start with the people, workflows, and outcomes the software needs to serve."
      },
      {
        "title": "Designed for change",
        "body": "Clear architecture and careful product decisions help teams evolve what they build."
      },
      {
        "title": "Built in partnership",
        "body": "Regular feedback keeps priorities visible and decisions connected to your team."
      }
    ]
  },
  "process": {
    "eyebrow": "From first conversation to launch",
    "title": "A clear path from idea to",
    "accent": "working software.",
    "steps": [
      {
        "title": "Discover",
        "body": "Understand the users, goals, constraints, and current systems."
      },
      {
        "title": "Plan",
        "body": "Shape the product scope and technical approach together."
      },
      {
        "title": "Build",
        "body": "Develop in reviewed increments with quality checks throughout."
      },
      {
        "title": "Evolve",
        "body": "Support the product and improve it as needs change."
      }
    ]
  },
  "industries": {
    "eyebrow": "Industries and communities",
    "title": "Technology that meets",
    "accent": "different needs.",
    "body": "Rock Hub's existing platforms span digital giving, financial participation, entertainment, fashion, commerce, and social connection. We bring the same listening and engineering discipline to new challenges.",
    "tags": [
      "Financial services",
      "Social impact",
      "Media and entertainment",
      "Commerce",
      "Fashion and design",
      "Public services"
    ]
  },
  "insights": {
    "eyebrow": "Latest insights",
    "title": "Ideas shared for progress.",
    "link": {
      "label": "Visit the blog",
      "href": "/blog"
    },
    "emptyAvailable": "New stories will appear here as they are published.",
    "emptyUnavailable": "Insights will appear when the content service is connected."
  },
  "contact": {
    "eyebrow": "Build with us",
    "title": "Have a challenge worth solving?",
    "body": "Tell us what you're working toward. We're open to product, investment, and technology collaboration conversations.",
    "link": {
      "label": "Start a conversation",
      "href": "/contact"
    },
    "detailsEyebrow": "Contact Rock Hub",
    "detailsTitle": "Ethiopia • United States",
    "detailsBody": "Business, investment, and technology collaboration inquiries.",
    "detailsLink": {
      "label": "Contact our team",
      "href": "/contact"
    }
  },
  "faq": {
    "eyebrow": "Frequently asked questions",
    "title": "A few things you may want to",
    "accent": "know.",
    "body": "Have a question about a specific project? Tell us about it and we can talk through the details.",
    "link": {
      "label": "Ask us directly",
      "href": "/contact"
    },
    "items": [
      {
        "question": "What kinds of software projects do you take on?",
        "answer": "Rock Hub works on digital platforms and business software, including web and mobile products, enterprise systems, and connected services. We can discuss your needs and determine whether there is a good fit."
      },
      {
        "question": "How long does a project take?",
        "answer": "Timing depends on project scope, integrations, and delivery priorities. After an initial conversation, we can help define a practical scope and timeline."
      },
      {
        "question": "How do you price a project?",
        "answer": "We prepare estimates around the requirements, scope, and delivery approach. Contact us with an outline of what you are looking to build to start that discussion."
      },
      {
        "question": "Can you work with an existing product or team?",
        "answer": "We can discuss extending an existing platform, integrating systems, or collaborating with your team. The best approach depends on your current technology and goals."
      },
      {
        "question": "Do you provide ongoing maintenance and support?",
        "answer": "Ongoing support and software maintenance are among our services. We can discuss the level of support that suits your product and operating needs."
      }
    ]
  }
}$content$::jsonb),
  ('about', $content${
  "intro": {
    "kicker": "About Rock Hub Technology",
    "title": "A shared foundation for digital progress.",
    "description": "Rock Hub Technology is building a collaborative technology ecosystem rooted in Ethiopia and connected to international opportunity."
  },
  "background": {
    "eyebrow": "Our background",
    "title": "Technology moves further when",
    "accent": "we move together.",
    "paragraphs": [
      "Rock Hub Technology brings together digital platforms across financial technology, charity, entertainment, commerce, social connection, fashion, and artificial intelligence. Our work starts from a belief that cooperation can make technology more useful to the communities and industries it serves.",
      "With a connection to Ethiopia and the United States, we combine an understanding of local markets with an international operating vision. Our goal is to create platforms and software that help people and organizations move from an idea to a useful digital product."
    ]
  },
  "vision": {
    "label": "Our vision",
    "text": "To serve as a premier Tech Valley hub in Ethiopia built on the power of cooperation—recognized locally and internationally as a unifying force for digital innovation, modern financial technology, and world-class software engineering."
  },
  "mission": {
    "label": "Our mission",
    "text": "To build resilient, intelligent, and accessible digital technologies through cooperation—modernizing finance, empowering communities, elevating creative and fashion industries, and connecting Ethiopia to global digital standards while going Beyond Every Dimension in everything we create."
  },
  "principles": {
    "eyebrow": "What guides us",
    "title": "Principles with",
    "accent": "purpose.",
    "items": [
      {
        "title": "Cooperation over competition",
        "body": "We believe progress accelerates when people and organizations build together."
      },
      {
        "title": "A resilient foundation",
        "body": "We value clear engineering decisions and systems that can adapt."
      },
      {
        "title": "Useful innovation",
        "body": "We explore new possibilities with a practical focus on usefulness."
      },
      {
        "title": "Respect for people",
        "body": "Technology should answer real needs and make services easier to use."
      }
    ]
  },
  "approach": {
    "eyebrow": "How we work",
    "title": "A thoughtful approach to",
    "accent": "every engagement.",
    "steps": [
      {
        "title": "Listen",
        "body": "Learn the context, people, and work the product should support."
      },
      {
        "title": "Make it clear",
        "body": "Define priorities and explain the technical choices in plain terms."
      },
      {
        "title": "Build together",
        "body": "Keep the work visible and invite feedback as the product takes shape."
      }
    ]
  },
  "leadership": {
    "eyebrow": "Leadership",
    "title": "People bringing",
    "accent": "ideas together."
  },
  "cta": {
    "eyebrow": "Let's work together",
    "title": "Start with a conversation.",
    "body": "Share the opportunity or challenge you're exploring, and we can discuss the next step.",
    "link": {
      "label": "Contact Rock Hub",
      "href": "/contact"
    }
  }
}$content$::jsonb),
  ('portfolio', $content${
  "intro": {
    "kicker": "Selected platforms",
    "title": "Digital products built for people and possibility.",
    "description": "Explore a selection of platforms represented in Rock Hub Technology's current company materials, spanning digital giving, entertainment, and financial participation."
  },
  "filters": [
    "All work",
    "Social impact",
    "Digital platforms",
    "Financial technology"
  ],
  "note": "This selection uses projects documented in the existing Rock Hub company materials. Product screenshots, client approvals, and public repositories were not present in the workspace.",
  "cta": {
    "eyebrow": "Have a challenge in mind?",
    "title": "Let's make the next useful thing.",
    "link": {
      "label": "Discuss a project",
      "href": "/contact"
    }
  },
  "projects": [
    {
      "slug": "go-fund-me-ethiopia",
      "name": "Go Fund Me Ethiopia",
      "sector": "Digital Charity",
      "platformType": "Digital charity platform",
      "description": "A digital charity platform connecting donors in Ethiopia and across the global diaspora with verified causes, medical support, education funding, and community relief.",
      "capabilities": [
        "Verified causes",
        "Medical support",
        "Education funding",
        "Community relief"
      ],
      "url": "https://www.gofundmeethiopia.com",
      "mark": "GF",
      "category": "Social impact",
      "problem": "Make community giving and support for verified causes easier to access.",
      "featured": true,
      "visible": true,
      "image": {
        "url": "",
        "alt": ""
      }
    },
    {
      "slug": "adwa-short",
      "name": "Adwa Short",
      "sector": "Short Movie Streaming",
      "platformType": "Mobile-first streaming platform",
      "description": "A mobile-first short-movie streaming platform delivering high-impact serialized stories through approximately two-minute episodes while creating opportunities for Ethiopian filmmakers, writers, and actors.",
      "capabilities": [
        "Approximately two-minute episodes",
        "Opportunities for Ethiopian filmmakers, writers, and actors"
      ],
      "url": "https://www.adewashort.com",
      "mark": "AS",
      "category": "Digital platforms",
      "problem": "Create a mobile-first space for short-form Ethiopian stories and digital entertainment.",
      "featured": true,
      "visible": true,
      "image": {
        "url": "",
        "alt": ""
      }
    },
    {
      "slug": "merkato-fund",
      "name": "Merkato Fund",
      "sector": "Hybrid Financial System",
      "platformType": "Unified digital financial platform",
      "description": "A unified digital financial platform combining Lottery, Ekub, Banking, and Capital Market opportunities.",
      "capabilities": [
        "Lottery",
        "Ekub",
        "Banking",
        "Capital Market opportunities"
      ],
      "url": "https://www.merkatofund.com",
      "mark": "MF",
      "category": "Financial technology",
      "problem": "Bring several financial participation models together in one digital platform.",
      "featured": true,
      "visible": true,
      "image": {
        "url": "",
        "alt": ""
      }
    },
    {
      "slug": "bensacherta",
      "name": "Bensacherta",
      "sector": "Digital Bidding",
      "platformType": "Mobile application and website",
      "description": "An online bidding platform that modernizes auctions through transparent and accessible real-time bidding.",
      "capabilities": [
        "Transparent online auctions",
        "Accessible real-time bidding"
      ],
      "url": "",
      "mark": "B",
      "category": "Digital platforms",
      "problem": "Modernize auctions with transparent, accessible real-time bidding.",
      "featured": false,
      "visible": true,
      "image": {
        "url": "",
        "alt": ""
      }
    },
    {
      "slug": "date-me",
      "name": "Date Me",
      "sector": "Dating and Social Networking",
      "platformType": "Mobile application and website",
      "description": "A modern social connection platform designed to help people establish genuine, respectful, and meaningful relationships through smart matching, verified profiles, and privacy controls.",
      "capabilities": [
        "Smart matching",
        "Verified profiles",
        "Privacy controls"
      ],
      "url": "",
      "mark": "DM",
      "category": "Digital platforms",
      "problem": "Help people build genuine, respectful relationships through thoughtful matching and privacy.",
      "featured": false,
      "visible": true,
      "image": {
        "url": "",
        "alt": ""
      }
    },
    {
      "slug": "sally-fashion",
      "name": "Sally Fashion",
      "sector": "Fashion Education and Design",
      "platformType": "Mobile application and website",
      "description": "An online fashion education and designing platform where students and aspiring designers can learn fashion design, tailoring, and styling while developing their own collections.",
      "capabilities": [
        "Fashion design learning",
        "Tailoring and styling",
        "Collection development"
      ],
      "url": "",
      "mark": "SF",
      "category": "Digital platforms",
      "problem": "Make fashion education, tailoring, styling, and collection development more accessible.",
      "featured": false,
      "visible": true,
      "image": {
        "url": "",
        "alt": ""
      }
    },
    {
      "slug": "number-9-luxury",
      "name": "Number 9 Luxury",
      "sector": "Luxury Fashion and AI",
      "platformType": "AI-integrated mobile application",
      "description": "A premium tuxedo retail platform allowing customers to explore, purchase, and order luxury tuxedos with AI-powered virtual try-on functionality.",
      "capabilities": [
        "Luxury tuxedo exploration and ordering",
        "AI-powered virtual try-on"
      ],
      "url": "",
      "mark": "N9",
      "category": "Digital platforms",
      "problem": "Bring premium tuxedo retail and AI-powered virtual try-on into one mobile experience.",
      "featured": false,
      "visible": true,
      "image": {
        "url": "",
        "alt": ""
      }
    }
  ]
}$content$::jsonb),
  ('services', $content${
  "intro": {
    "kicker": "Services • From strategy through delivery",
    "title": "Engineering for the work your business needs to do.",
    "description": "Rock Hub Technology builds digital platforms and business software around real workflows. We bring product thinking, software engineering, and practical collaboration to each engagement."
  },
  "heading": {
    "eyebrow": "How we can help",
    "title": "Technology shaped around",
    "accent": "your operation.",
    "link": {
      "label": "Discuss a project",
      "href": "/contact"
    }
  },
  "evidence": {
    "eyebrow": "Technology in current use",
    "title": "A stack we can",
    "accent": "stand behind.",
    "body": "These technologies are represented in the current Rock Hub website and platform workspace. Other tools are selected for a project after its needs are understood.",
    "groups": [
      {
        "group": "Application development",
        "items": [
          "React",
          "Next.js",
          "TypeScript",
          "JavaScript",
          "Tailwind CSS"
        ]
      },
      {
        "group": "CMS and data",
        "items": [
          "Payload CMS"
        ]
      }
    ]
  },
  "approach": {
    "eyebrow": "Our approach",
    "title": "Understand first.",
    "accent": "Build with intent.",
    "steps": [
      {
        "title": "Discover",
        "body": "Clarify users, constraints, risks, and the business outcome."
      },
      {
        "title": "Shape",
        "body": "Agree on scope, architecture, and a delivery plan that fits."
      },
      {
        "title": "Deliver",
        "body": "Build in visible increments and review with your team."
      },
      {
        "title": "Improve",
        "body": "Support the platform as needs and usage evolve."
      }
    ]
  },
  "cta": {
    "eyebrow": "Start a conversation",
    "title": "Bring us the problem.",
    "accent": "We'll explore the solution.",
    "link": {
      "label": "Get in touch",
      "href": "/contact"
    }
  },
  "items": [
    {
      "title": "Custom Software Development",
      "short": "Purpose-built software. Lasting business value.",
      "icon": "code",
      "description": "From complex workflows to ambitious new products, we build reliable software around the way your business works.",
      "details": [
        "Business analysis and product strategy",
        "Scalable architecture and full-stack engineering",
        "Integration, testing, and long-term evolution"
      ],
      "visible": true,
      "image": {
        "url": "",
        "alt": ""
      }
    },
    {
      "title": "Web Application Development",
      "short": "Powerful experiences, built for the modern web.",
      "icon": "globe",
      "description": "Fast, accessible, and secure web applications that turn complex interactions into intuitive digital experiences.",
      "details": [
        "Customer portals and SaaS platforms",
        "Progressive web applications",
        "Performance, accessibility, and search optimization"
      ],
      "visible": true,
      "image": {
        "url": "",
        "alt": ""
      }
    },
    {
      "title": "Mobile Application Development",
      "short": "Your business, wherever your customers are.",
      "icon": "mobile",
      "description": "Thoughtfully engineered mobile experiences that connect your organization with people on the move.",
      "details": [
        "iOS and Android application development",
        "Cross-platform interfaces and shared services",
        "Release management and ongoing improvement"
      ],
      "visible": true,
      "image": {
        "url": "",
        "alt": ""
      }
    },
    {
      "title": "Enterprise Software Solutions",
      "short": "Bring your systems, teams, and data together.",
      "icon": "layers",
      "description": "Connected enterprise platforms that simplify operations, improve visibility, and support sustainable growth.",
      "details": [
        "ERP and operational workflow systems",
        "Role-based access and enterprise integration",
        "Legacy modernization and data migration"
      ],
      "visible": true,
      "image": {
        "url": "",
        "alt": ""
      }
    },
    {
      "title": "AI & Intelligent Automation",
      "short": "Less repetitive work. More human possibility.",
      "icon": "ai",
      "description": "Practical intelligence and responsible automation designed to solve real operational challenges.",
      "details": [
        "AI-assisted workflows and document processing",
        "Knowledge retrieval and intelligent assistants",
        "Human oversight, evaluation, and responsible deployment"
      ],
      "visible": true,
      "image": {
        "url": "",
        "alt": ""
      }
    },
    {
      "title": "UI/UX Design",
      "short": "Intuitive by design. Meaningful by experience.",
      "icon": "pen",
      "description": "Research-led digital experiences that bring clarity to complexity and put people at the heart of your product.",
      "details": [
        "Discovery, user research, and journey mapping",
        "Prototyping and usability testing",
        "Accessible interfaces and design systems"
      ],
      "visible": true,
      "image": {
        "url": "",
        "alt": ""
      }
    },
    {
      "title": "Cloud Solutions & Infrastructure",
      "short": "A resilient foundation for your next chapter.",
      "icon": "cloud",
      "description": "Cloud infrastructure that balances reliability, performance, security, and cost as your business scales.",
      "details": [
        "Cloud architecture and migration planning",
        "Containers, CI/CD, and observability",
        "Resilience, recovery, and operational support"
      ],
      "visible": true,
      "image": {
        "url": "",
        "alt": ""
      }
    },
    {
      "title": "Database & API Development",
      "short": "Connected data. Limitless possibilities.",
      "icon": "database",
      "description": "Well-structured data platforms and dependable APIs that keep information flowing across your organization.",
      "details": [
        "Relational and document database design",
        "Secure API development and integrations",
        "Data integrity, optimization, and documentation"
      ],
      "visible": true,
      "image": {
        "url": "",
        "alt": ""
      }
    },
    {
      "title": "IT Consulting & Digital Transformation",
      "short": "A clear path from ambition to execution.",
      "icon": "strategy",
      "description": "Independent technical thinking and practical roadmaps that connect technology investment with business priorities.",
      "details": [
        "Technology assessment and modernization roadmaps",
        "Solution architecture and platform selection",
        "Delivery planning and organizational alignment"
      ],
      "visible": true,
      "image": {
        "url": "",
        "alt": ""
      }
    },
    {
      "title": "Software Maintenance & Support",
      "short": "Built for today. Supported for tomorrow.",
      "icon": "support",
      "description": "Proactive care that keeps your systems dependable, secure, and ready for what comes next.",
      "details": [
        "Application monitoring and incident response planning",
        "Security updates and performance improvements",
        "Continuous enhancement and technical support"
      ],
      "visible": true,
      "image": {
        "url": "",
        "alt": ""
      }
    }
  ]
}$content$::jsonb),
  ('contact', $content${
  "intro": {
    "kicker": "Contact Rock Hub Technology",
    "title": "Let's build the next possibility together.",
    "description": "Reach our team about partnerships, investment, technology collaboration, press, or a general inquiry."
  },
  "aside": {
    "eyebrow": "Talk with us",
    "title": "Open to",
    "accent": "cooperation.",
    "body": "We welcome conversations with investors, businesses, innovators, and communities.",
    "locationsLabel": "Locations",
    "locations": [
      "Ethiopia",
      "United States"
    ],
    "locationNote": "Regional presence; street addresses not provided.",
    "phoneLabel": "Official phone numbers",
    "phones": [
      "+251 958 492 294",
      "+251 932 080 103",
      "+251 911 008 822"
    ],
    "emailLabel": "Email",
    "email": "",
    "addressLabel": "Address",
    "address": "",
    "socialLabel": "Follow Rock Hub",
    "socials": []
  },
  "formHeading": "Send an inquiry"
}$content$::jsonb),
  ('navigation', $content${
  "links": [
    {
      "label": "Home",
      "href": "/"
    },
    {
      "label": "About",
      "href": "/about"
    },
    {
      "label": "Portfolio",
      "href": "/portfolio"
    },
    {
      "label": "Services",
      "href": "/services"
    },
    {
      "label": "Blog",
      "href": "/blog"
    },
    {
      "label": "Contact",
      "href": "/contact"
    }
  ],
  "cta": {
    "label": "Let's talk",
    "href": "/contact"
  },
  "footer": {
    "description": "A technology hub advancing Ethiopia's digital future through cooperation, innovation, and shared progress.",
    "motto": "Beyond Every Dimension",
    "locations": "Ethiopia • United States",
    "exploreHeading": "Explore",
    "platformsHeading": "Our platforms",
    "platformsCount": 4,
    "contactHeading": "Contact",
    "privacy": {
      "label": "Privacy Policy",
      "href": "/privacy"
    },
    "terms": {
      "label": "Terms and Conditions",
      "href": "/terms"
    },
    "copyright": "© {year} Rock Hub Technology. {motto}."
  }
}$content$::jsonb)
on conflict (section) do nothing;

-- Verification (run after the statements above):
-- select section, updated_at from public.site_content order by section;
-- select length(data::text) from public.site_content order by section;
