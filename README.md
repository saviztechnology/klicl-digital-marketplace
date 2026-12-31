# KLICL Digital Marketplace

<p align="center">
  **A Digital Commerce & Procurement Platform**
  
  Connecting KLICL, customers, suppliers and organizations through one digital marketplace.
</p>

<p align="center">
  <a href="https://klicl-digital-marketplace.vercel.app">Live Application</a> ┬╖
  <a href="https://github.com/saviztechnology/klicl-digital-marketplace">GitHub Repository</a>
</p>

---

## Overview

## ≡ƒô╕ Application Screenshots

Explore the KLICL Digital Marketplace through the following application screenshots.

### ≡ƒÅá Marketplace Homepage
![Marketplace Homepage](docs/screenshots/home%20page.png)

### ≡ƒôª Products Management
![Products Page](docs/screenshots/products%20page.png)

### ≡ƒ¢Æ Shopping Cart
![Shopping Cart](docs/screenshots/cart%20page.png)

### ≡ƒæ¿ΓÇì≡ƒÆ╝ Admin Dashboard
![Admin Dashboard](docs/screenshots/admin%20dashboard.png)

### ≡ƒÅó Organization Portal
![Organization Portal](docs/screenshots/organization%20portal.png)

### ≡ƒñ¥ Suppliers Portal
![Suppliers Portal](docs/screenshots/suppliers%20portal.png)

**KLICL Digital Marketplace** is a web-based commerce and procurement platform developed for Kilimanjaro International Leather Industries Co. Ltd (KLICL).

The platform provides a centralized digital channel for showcasing products, managing customer inquiries, receiving quotation requests, handling tender-related interactions and supporting bulk-order requirements.

It is designed to improve product visibility, simplify business communication, strengthen procurement engagement and make KLICL products more accessible to customers and organizations.

The system provides dedicated access experiences for internal staff, suppliers and organizational customers.

## Key Features

### Digital Marketplace
- Public product catalogue and product information.
- Product images and cloud-based image storage.
- Product discovery through the marketplace interface.
- Product and business inquiry channels.

### Customer & Organization Portal
- Organization registration and authentication.
- Organization profile management.
- Organization-specific access to marketplace services.
- Support for bulk purchase requirements and quotation inquiries.

### Procurement & Supplier Engagement
- Supplier registration and supplier profiles.
- Procurement-related workflows.
- Tender and quotation engagement.
- Communication between business stakeholders.

### Internal Management
- Role-based staff access.
- Dedicated management interfaces.
- Sales and procurement operational workflows.
- Shop management and staff access structure.

### Platform Infrastructure
- PostgreSQL relational database.
- Prisma ORM and database schema management.
- Vercel Blob cloud storage for product images.
- Secure password hashing.
- Responsive Next.js web application.
- Cloud deployment through Vercel.

## Technology Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Frontend | React 19 |
| Language | TypeScript, JavaScript |
| Styling | Tailwind CSS 4 |
| Database | PostgreSQL |
| Database ORM | Prisma 7 |
| Database Hosting | Neon |
| File Storage | Vercel Blob |
| Authentication | Custom session-based authentication |
| Password Hashing | bcryptjs |
| Email | Nodemailer |
| PDF Generation | pdf-lib |
| QR Code | qrcode.react |
| QR Scanning | html5-qrcode, jsQR |
| Hosting & Deployment | Vercel |
| Version Control | Git & GitHub |

## System Roles

The application supports role-based access for different operational responsibilities.

| Role | Responsibility |
|---|---|
| ADMIN | Platform administration and management |
| HEAD_OF_SALES | Sales oversight and inquiry management |
| PROCUREMENT | Procurement operations |
| SHOP_MANAGER | Shop-level management |
| SHOP_STAFF | Shop operational activities |
| SUPPLIER | Supplier access and engagement |
| ORGANIZATION | Organization registration and marketplace engagement |

Access permissions are managed according to the user's assigned role.

## System Architecture

The platform uses a modern web application architecture.

```text
                  USERS
                    |
                    v
             NEXT.JS APPLICATION
                    |
          +---------+----------+
          |         |          |
          v         v          v
      AUTH/API   MARKETPLACE  PORTALS
          |         |          |
          +---------+----------+
                    |
             APPLICATION DATA
                    |
          +---------+----------+
          |                    |
          v                    v
     NEON POSTGRESQL       VERCEL BLOB
      DATABASE             IMAGE STORAGE
          |
          v
      PRISMA ORM
```

### Infrastructure

- **Application hosting:** Vercel.
- **Database hosting:** Neon PostgreSQL.
- **Image storage:** Vercel Blob.
- **Source code:** GitHub.
- **Deployment:** GitHub-connected Vercel deployment workflow.

## Project Structure

