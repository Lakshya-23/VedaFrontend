# VedaAI Assignment Walkthrough

VedaAI is a full stack platform that empowers teachers to instantly generate structured question papers and assessments. By uploading reference materials and configuring question types, teachers can leverage the power of AI to create highcquality, customized exam papers.

##  Key Features

1. **AI-Powered Generation**: Create assessments instantly using Google's Gemini AI based on uploaded reference materials (PDF, text, or images). The AI generates questions based on the provided context.
2. **Customizable Question Config**: Granular control over the assignment. Choose the number of questions, specify types (Multiple Choice, Short Answer, Diagram-Based, Numerical), and define marks per question.
3. **Real-Time Status Tracking**: Live progress tracking via WebSocket connections.
4. **Native PDF Export**: Download the generated question paper as a structured PDF document, complete with an answer key.
5. **Pixel-Perfect UI**: Fully responsive frontend built with Next.js and Tailwind CSS.

##  Architecture Overview

VedaAI utilizes a robust, asynchronous architecture designed to handle long-running AI generation tasks without blocking the main thread or risking HTTP timeouts.

```mermaid
graph TB
    subgraph Frontend["Frontend (Next.js)"]
        A["App Router Pages"] --> B["Zustand Store"]
        A --> C["Socket.IO Client"]
        A --> D["API Service Layer"]
    end

    subgraph Backend["Backend (Express)"]
        E["Express Server + Socket.IO"] --> F["Controllers & Services"]
        F --> G["MongoDB (Mongoose)"]
        F --> H["BullMQ Job Queue (Redis)"]
        H --> I["Worker Process"]
        I --> J["Gemini AI API"]
        I --> G
        I --> E
    end

    D -->|REST API| E
    C -->|WebSocket| E
```

### Approach & Engineering Decisions

- **Asynchronous Job Queue**: AI operations can take 10-30 seconds. By using **BullMQ** and Redis, job processing is decoupled from the main Express thread. The frontend receives an immediate `201 Created` response, preventing Vercel/Render timeouts.
- **Real-time WebSocket Updates**: Once a job is queued, the frontend connects to a  Socket.IO "room" specifically for that assignment ID. The BullMQ worker emits status updates (`processing`, `completed`), which are pushed down to the client.
- **Resource Conservative Polling**: To accommodate Redis limits, the BullMQ worker is configured with a conservative `drainDelay` of 30 seconds when idle, preserving command quotas while maintaining reliability.
- **Native PDF Extraction & Export**:
  - **Input**: User uploads (PDFs) are parsed natively on the backend to text blocks, injecting context into the Gemini prompt.
  - **Output**: utilizes `@react-pdf/renderer` to generate multi page PDF document directly in the browser, rather than relying on low-quality DOM canvas screenshots.
- **AI JSON Prompting**:This ensures maximum control over the prompt builder and enforces a strict JSON schema generation from the AI for reliable parsing against our TypeScript interfaces.

## 💻 Tech Stack

| Frontend | Backend | Infrastructure |
|----------|---------|----------------|
| Next.js 16 (App Router) | Node.js & Express 5 | MongoDB Atlas |
| React 19 | TypeScript | Upstash Redis |
| Tailwind CSS | Mongoose | BullMQ |
| Shadcn UI | Socket.IO | Google Gemini API |
| Zustand | Multer (File Uploads) | |
| @react-pdf/renderer | pdf-parse | |

## 📂 Project Structure

```text
vedaai_assignment/
├── frontend/
│   ├── src/
│   │   ├── app/             
│   │   ├── components/       # Reusable UI components (Layout, Create, Output)
│   │   ├── lib/              # API and Socket.IO client utilities
│   │   ├── store/            # Zustand state management
│   │   └── types/            # TypeScript interfaces
│   └── ...
├── backend/
│   ├── src/
│   │   ├── controllers/      # Express route controllers
│   │   ├── models/           # Mongoose schemas
│   │   ├── routes/           # API route definitions
│   │   ├── services/         # Business logic (AI, DB, Queues, Files)
│   │   └── index.ts          # Server entry point & Socket initialization
│   └── ...
```

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/assignments` | Create assignment job |
| `GET` | `/api/assignments` | List all assignments |
| `GET` | `/api/assignments/:id` | Get single assignment with generated paper |
| `DELETE` | `/api/assignments/:id` | Delete an assignment |

## 🚀 Getting Started

### Prerequisites
- **Node.js** (v18+)
- **MongoDB** connection string
- **Redis** connection string (e.g., Upstash)
- **Google Gemini API Key**

### 1. Backend Setup

```bash
cd backend
npm install
```

**Configure `.env`**:
```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
REDIS_URL=your_redis_connection_string
GEMINI_API_KEY=your_gemini_api_key
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

**Start the Server**:
```bash
npm run dev
# The backend will run on http://localhost:5000
```

### 2. Frontend Setup

```bash
cd frontend
npm install
```

**Configure `.env.local`**:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
```

**Start the Client**:
```bash
npm run dev
# The frontend will run on http://localhost:3000
```

### 3. Usage
Navigate to `http://localhost:3000` in your browser. Click on **Create Assignment**, configure your questions, upload an optional reference PDF, and watch the AI generate your exam paper in real-time!
