# Store Front Next.js Project Architecture Improvment

Welcome! This document describes your tasks for the Store Front (Next.js) project. Study the current codebase first, then complete the tasks below by refactoring the relevant parts of the project.

---

## Task 01: Next.js — Server-Side API Fetch → Pass Data to Client Component

Refactor the product data-fetching flow to follow the architecture shown in the diagram below.

![Task 01 Reference Diagram](./1.jpg)

---

## Task 02: Next.js — Client Component Post Flow Improvment

Refactor the POST (form submission) flow from Client Components to follow the architecture shown in the diagram below.

![Task 02 Reference Diagram](./2.png)

---

## Running the Project (Node.js)

### Prerequisites

- **Node.js** v24 or later
- **npm** (comes with Node.js)

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a `.env` file in the project root with the following variables:

```env
NEXT_PUBLIC_BASE_API_URL=https://admin.stepupdesign.site
SITE_NAME='Storefront'
NEXT_PUBLIC_SLUG=nxkkb7k6
NEXT_PUBLIC_USE_DOMAIN=true

NEXT_PUBLIC_STORAGE_PROTOCOL=https
NEXT_PUBLIC_STORAGE_HOSTNAME=admin.stepupdesign.site
NEXT_PUBLIC_STORAGE_PORT=''
NEXT_PUBLIC_STORAGE_PATHNAME='/storage/**'

API_DOMAIN=admin.stepupdesign.site
```

### 3. Run in development mode

```bash
npm run dev
```

The app will start on **http://localhost:9002**.
