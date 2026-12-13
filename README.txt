CLEVORA SMART TECHNOLOGIES - SINGLE-PAGE FULL-STACK WEBSITE

PAGE STRUCTURE (public/index.html)
- #home - Company introduction and tagline (Think Smart. Go Digital.)
- #about - Company vision, mission and story
- #services - Web development, software, UI/UX
- #projects - Completed projects and portfolio with category filter
- #technologies - HTML, CSS, JavaScript, Python, Java
- #contact - Phone, email and enquiry form

RUN LOCALLY (Node.js / Express)
1. Open the clevora-website folder in VS Code.
2. Run: npm install
3. Run: npm start
4. Open: http://localhost:3000

RUN LOCALLY (Python 3 - zero dependencies)
1. Run: python server.py
2. Open: http://127.0.0.1:3000

HOW THE CONTACT FORM WORKS
- Submitting the form sends a POST request to /api/contact.
- Both server.js and server.py validate name/email/message and save enquiries into data/leads.json.

CONTACT & PORTFOLIO NOTES
- Contact details set to: Our Team / +91 94887 53139 / +91 93443 70035 / clevorasmart@gmail.com.
- Portfolio project cards in #projects are starter templates—replace them with your verified client case studies before publishing.
