# Project Memory

This document provides a comprehensive overview of the project, including its purpose, key technologies, and architecture.

## Project Overview

The project is a modern, full-stack web application built with Next.js and Firebase. It leverages a variety of technologies to provide a rich user experience and a robust backend.

## Key Technologies

### Frontend

*   **Next.js:** A React framework for building server-side rendered and statically generated web applications.
*   **React:** A JavaScript library for building user interfaces.
*   **TypeScript:** A typed superset of JavaScript that compiles to plain JavaScript.
*   **Tailwind CSS:** A utility-first CSS framework for rapidly building custom designs.
*   **Shadcn/ui:** A collection of re-usable components built using Radix UI and Tailwind CSS.
*   **Framer Motion:** A library for creating animations.

### Backend

*   **Firebase:** A platform for building web and mobile applications, providing services such as authentication, database, storage, and hosting.
*   **Genkit:** A framework for building AI-powered features.
*   **Stripe:** A payment processing platform.
*   **Nodemailer:** A library for sending emails.

### Testing

*   **Jest:** A JavaScript testing framework.
*   **React Testing Library:** A library for testing React components.

## Architecture

The application is a Next.js application with a serverless backend. The frontend is built with React and Tailwind CSS, and the backend is powered by Firebase services. The application also uses Genkit for AI-powered features and Stripe for payment processing.

The `next.config.ts` file is configured to:

*   Ignore TypeScript and ESLint errors during builds.
*   Allow server-side rendering of external packages.
*   Set a body size limit of 50mb for server actions.
*   Optimize images from external sources.
*   Set a strict Content Security Policy (CSP) to prevent cross-site scripting (XSS) attacks.

## Project Structure

The project is organized into the following directories:

*   `src/app`: Contains the main application code, including pages, components, and actions.
*   `src/components`: Contains re-usable UI components.
*   `src/lib`: Contains utility functions and libraries.
*   `src/services`: Contains services for interacting with external APIs.
*   `src/ai`: Contains the Genkit AI flows.
*   `docs`: Contains project documentation.