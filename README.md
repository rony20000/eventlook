# Baby eventlook

## Overview

Build a simple **full-stack application** that imitates our Eventlook platform. Approach this as if you were developing a real production-ready system - designed to scale for a large number of users and events.  
The outline below should be treated as a **guide**, not a strict step-by-step manual.  
You should aim to spend no more than **5 hours** on this task — it’s okay if you don’t get everything done.

Clone this repository and push it to your own GitLab/GitHub repository. Make sure to maintain a clear commit history with meaningful commit messages. Once finished, share the link to your public repository.

---

### Tech Stack

- **Frontend:** React with Material UI
- **Backend:** NestJS with TypeORM
- **PostgreSQL**
- dockerize the whole app (must be able to run via `docker compose up`)
- create a seeder to seed some initial events

---

### Frontend

- Create a simple page that lists all events.
- Implement a modal to purchase tickets for a selected event:
  - Select the number of tickets.
  - Implement sold out capability.
  - Display purchased tickets once returned from the backend.
- Add minimal but clean styling.

---

### Backend

- Endpoint to fetch all events, sorted by date.

  - Each event should include: `id`, `startDate`, `name`, `place`, `ticketCount`, `ticketPrice`, and relations.

- Endpoint to purchase tickets.
  - Mock purchase verification endpoint call.
  - Create an order with: `id`, `orderNumber`, `createdAt`, and relations.
  - Generate tickets with: `id`, `ticketNumber`, and relations.
  - Return the purchased tickets.

---

### Bonus

- Add tests.
- Extend with additional features.