```text
klicl-digital-marketplace/
Γöé
Γö£ΓöÇΓöÇ app/                    # Next.js application routes and pages
Γöé   Γö£ΓöÇΓöÇ api/                # Backend API endpoints
Γöé   Γö£ΓöÇΓöÇ admin/              # Administration interfaces
Γöé   Γö£ΓöÇΓöÇ organizations/      # Organization portal
Γöé   Γö£ΓöÇΓöÇ procurement/        # Procurement interfaces
Γöé   Γö£ΓöÇΓöÇ sales/              # Sales interfaces
Γöé   ΓööΓöÇΓöÇ ...
Γöé
Γö£ΓöÇΓöÇ prisma/
Γöé   Γö£ΓöÇΓöÇ schema.prisma       # Database schema
Γöé   ΓööΓöÇΓöÇ migrations/         # Database migrations
Γöé
Γö£ΓöÇΓöÇ src/
Γöé   ΓööΓöÇΓöÇ lib/                # Shared application libraries
Γöé
Γö£ΓöÇΓöÇ public/
Γöé   ΓööΓöÇΓöÇ images/             # Static public assets
Γöé
Γö£ΓöÇΓöÇ .env.example            # Environment variable template
Γö£ΓöÇΓöÇ prisma.config.ts        # Prisma configuration
Γö£ΓöÇΓöÇ next.config.ts          # Next.js configuration
Γö£ΓöÇΓöÇ package.json
ΓööΓöÇΓöÇ README.md
```

## Getting Started

### Prerequisites

Install the following tools before running the project locally:

- Node.js
- npm
- PostgreSQL database or Neon PostgreSQL account
- Git
- A Vercel account for cloud deployment and Blob Storage

### 1. Clone the Repository

```bash
git clone https://github.com/saviztechnology/klicl-digital-marketplace.git

cd klicl-digital-marketplace
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a local `.env` file using `.env.example` as a reference.

Required configuration:

```env
DATABASE_URL="YOUR_DATABASE_CONNECTION_STRING"

DIRECT_URL="YOUR_DIRECT_DATABASE_CONNECTION_STRING"

SHADOW_DATABASE_URL="YOUR_SHADOW_DATABASE_CONNECTION_STRING"

SEED_ADMIN_PASSWORD="YOUR_INITIAL_ADMIN_PASSWORD"

BLOB_READ_WRITE_TOKEN="YOUR_VERCEL_BLOB_TOKEN"
```

**Security Notice:** Never commit `.env` files, database credentials, passwords or access tokens to GitHub.

### 4. Generate Prisma Client

```bash
npx prisma generate
```

### 5. Database Setup

For an existing database with committed migrations, apply migrations using:

```bash
npx prisma migrate deploy
```

For local development, configure a separate development database and shadow database before creating new migrations.

**Important:** Do not run development migrations or database reset commands against the production database.

### 6. Run the Development Server

```bash
npx next dev
```

Open:

```text
http://localhost:3000
```

The project's configured `npm run dev` script may also be used where its local HTTPS certificate files are available.

## Production Deployment

The application is deployed using Vercel.

### Deployment Workflow

1. Push application changes to GitHub.
2. Connect the repository to Vercel.
3. Configure production environment variables.
4. Connect Neon PostgreSQL.
5. Connect the Vercel Blob Store.
6. Deploy the application.
7. Verify the deployment and application functionality.

### Production Services

| Service | Provider |
|---|---|
| Application Hosting | Vercel |
| Source Code | GitHub |
| PostgreSQL Database | Neon |
| Image Storage | Vercel Blob |

**Live Application:** https://klicl-digital-marketplace.vercel.app

## Security Considerations

Security is an important part of the platform architecture.

- Passwords are hashed using bcryptjs.
- Authentication uses HTTP-only session cookies.
- Role-based authorization controls access to protected resources.
- Server-side validation is used for application inputs.
- Product image uploads enforce file type and size restrictions.
- Production credentials are stored as environment variables.
- Sensitive configuration files are excluded from version control.

Security controls should be reviewed and tested continuously as the application evolves.

## Development Roadmap

Future development and improvement areas include:

- Expanded marketplace analytics and reporting.
- Enhanced procurement and tender workflows.
- Additional organization and supplier self-service capabilities.
- Improved notification and communication workflows.
- Further automation of business operations.
- Performance, security and accessibility improvements.

## Contributing

This repository is maintained for the KLICL Digital Marketplace project.

All code changes should follow a controlled development workflow:

1. Create a feature branch.
2. Implement and test the changes locally.
3. Review database and security implications.
4. Submit changes for review.
5. Merge approved changes into the main branch.

## Project Information

| Item | Details |
|---|---|
| Project | KLICL Digital Marketplace |
| Organization | Kilimanjaro International Leather Industries Co. Ltd |
| Repository Owner | SAVIZ TECHNOLOGY |
| Repository | saviztechnology/klicl-digital-marketplace |
| Production Platform | Vercel |
| Database | Neon PostgreSQL |
| Status | Deployed |

---

<p align="center">
  **KLICL Digital Marketplace**
  
  *Connecting Products, Organizations and Opportunities.*
  
  **KILIMANJARO INTERNATIONAL LEATHER INDUSTRIES CO. LTD**
  
  *Ngozi Zetu, Bidhaa Zetu.*
</p>

---

## Application Screenshots

Explore the KLICL Digital Marketplace through the following application screenshots.

### Marketplace Homepage
![Marketplace Homepage](docs/screenshots/home%20page.png)

### Products Management
![Products Page](docs/screenshots/products%20page.png)

### Shopping Cart
![Shopping Cart](docs/screenshots/cart%20page.png)

### Admin Dashboard
![Admin Dashboard](docs/screenshots/admin%20dashboard.png)

### Organization Portal
![Organization Portal](docs/screenshots/organization%20portal.png)

### Suppliers Portal
![Suppliers Portal](docs/screenshots/suppliers%20portal.png)
