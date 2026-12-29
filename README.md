# Ashish Academy

This is an internal employee learning platform built with [Next.js](https://nextjs.org). It is frontend only: there is no backend, course data comes from seed JSON files, and progress is saved in the browser.

## Getting Started

First, install the dependencies (Node.js 22.12 or newer):

```bash
npm install
```

Then run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result, and sign in with a demo account:

| Email             | Password   |
| ----------------- | ---------- |
| `user@gmail.com`  | `user@123` |
| `user2@gmail.com` | `user@123` |

The demo sign-in is not real security. Replace it with server-side authentication before using real employee accounts or private content.

## Scripts

| Command             | What it does                  |
| ------------------- | ----------------------------- |
| `npm run dev`       | Start the development server  |
| `npm run build`     | Create a production build     |
| `npm run start`     | Run the production build      |
| `npm run lint`      | Check the code with ESLint    |
| `npm run typecheck` | Check TypeScript types        |
| `npm test`          | Run the unit tests            |
| `npm run format`    | Format the code with Prettier |

## Project Structure

| Folder           | Contents                                    |
| ---------------- | ------------------------------------------- |
| `src/app`        | Pages and layouts                           |
| `src/components` | UI components                               |
| `src/services`   | Data access, ready to be replaced by an API |
| `src/data/seed`  | Users, course and reviews                   |
| `public/videos`  | Lesson videos                               |

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.
