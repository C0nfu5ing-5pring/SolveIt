import nodemailer from "nodemailer";

export const sendMailOfReport = async ({
  name,
  email,
  bugType,
  description,
  paperLink,
}) => {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user: process.env.MAIL_USER, pass: process.env.MAIL_PASS },
  });

  await transporter.sendMail({
    from: process.env.MAIL_USER,
    to: process.env.MAIL_USER,
    replyTo: email,
    subject: `Bug: ${bugType}`,
    text: `There is a new bug report from solve it!
    Email: ${email}
    Username: ${name}
    Type of bug report: ${bugType}
    Link to the paper: ${paperLink}
    User's issue in detail: 
    ${description}`,
  });
};
