"use client";

import { useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import styles from "@/style/Support.module.css";

const topics = [
  {
    icon: "fa-calendar-check",
    title: "Booking",
    description: "Help with booking, cancelling and rescheduling appointments.",
  },
  {
    icon: "fa-user-circle",
    title: "Account",
    description: "Get help with registration, login and your account.",
  },
  {
    icon: "fa-user-doctor",
    title: "Doctors",
    description: "Learn how to find doctors and explore specialities.",
  },
  {
    icon: "fa-bell",
    title: "Reminders",
    description: "Get help with appointment confirmations and reminders.",
  },
];

const faqs = [
  {
    category: "Booking",
    question: "How do I book an appointment?",
    answer:
      "Log in to your AppointEasy account, find a doctor, choose an available date and time, and follow the instructions to confirm your appointment.",
  },
  {
    category: "Account",
    question: "Is it free to register?",
    answer:
      "Yes, creating an AppointEasy account is free. Consultation fees or other charges may apply depending on the doctor or clinic.",
  },
  {
    category: "Booking",
    question: "How do I cancel or reschedule?",
    answer:
      "You can manage your appointments from your account if the cancellation or rescheduling feature is available. If you need help, contact our support team.",
  },
  {
    category: "Account",
    question: "I forgot my password",
    answer:
      "If you cannot remember your password, use the password recovery option on the login page, if available. Otherwise, contact our support team for assistance.",
  },
  {
    category: "Booking",
    question: "Can I book for a family member?",
    answer:
      "You can contact our support team for help with booking an appointment for a family member. Please provide the correct patient details when booking.",
  },
  {
    category: "Reminders",
    question: "I did not get a confirmation email",
    answer:
      "First, check your spam or junk folder and make sure you entered the correct email address. If you still cannot find the confirmation, contact our support team.",
  },
  {
    category: "Account",
    question: "Is my personal data safe?",
    answer:
      "We aim to protect your personal information and use it only for purposes related to the platform. Avoid sharing your password or sensitive account details with anyone.",
  },
];

export default function SupportPage() {
  const [activeFaq, setActiveFaq] = useState(0);
  const [selectedTopic, setSelectedTopic] = useState("Booking");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();

    // TODO: Connect this form to your MongoDB support API.
    // For now, it only displays a thank-you message.

    setSubmitted(true);
    event.target.reset();
  };

  return (
    <main className={styles.page}>
      <Navbar />

      {/* HERO BANNER */}
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <span className={styles.eyebrow}>WE ARE HERE TO HELP</span>

          <h1>
            How can we <span>help you?</span>
          </h1>

          <p>
            Have a question or need assistance? Find answers to common questions
            or get in touch with our support team.
          </p>

          <a href="#topics" className={styles.heroButton}>
            Explore Help Topics
            <i className="fa-solid fa-arrow-down" />
          </a>
        </div>

        <div className={styles.heroVisual}>
          <div className={styles.heroIcon}>
            <i className="fa-solid fa-headset" />
          </div>

          <div className={styles.floatingCard}>
            <i className="fa-solid fa-heart-pulse" />
            <div>
              <strong>We're here for you</strong>
              <span>Support made simple</span>
            </div>
          </div>
        </div>
      </section>

      {/* CHOOSE A TOPIC */}
      <section className={styles.topicsSection} id="topics">
        <div className={styles.sectionHeading}>
          <span className={styles.eyebrow}>HELP CENTER</span>
          <h2>
            Choose a <span>Topic</span>
          </h2>
          <p>Select a topic to explore related questions and answers.</p>
        </div>

        <div className={styles.topicsGrid}>
          {topics.map((topic) => (
            <button
              type="button"
              className={`${styles.topicCard} ${
                selectedTopic === topic.title ? styles.activeTopic : ""
              }`}
              key={topic.title}
              onClick={() => {
                setSelectedTopic(topic.title);
                document
                  .getElementById("faq")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              <div className={styles.topicIcon}>
                <i className={`fa-solid ${topic.icon}`} />
              </div>

              <h3>{topic.title}</h3>
              <p>{topic.description}</p>

              <span className={styles.topicLink}>
                View questions <i className="fa-solid fa-arrow-right" />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* FAQ SECTION */}
      <section className={styles.faqSection} id="faq">
        <div className={styles.faqLayout}>
          <div className={styles.faqIntro}>
            <span className={styles.eyebrow}>FREQUENTLY ASKED QUESTIONS</span>

            <h2>
              Got Questions?
              <span> We've Got Answers.</span>
            </h2>

            <p>
              Find quick answers to the questions our users ask most often.
              Can't find what you're looking for? Contact our support team.
            </p>

            <Link href="#contact" className={styles.contactLink}>
              Contact Support
              <i className="fa-solid fa-arrow-right" />
            </Link>
          </div>

          <div className={styles.faqList}>
            {faqs
              .filter(
                (faq) =>
                  selectedTopic === "All" || faq.category === selectedTopic,
              )
              .map((faq) => {
                const originalIndex = faqs.indexOf(faq);

                return (
                  <div className={styles.faqItem} key={faq.question}>
                    <button
                      type="button"
                      className={styles.faqQuestion}
                      onClick={() =>
                        setActiveFaq(
                          activeFaq === originalIndex ? -1 : originalIndex,
                        )
                      }
                      aria-expanded={activeFaq === originalIndex}
                    >
                      <span>{faq.question}</span>

                      <i
                        className={`fa-solid ${
                          activeFaq === originalIndex ? "fa-minus" : "fa-plus"
                        }`}
                      />
                    </button>

                    {activeFaq === originalIndex && (
                      <p className={styles.faqAnswer}>{faq.answer}</p>
                    )}
                  </div>
                );
              })}

            {selectedTopic !== "All" && (
              <button
                type="button"
                className={styles.showAllButton}
                onClick={() => {
                  setSelectedTopic("All");
                  setActiveFaq(0);
                }}
              >
                Show all questions
              </button>
            )}
          </div>
        </div>
      </section>

      {/* CONTACT SECTION */}
      <section className={styles.contactSection} id="contact">
        <div className={styles.sectionHeading}>
          <span className={styles.eyebrow}>GET IN TOUCH</span>
          <h2>
            Contact <span>Us</span>
          </h2>
          <p>Need more help? Send us a message and our team will assist you.</p>
        </div>

        <div className={styles.contactGrid}>
          {/* CONTACT INFORMATION */}
          <div className={styles.contactInfo}>
            <h3>Let's talk</h3>

            <p className={styles.contactDescription}>
              We're happy to help with your questions about AppointEasy.
            </p>

            <div className={styles.contactItem}>
              <div className={styles.contactIcon}>
                <i className="fa-solid fa-envelope" />
              </div>

              <div>
                <span>Email us</span>
                <a href="mailto:tanmaypawar230705@gmail.com">
                  tanmaypawar230705@gmail.com
                </a>
              </div>
            </div>

            <div className={styles.contactItem}>
              <div className={styles.contactIcon}>
                <i className="fa-solid fa-phone" />
              </div>

              <div>
                <span>Call us</span>
                <a href="tel:+91 9403281305">+91 94032 81305</a>
              </div>
            </div>

            <div className={styles.contactItem}>
              <div className={styles.contactIcon}>
                <i className="fa-solid fa-clock" />
              </div>

              <div>
                <span>Working hours</span>
                <strong>Monday - Saturday</strong>
                <strong>9:00 AM - 6:00 PM</strong>
              </div>
            </div>

            <div className={styles.emergencyNote}>
              <i className="fa-solid fa-triangle-exclamation" />
              <div>
                <strong>Medical Emergency?</strong>
                <p>
                  AppointEasy support is not an emergency service. In a medical
                  emergency, call your local emergency number immediately.
                </p>
              </div>
            </div>
          </div>

          {/* CONTACT FORM */}
          <div className={styles.formCard}>
            <h3>Send us a message</h3>
            <p>Fill out the form below and tell us how we can help.</p>

            {submitted ? (
              <div className={styles.successMessage}>
                <div className={styles.successIcon}>
                  <i className="fa-solid fa-check" />
                </div>

                <h3>Thank You!</h3>

                <p>
                  Your message has been submitted in this demo. The form is not
                  connected to the server yet.
                </p>

                <button type="button" onClick={() => setSubmitted(false)}>
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className={styles.contactForm}>
                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label htmlFor="name">Full Name</label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      placeholder="Enter your name"
                      required
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label htmlFor="email">Email Address</label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      placeholder="Enter your email"
                      required
                    />
                  </div>
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="topic">Choose a Topic</label>
                  <select
                    id="topic"
                    name="topic"
                    value={selectedTopic === "All" ? "Booking" : selectedTopic}
                    onChange={(event) => setSelectedTopic(event.target.value)}
                    required
                  >
                    <option value="Booking">Booking</option>
                    <option value="Account">Account</option>
                    <option value="Doctors">Doctors</option>
                    <option value="Reminders">Reminders</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="message">Your Message</label>
                  <textarea
                    id="message"
                    name="message"
                    rows="5"
                    placeholder="Write your message here..."
                    required
                  />
                </div>

                <button type="submit" className={styles.submitButton}>
                  Send Message
                  <i className="fa-solid fa-paper-plane" />
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* BOTTOM CTA */}
      <section className={styles.bottomCta}>
        <div>
          <h2>Still need help?</h2>
          <p>Our support team is here to make your experience easier.</p>
        </div>

        <a href="#contact" className={styles.ctaButton}>
          Contact Our Team
          <i className="fa-solid fa-arrow-right" />
        </a>
      </section>

      <Footer />
    </main>
  );
}
