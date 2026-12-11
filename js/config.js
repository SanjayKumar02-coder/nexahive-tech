/* Site settings — edit these values, no other code changes needed */
window.NEXAHIVE = {
  // Contact form: paste your Formspree endpoint (https://formspree.io/f/xxxxxxx) to receive messages by email.
  // While empty, the form opens the visitor's email app with the message pre-filled.
  formEndpoint: "https://formspree.io/f/xaejeeap",
  email: "nexahive.tech.group.23@gmail.com",
  whatsapp: "917339460318",

  // Social links: paste full URLs. Empty ones are not shown anywhere on the site.
  socials: { linkedin: "", instagram: "", github: "", facebook: "" },

  // Client reviews (Firebase Firestore). Fill both values after the setup steps in README.md.
   firebase: {
    projectId: "nexahive-reviews-23",
    apiKey: "AIzaSyBpe1NjF25LDk4SHck6Lctt2YDeGjU563k",
    autoPublish: true   // true = reviews udane live aagum
  }
};
