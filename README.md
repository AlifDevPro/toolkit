# DIU Toolkit

A free student productivity platform for **Daffodil International University (DIU)**. Generate professional cover pages for assignments, lab reports, and final lab reports—merge PDFs, edit documents, and more. No signup required for core features.

![DIU Toolkit](public/og-image.png)

## Features

- **DIU Cover Page Generator** – Create correctly formatted cover pages for assignments with course name, student ID, department, teacher search, and DIU branding
- **Lab Report Cover Page** – Lab report covers with experiment details
- **Final Lab Report Cover** – Final lab report and project cover pages
- **PDF Merger & Editor** – Merge multiple PDFs, reorder pages, split, and edit PDFs for DIU submissions
- **Student Profiles** – Save your info and reuse across cover pages (optional, sign-in required)
- **Teacher Search** – Look up DIU faculty by name from the official directory
- **Multiple Templates** – Default DIU template with professional formatting

## Tech Stack

| Category | Technologies |
|----------|-------------|
| Framework | Next.js 16, React 19 |
| Styling | Tailwind CSS 4 |
| Auth | NextAuth.js (Google OAuth) |
| Database | MongoDB (Mongoose) |
| PDF | pdf-lib, pdfjs-dist |
| Forms | React Hook Form, Zod |
| State | Zustand |
| UI | Radix UI, Lucide Icons |

## Getting Started

### Prerequisites

- Node.js 18+
- npm, yarn, pnpm, or bun
- MongoDB (local or Atlas)
- Google OAuth credentials (for optional sign-in)

### Installation

```bash
# Clone the repository
git clone https://github.com/AlifDevPro/toolkit.git
cd toolkit

# Install dependencies
npm install

# Copy environment variables and edit with your values
cp .env.example .env.local
# Or create .env.local manually (see Environment Variables below)
```

### Environment Variables

Create a `.env.local` file and configure:

| Variable | Required | Description |
|----------|----------|-------------|
| `MONGODB_URI` | Yes | MongoDB connection string |
| `NEXTAUTH_SECRET` | Yes | Secret for NextAuth (generate with `openssl rand -hex 32`) |
| `NEXTAUTH_URL` | Yes | App URL (e.g. `http://localhost:3000` for dev) |
| `AUTH_TRUST_HOST` | Yes | Set to `true` for production |
| `GOOGLE_CLIENT_ID` | No | Google OAuth client ID (for sign-in) |
| `GOOGLE_CLIENT_SECRET` | No | Google OAuth client secret |
| `GROQ_API_KEY` | No | Groq API key (for AI features, if used) |
| `OPENAI_API_KEY` | Yes, for catalog upload | OpenAI API key used to extract courses from offer PDFs |
| `OPENAI_COURSE_MODEL` | No | Cheap vision model for extraction (default `gpt-4.1-mini`) |
| `TEACHER_API_BASE_URL` | No | DIU faculty API URL (default included) |
| `NEXT_PUBLIC_SITE_URL` | Yes (prod) | Production URL for SEO, sitemap, OG images |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | No | Google Analytics 4 ID |
| `ADMIN_EMAIL` | No | Email for admin access |

### Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Build for Production

```bash
npm run build
npm start
```

## Project Structure

```
coverpage/
├── app/
│   ├── (main)/           # Main pages (home, assignment, lab-report, etc.)
│   ├── (auth)/           # Login, auth flows
│   ├── (tools)/          # PDF tools
│   ├── admin/            # Admin dashboard
│   ├── api/              # API routes (auth, PDF, AI)
│   └── layout.tsx        # Root layout, metadata
├── components/
│   ├── coverpage/        # Cover page forms, preview, templates
│   ├── home/             # Hero, features, services
│   ├── layout/           # Navbar, Footer
│   ├── pdf/              # PDF uploader, editor, manager
│   └── ui/               # Shared UI components (shadcn)
├── lib/
│   ├── generateCoverPdf.ts   # PDF generation logic
│   ├── seo.ts                # SEO constants, siteUrl
│   ├── auth.ts               # NextAuth config
│   └── validations/          # Zod schemas
├── models/               # Mongoose models
├── store/                # Zustand stores
├── actions/              # Server actions
└── public/               # Static assets
```

## Routes & Redirects

| Route | Description |
|-------|-------------|
| `/` | Homepage |
| `/assignment` | DIU Cover Page Generator |
| `/lab-report` | Lab Report Cover Page |
| `/final-lab-report` | Final Lab Report Cover |
| `/pdf-tools` | PDF Merger & Editor |
| `/about` | About & developer info |
| `/login` | Sign in (Google) |
| `/profile` | User profile (signed-in) |
| `/admin` | Admin dashboard (admin only) |

Legacy redirects (SEO-friendly):

- `/cover-page-generator` → `/assignment`
- `/pdf-merger` → `/pdf-tools`
- `/assignment-editor` → `/assignment`
- `/pdf-editor` → `/pdf-tools`
- `/project-report` → `/final-lab-report`

## SEO & Metadata

- **Open Graph & Twitter Cards** – Dynamic OG image matching hero section
- **JSON-LD** – WebSite, Organization, FAQ, BreadcrumbList, WebApplication
- **Sitemap** – `/sitemap.xml`
- **Robots** – `/robots.txt`
- **Canonical URLs** – Per-page canonical tags
- **Application name** – "DIU Toolkit" for search results

## Deployment

### Vercel (recommended)

1. Push to GitHub
2. Import project in [Vercel](https://vercel.com)
3. Add environment variables
4. Set `NEXT_PUBLIC_SITE_URL` to your production domain (e.g. `https://diutoolkit.com`)
5. Deploy

On Vercel, `VERCEL_URL` is set automatically; if `NEXT_PUBLIC_SITE_URL` is unset, the app falls back to `https://${VERCEL_URL}` for SEO URLs.

## Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm start` | Run production server |
| `npm run lint` | Run ESLint |

## Author

**Alif Ahmad** – [GitHub](https://github.com/AlifDevPro) · [LinkedIn](https://www.linkedin.com/in/alif-a-7903a029a/)

## License

This project is private. All rights reserved.
