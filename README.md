# MathMode

A clean, modern website to help people practice math problems with addition, subtraction, multiplication, and division.

## Features

- **User-friendly Interface**: Clean, modern design with a welcoming user experience
- **Personalized Experience**: Asks for user's name for a personal touch
- **Multiple Operations**: Practice addition (+), subtraction (-), multiplication (×), and division (÷)
- **Customizable Difficulty**: Choose number of digits (1-4) for each number in the problems
- **Real-time Feedback**: Immediate feedback on whether answers are correct or incorrect
- **Progress Tracking**: Keeps track of all results during the session
- **Session Summary**: Shows final results with percentage and detailed breakdown
- **Responsive Design**: Works perfectly on desktop and mobile devices

## Getting Started

### Prerequisites

- Node.js 18.x or later
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd mathmode
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Building for Production

```bash
npm run build
npm start
```

## Deployment

This project is configured for easy deployment to Vercel:

1. Push your code to a Git repository (GitHub, GitLab, or Bitbucket)
2. Import your repository in [Vercel](https://vercel.com)
3. Vercel will automatically detect it's a Next.js project and deploy it

Alternatively, you can deploy using the Vercel CLI:

```bash
npm install -g vercel
vercel
```

## Technology Stack

- **Next.js 14**: React framework with App Router
- **TypeScript**: Type-safe JavaScript
- **Tailwind CSS**: Utility-first CSS framework for styling
- **React Hooks**: Modern React state management

## How It Works

1. **Welcome Screen**: User enters their name
2. **Operation Selection**: Choose from addition, subtraction, multiplication, or division
3. **Difficulty Setting**: Select number of digits for each number (1-4 digits)
4. **Practice Session**: Solve math problems with immediate feedback
5. **Results Summary**: View final score and detailed breakdown of all problems

## Project Structure

```
mathmode/
├── app/
│   ├── globals.css          # Global styles and Tailwind CSS
│   ├── layout.tsx           # Root layout component
│   └── page.tsx             # Main application component
├── public/                  # Static assets
├── .gitignore              # Git ignore rules
├── README.md               # Project documentation
├── next.config.js          # Next.js configuration
├── package.json            # Dependencies and scripts
├── postcss.config.js       # PostCSS configuration
├── tailwind.config.js      # Tailwind CSS configuration
├── tsconfig.json           # TypeScript configuration
└── vercel.json             # Vercel deployment configuration
```

## License

This project is open source and available under the [MIT License](LICENSE).
