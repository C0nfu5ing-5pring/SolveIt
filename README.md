# Solve it v(1.0.0)

SolveIt is a website that I've made as a student for students. Whenever I am preparing for any examination, I don't have any resources so I have to buy them or ask for notes from a friend. I wanted to change that so, I made this website. You can upload your notes, PYQs, ANY PDF related to studies FOR FREE on SolveIt.

# Features

- I've gone with a sketchy design
- Hand drawn shapes for avatar
- The site is 100% responsive on small, medium and large screen devices
- You can browse, meaning you can look at what people have uploaded on the website.
- Browse page has a mansory layout which helps you look at many papers at a time (inspired by pinterest's layout)
- On the browse page, you can search for a particular paper using the search bar
- If you want to search specific types of papers, you can use filters
- Filters can filter on the basis of examination, year, class, subject, country and state
- You can even download the PDF of what others have posted
- If you click on a paper, you will be able to see that paper on the website itself without downloading it, once you click on it, you can see the many other detailes of the paper such as uploaded by, length of document in pages, size of the document, description, etc.
- You can post your own notes too! Using the Upload page
- Upload page consists of many many many exams, and multiple countries like India, Australia, The USA, Canada and China with multiple their competitive exams like SAT, ACT, Gaokao, QCE etc. Rest of the World is also added in the new version
- If the examination is state-specific, you can select the state also
- You can report a bug if you face one on Report a Bug page.Reporting a bug directly sends a email to me and I receive it in my mailbox immediately so that it can be fixed ASAP. This is done using nodemailer
- While reporting a bug, you can select any suitable reason and explain the issue faced by you while using the website
- In the settings page, you can change the email address, change password OR edit your avatar as well as see your uploads and delete them if you want
- You can delete your account if you want through settings page itself. You can also see your upvoted papers from the settings page along with your information like email address and join date
- Every paper that you see on the website is stored in my Raspberry Pi 5
- I have used Cloudflared private tunnel
- Raspberry Pi acts as the server and handles the backend part of the website
- For above mentioned features, I have controllers papers, auth and reports with functions like updateEmail, updateAvatar, uploadPaper, deletePaper, getMyPapers and many more
- Routes like /getPaperById, /my-papers, /update-email, /change-avatar, /delete-me, /change-password and many more
- All the data is stored and managed using MariaDB on the Raspberry Pi
- All the passwords are first encrypted and then stored in the database
- Animations and transitions between pages are added using framer motion
- Black, White and system themes are also available in the website
- Profile page and profile view has also been added to see people's other uploaded PDFs
- Avatars are added across the website to tell apart different users
- You can also bookmark papers that feel important to you and view them on /bookmarks
- Build number is mention in the home page which redirects to the github repo
- The landing page shows top 3 recently added papers
- Upvotes features has also been added to upvote your favourite papers
- Max upload limit is 10MB for a PDF file
- Domain is now added (www.usesolveit.xyz)
- Overall UI is revamped in the newer version
- Minor fixes like PDF view on iPad and iPhone is fixed
- Type of the paper, year field and year filter have been removed
- Redirect after paper delete has been added
- Paper card UI has been improved by a large margin
- Notifications using react-toastify haave been added across the website
- Cards contain more details about the papers, more detail about it can be seen in /papers/:id
- Minor responsiveness fixes are also added in the new version

# Screenshots

![Home Page](/client/public/images/landingpage.png)
![Log in Page](/client/public/images/loginpage.png)
![Sign up Page](/client/public/images/signuppage.png)
![Browse Page](/client/public/images/browsepage.png)
![Upload Page](/client/public/images/uploadpage.png)
![Report a Bug Page](/client/public/images/reportpage.png)
![Settings Page](/client/public/images/settingspage.png)
![Update Avatar Modal](/client/public/images/avatarbuilder.png)
![Upvoted Page](/client/public/images/upvotedpapers.png)
![Bookmarks Page](/client/public/images/bookmarkspage.png)
![Filter](/client/public/images/filter.png)
![Profile Page](/client/public/images/profilepage.png)
![Paper Page](/client/public/images/paperpage.png)
![Email Report](/client/public/images/emailreport.png)
![Couldn't Find Page](/client/public/images/couldntfindpage.png)

# Live Website

[SolveIt](https://www.usesolveit.xyz)

# Architecture

- Frontend is deployed on Vercel
- Backend and uploaded PDFs are hosted on Raspberry Pi 5

# Technologies Used

- Next.js
- React
- TailwindCSS
- TypeScript
- JSX
- MariaDB
- Express.js
- Raspberry Pi
- Vercel

# Libaries Used

- bcrypt
- react-toastify
- motion
- lenis
- react-dom
- nodemailer
- next-themes
- dotenv
- pdf-lib
- multer
- mysql2
- jsonwebtoken
- cors
- react-dom

# Fonts Used

- KIdDOS

# AI Usage

- Fix PDF view on iPhone and iPads (Safari)
- Fix bugs during implementing theme feature
