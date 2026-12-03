export const opportunities = [
  {
    id: "devpost-hackathons",
    title: "Devpost hackathons directory",
    organiser: "Devpost",
    category: "Hackathons",
    eligibility:
      "Check each organiser’s rules; participation requirements vary by hackathon.",
    deadline: "Varies by listing",
    skills: ["Problem solving", "Prototyping", "Presentation"],
    url: "https://devpost.com/hackathons",
    type: "Official directory",
    description:
      "Official Devpost directory for discovering hackathons and their organiser-provided participation details. This record represents the directory, not a verified open hackathon vacancy.",
  },
  {
    id: "internshala-internships",
    title: "Internshala internships directory",
    organiser: "Internshala",
    category: "Internships",
    eligibility:
      "Check each internship listing’s requirements and application instructions.",
    deadline: "Varies by listing",
    skills: ["Role-specific skills", "Communication", "Professional practice"],
    url: "https://internshala.com/internships/",
    type: "Official directory",
    description:
      "Official Internshala directory for browsing internship opportunities with listing-level filters and requirements. This record represents the directory, not a verified open internship vacancy.",
  },
  {
    id: "national-scholarship-portal",
    title: "National Scholarship Portal directory",
    organiser: "National Scholarship Portal",
    category: "Scholarships",
    eligibility:
      "Check each scholarship scheme’s eligibility criteria on the portal.",
    deadline: "Varies by listing",
    skills: ["Academic planning", "Application writing", "Documentation"],
    url: "https://scholarships.gov.in/",
    type: "Official directory",
    description:
      "Official Government of India portal for finding scholarship schemes and reviewing scheme-specific application information. This record represents the portal, not a verified open scholarship listing.",
  },
  {
    id: "devpost-build-competitions",
    title: "Devpost build competitions directory",
    organiser: "Devpost",
    category: "Coding competitions",
    eligibility:
      "Check each organiser’s rules; participation requirements vary by build competition.",
    deadline: "Varies by listing",
    skills: ["Programming", "Project building", "Teamwork"],
    url: "https://devpost.com/hackathons",
    type: "Official directory",
    description:
      "Devpost’s hackathon directory also supports discovery of build-focused coding competitions where participants create and submit projects. This record is about build competitions, not algorithm contests, and is not a verified open competition listing.",
  },
  {
    id: "google-developer-workshops",
    title: "Google developer workshops directory",
    organiser: "Google for Developers",
    category: "Workshops",
    eligibility: "Check each event’s registration and participation details.",
    deadline: "Varies by listing",
    skills: [
      "Hands-on learning",
      "Cloud and web development",
      "Technical problem solving",
    ],
    url: "https://developers.google.com/events",
    type: "Official directory",
    description:
      "Official Google for Developers events directory featuring hands-on labs, workshops, and technical sessions across Google developer platforms. This record represents the directory, not a verified open workshop registration.",
  },
  {
    id: "google-developer-online-events",
    title: "Google developer online events directory",
    organiser: "Google for Developers",
    category: "Online events",
    eligibility: "Check each event’s registration and participation details.",
    deadline: "Varies by listing",
    skills: ["Developer tools", "Technical learning", "Networking"],
    url: "https://developers.google.com/events",
    type: "Official directory",
    description:
      "Official Google for Developers events directory that includes online technical sessions and virtual learning events. This record represents the directory, not a verified open online-event registration.",
  },
] as const;
