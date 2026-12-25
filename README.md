# ASPATAAL

**Aspataal** is a healthcare management system built to establish clear communication between patients and healthcare facilities.

🔗 **Live Demo:** [aspataal-healthcare.bolt.host](https://aspataal-healthcare.bolt.host/)

---

## Tech Stack

- **Frontend:** TypeScript, Vite, Tailwind CSS
- **Backend / Database:** Supabase (PostgreSQL / PLpgSQL migrations)
- **Tooling:** ESLint, PostCSS

| Language   | Share |
|------------|-------|
| TypeScript | 90.3% |
| PLpgSQL    | 4.9%  |
| CSS        | 3.3%  |
| JavaScript | 1.2%  |
| HTML       | 0.3%  |

---

## Project Structure

```text
ASPATAAL/
├── .bolt/                  # Bolt project configuration
├── src/                    # Application source code
├── supabase/
│   └── migrations/         # Database schema & PLpgSQL migrations
├── eslint.config.js        # ESLint configuration
├── index.html              # Entry HTML file
├── package.json            # Dependencies and scripts
├── postcss.config.js       # PostCSS configuration
├── tailwind.config.js      # Tailwind CSS configuration
├── tsconfig.json           # TypeScript configuration
└── vite.config.ts          # Vite configuration

**Getting Started**
_Prerequisites_
Node.js (v18 or higher recommended)
npm (included with Node.js)
A Supabase project

**Installation**
1. Clone the Repository
git clone [https://github.com/AchalSharma777/ASPATAAL.git](https://github.com/AchalSharma777/ASPATAAL.git)
cd ASPATAAL
2. Install dependencies
npm install
3. Configure environment variables
Create a .env file in the root directory and add your Supabase credentials:
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
4. Set up the database
Apply the SQL migrations located in supabase/migrations/ to your Supabase project using the Supabase CLI or the SQL Editor in your Supabase dashboard.
5. Run the development server
npm run dev
6. Build for production
npm run build

**Features**
Update this list with the exact workflows implemented in src/.
1. Patient and healthcare facility communication portal
2. Structured database backend powered by Supabase migrations
3. Responsive UI built with Tailwind CSS

**Contributing**
1. Create a feature branch (git checkout -b feature/your-feature)
2. Commit your changes (git commit -m "Add your feature")
3. Push to the branch (git push origin feature/your-feature)
4. Open a Pull Request

**Author**
Achal Sharma
