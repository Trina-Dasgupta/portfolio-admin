export const SITE_URL = "https://trinadasgupta.in";

// Each section of the panel: how its items look in the list, and the tabs and
// fields of the page that edits one of them.
export const COLLECTIONS = {
  projects: {
    title: "Projects",
    singular: "project",
    endpoint: "/project",
    description: "Shown on your site with the newest first",
    sort: (a, b) => b.createdAt.localeCompare(a.createdAt),
    row: (item) => ({
      image: item.images?.[0],
      wide: true,
      title: item.name,
      subtitle: item.description,
      meta: item.stack,
      badges: [item.videoLink && "Video", !item.gitHubLink && "Private code"],
    }),
    siteLink: (item) => `${SITE_URL}/projects/${item.navLink}`,
    slug: { from: "name", to: "navLink" },
    tabs: [
      {
        label: "Basics",
        fields: [
          { name: "name", label: "Name", placeholder: "Corrective RAG" },
          {
            name: "navLink",
            label: "Page address",
            placeholder: "corrective-rag",
            prefix: "trinadasgupta.in/projects/",
          },
          {
            name: "description",
            label: "Short description",
            type: "textarea",
            placeholder: "One or two sentences on what it does",
          },
          { name: "gitHubLink", label: "GitHub link", type: "url", optional: true, hint: "Leave empty if the code is private" },
          { name: "liveLink", label: "Live link", type: "url", optional: true, hint: "Leave empty if there is no demo" },
          { name: "videoLink", label: "Video link", type: "url", optional: true, hint: "A link to an .mp4 file" },
        ],
      },
      {
        label: "Images",
        fields: [{ name: "images", label: "Images", type: "images", max: 12, hint: "The first image is the cover" }],
      },
      {
        label: "Tech",
        fields: [
          { name: "stack", label: "Main stack", placeholder: "Python, TypeScript" },
          { name: "tags", label: "Tags", type: "tags", tagKey: "topic", placeholder: "LangGraph" },
          { name: "languagesUsed", label: "Languages", type: "languages" },
          { name: "developmentSummary", label: "Development summary", type: "pairs" },
        ],
      },
      { label: "README", fields: [{ name: "readmeContent", label: "README", type: "readme" }] },
    ],
  },

  experience: {
    title: "Experience",
    singular: "experience",
    endpoint: "/experience",
    description: "Your current job is shown first",
    row: (item) => ({
      image: item.companyLogo,
      title: item.title,
      subtitle: item.location,
      meta: item.timeLine,
      badges: [item.isCurrent && "Current"],
    }),
    siteLink: () => `${SITE_URL}/experience`,
    tabs: [
      {
        label: "Basics",
        fields: [
          { name: "companyLogo", label: "Company logo", type: "image" },
          { name: "title", label: "Job title and company", placeholder: "AI/ML Engineer, Rezolve AI" },
          { name: "location", label: "Location", placeholder: "Kolkata (Hybrid)" },
          { name: "timeLine", label: "Dates", placeholder: "Mar 2026 - Present" },
          { name: "isCurrent", label: "This is my current job", type: "switch" },
        ],
      },
      {
        label: "Achievements",
        fields: [{ name: "keyAchievements", label: "Key achievements", type: "list", itemName: "achievement" }],
      },
      {
        label: "Tech",
        fields: [{ name: "technologiesUsed", label: "Technologies used", type: "tags", placeholder: "FastAPI" }],
      },
    ],
  },

  achievements: {
    title: "Achievements",
    singular: "achievement",
    endpoint: "/achievement",
    description: "Awards, internships and certificates",
    row: (item) => ({
      image: item.companyLogo,
      title: item.title,
      subtitle: item.descriptionTitle,
      meta: item.timeLine,
    }),
    siteLink: () => `${SITE_URL}/achievements`,
    tabs: [
      {
        label: "Basics",
        fields: [
          { name: "companyLogo", label: "Logo", type: "image" },
          { name: "title", label: "Title", placeholder: "IEEE Winter Internship" },
          { name: "timeLine", label: "Date", placeholder: "Dec 2022" },
        ],
      },
      {
        label: "Details",
        fields: [
          { name: "descriptionTitle", label: "Heading", placeholder: "Full Stack Project" },
          { name: "descriptionPoints", label: "Points", type: "list", itemName: "point" },
        ],
      },
      { label: "Images", fields: [{ name: "images", label: "Images", type: "images", max: 2 }] },
    ],
  },

  blogs: {
    title: "Blogs",
    singular: "blog",
    endpoint: "/blog",
    description: "Links to the articles you have published",
    row: (item) => ({
      title: item.title,
      subtitle: item.excerpt,
      meta: item.date,
      badges: [item.category],
    }),
    siteLink: () => `${SITE_URL}/blogs`,
    tabs: [
      {
        label: "Basics",
        fields: [
          { name: "title", label: "Title" },
          { name: "excerpt", label: "Summary", type: "textarea" },
          { name: "mediumLink", label: "Article link", type: "url" },
          { name: "category", label: "Category", placeholder: "Python" },
          { name: "date", label: "Date", placeholder: "Apr 25, 2025" },
          { name: "readTime", label: "Reading time", placeholder: "3 min read" },
        ],
      },
    ],
  },
};
