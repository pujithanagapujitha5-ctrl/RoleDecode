export interface SampleJobDescription {
  id: string;
  label: string;
  roleHint: string;
  text: string;
}

export const SAMPLE_JOB_DESCRIPTIONS: SampleJobDescription[] = [
  {
    id: 'swe-frontend-intern',
    label: 'Frontend Engineering Intern',
    roleHint: 'Web Development · Summer Internship',
    text: `Software Engineering Intern — Frontend Experience (Summer 2026)
NovaGrid Cloud Systems · Hybrid (Bengaluru / Remote)

About the Role:
We are seeking an enthusiastic Frontend Engineering Intern to join our Developer Experience squad. You will collaborate cross-functionally with product designers, backend engineers, and QA in an Agile/Scrum environment to ship responsive, accessible web interfaces for our telemetry and workflow orchestration platform.

Key Responsibilities:
- Architect reusable, modular UI components using React 18+, TypeScript, and modern CSS frameworks (Tailwind CSS).
- Consume RESTful APIs and handle asynchronous state management cleanly, including loading, empty, and error states.
- Participate in peer code reviews, write unit/integration tests with Vitest or Jest, and maintain clean Git branching workflows (PRs, rebasing).
- Optimize Core Web Vitals, bundle sizes, and WCAG 2.1 AA accessibility compliance across modern browsers.
- Debug production issues using browser DevTools and collaborate during sprint planning and retrospectives.

Required Qualifications:
- Currently pursuing a B.Tech / B.E. / B.S. in Computer Science, IT, or equivalent practical project experience.
- Solid grasp of HTML5, semantic markup, CSS3 (Flexbox/Grid), and modern JavaScript (ES6+, promises, async/await).
- Hands-on familiarity with React hooks and component-driven architecture (personal projects, hackathons, or coursework count).
- Working knowledge of Git/GitHub for version control.
- Strong written communication skills and eagerness to ask questions and iterate on feedback.

Nice to Have:
- Exposure to TypeScript, Tailwind CSS, or REST API integration.
- A live GitHub portfolio or deployed demo project you can walk us through.`
  },
  {
    id: 'data-analyst-intern',
    label: 'Data Analyst Intern',
    roleHint: 'Analytics & BI · Entry-Level',
    text: `Junior Data & Product Analyst Intern
FinPulse Payments · Full-Time Internship (6 Months)

Overview:
Join our Growth Analytics team to turn raw transactional and user-funnel telemetry into actionable insights for product managers and business stakeholders. You will own exploratory data analysis (EDA), build self-serve KPI dashboards, and support A/B experimentation across our mobile checkout flows.

What You Will Do:
- Write complex SQL queries (joins, CTEs, window functions) against BigQuery / PostgreSQL warehouses to extract clean datasets.
- Clean, transform, and analyze tabular datasets using Python (Pandas, NumPy) or spreadsheets (Excel / Google Sheets pivot tables).
- Build interactive executive dashboards and cohort retention visualizations in Looker Studio or Tableau.
- Partner with product managers to define success metrics, spot anomalies, and present concise findings in weekly stakeholder reviews.
- Document data definitions and QA dashboard accuracy before releasing reports.

Minimum Qualifications:
- Pursuing or recently completed a degree in Data Science, Statistics, Economics, Engineering, or related quantitative field.
- Proficiency in SQL querying and comfort working with relational database tables.
- Working knowledge of Python (Pandas) or R for data wrangling, plus strong spreadsheet fundamentals.
- Ability to translate ambiguous business questions into measurable metrics and communicate insights clearly to non-technical teammates.
- High attention to detail and curiosity about user behavior.

Preferred Skills:
- Experience with Looker Studio, Power BI, or Tableau.
- Basic understanding of A/B testing, hypothesis testing, and probability.`
  },
  {
    id: 'cloud-devops-junior',
    label: 'Cloud & DevOps Intern',
    roleHint: 'Infrastructure · Junior Role',
    text: `Associate Cloud & DevOps Engineering Intern
VertexScale Technologies · On-site / Hybrid

Role Summary:
VertexScale is looking for a curious Cloud & DevOps Intern to help automate our deployment pipelines, containerize microservices, and monitor system reliability on Google Cloud Platform (GCP). You will shadow senior Site Reliability Engineers (SREs) to make shipping code faster and safer for our engineering teams.

Core Responsibilities:
- Containerize Node.js and Python microservices using Docker and write clean multi-stage Dockerfiles.
- Assist in maintaining CI/CD pipelines using GitHub Actions to automate linting, testing, and container builds.
- Provision and manage cloud resources (Cloud Run, Cloud Storage, IAM permissions) following least-privilege security practices.
- Write Bash or Python automation scripts to eliminate repetitive manual operational tasks.
- Monitor application logs and latency alerts, helping troubleshoot deployment or networking issues on Linux environments.

Requirements:
- Final-year undergraduate student or recent graduate in CS, Electronics, or self-taught builder with cloud fundamentals.
- Comfort navigating the Linux command line (SSH, file permissions, process management, environment variables).
- Understanding of how web applications work over HTTP/HTTPS, DNS, and basic networking.
- Familiarity with Git version control and at least one scripting language (Python or Bash).
- Calm, structured problem-solving mindset during debugging and clear documentation habits.

Bonus:
- Exposure to Docker, Kubernetes basics, Terraform (IaC), or Google Cloud Skills Boost badges.`
  }
];
