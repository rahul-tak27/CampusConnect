# CampusConnect — Student & Alumni Portal

**CampusConnect** is a web application made for **MBM University, Jodhpur** to help students and alumni connect with each other. It provides a single place for networking, job and internship referrals, and real-time messaging.

---

## Why I Built This (The Problem)

During my college years at MBM University, I noticed a clear gap between current students and passed-out seniors (alumni):

- **Missed Job & Internship Updates:** Referrals and job openings shared by seniors usually got lost in random WhatsApp groups or came too late.
- **Late Replies on LinkedIn & Email:** When students message seniors on LinkedIn or email for referrals, those messages often get buried under their busy work schedules. By the time a senior sees the message and replies, the job opening is already closed.
- **No Common College Platform:** Students did not have a single directory where they could search for seniors working at specific companies, check which roles matched their skills, and message them directly with their resume.

---

## How CampusConnect Solves This

- **Dedicated College Space (No Outside Clutter):** Since CampusConnect is only for MBM University students and alumni, referral messages do not get lost among hundreds of random LinkedIn DMs or office emails.
- **Direct Contact & Instant Alerts:** Alumni who post an opening are actively looking to help juniors. Students can message them directly on the portal (with unread badges and bold alerts) or reach out via their shared phone/email before the opening closes.
- **Skill-Matched Job Board:** Alumni can post internships and full-time openings. The portal automatically checks a student's skills against the job requirements and shows a **Match Percentage (%)** so students can apply to the right roles quickly.
- **One-Click Resume Sharing:** Instead of writing long introductions and attaching files separately, students can attach their Google Drive resume link directly inside the chat message.

---

## Key Features

- **Login & Signup:** Separate registration and login for Students and Alumni with password show/hide option.
- **User Profiles:** Add profile photo, bio, skills, phone number, email, and links for Google Drive Resume, GitHub, and LinkedIn.
- **Explore & Connections:** Search users, send or cancel connection requests, and accept or ignore incoming requests.
- **Alumni Jobs & Smart Suggestions:** Alumni can post and manage their job openings under **My Posts**. Students see skill match scores and top job suggestions.
- **Real-Time Chat (Socket.io):** Instant one-on-one messaging with unread message badges, bold unread chat names, read status, and latest chat sorting.

---

## Tech Stack

- **Frontend:** React.js, Tailwind CSS, Lucide Icons, Axios, Socket.io Client
- **Backend:** Node.js, Express.js, Socket.io, JWT, Bcrypt
- **Database:** MongoDB Atlas (Mongoose)

---

## Current Limitations

- **Manual Role Selection:** Anyone signing up can select either the Student or Alumni role, as there is no automatic college ID or official email verification yet.
- **External Resume Links:** Users paste a Google Drive link instead of uploading a PDF file directly to the server.
- **In-App Notifications Only:** Message and connection alerts appear only inside the portal when logged in, without email or push alerts.
- **Text-Only Messaging:** The chat box currently supports text messages and resume links, without image or document file attachments.

---

## Future Scope & Enhancements

- **College Email / ID Verification:** Verify MBM University students and alumni using official college emails or roll numbers during registration.
- **Direct PDF Resume Upload:** Allow users to upload and preview PDF resumes directly on the platform using cloud storage.
- **Email & Push Notifications:** Send automatic email alerts when a student gets a reply from an alumni or when a new job matching their skills is posted.
- **Interview Experience & Mentorship Section:** Add a dedicated space where alumni can share company interview experiences and host Q&A sessions for juniors.

## Project Structure

```text
CampusConnect/
├── backend/
│   ├── middleware/       # JWT login check
│   ├── models/           # Database schemas (User, ConnectionRequest, Job, Message)
│   ├── routes/           # API routes (auth, profile, network, jobs, chat)
│   └── server.js         # Express and Socket.io server
├── frontend/
│   ├── public/           # Static images/files
│   └── src/
│       ├── pages/        # AuthPage, ExplorePage, RequestsConnectionsPage, JobsPage, ChatPage, ProfilePage, UserProfileViewPage, DevTeamPage
│       ├── api.js        # Axios setup with token
│       └── App.jsx       # Main layout and sidebar navigation
├── .gitignore
└── README.md
