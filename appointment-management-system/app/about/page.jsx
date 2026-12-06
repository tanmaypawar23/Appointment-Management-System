"use client";

import { useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import styles from "@/style/About.module.css";

const stats = [
  ["500+", "Doctors"],
  ["10,000+", "Happy Patients"],
  ["20+", "Medical Specialities"],
  ["24/7", "Online Booking"],
];

const benefits = [
  {
    icon: "fa-clock",
    title: "Save Time",
    description:
      "Find doctors and book appointments online without standing in long queues.",
  },
  {
    icon: "fa-shield-halved",
    title: "Safe & Private",
    description:
      "We value your privacy and aim to keep your personal information protected.",
  },
  {
    icon: "fa-user-doctor",
    title: "Verified Doctors",
    description:
      "Find healthcare professionals with verified profiles and relevant experience.",
  },
  {
    icon: "fa-bell",
    title: "Timely Reminders",
    description:
      "Stay updated with appointment notifications and helpful reminders.",
  },
];

const steps = [
  {
    number: "01",
    icon: "fa-magnifying-glass",
    title: "Find a Doctor",
    description: "Search for doctors by name, location or medical speciality.",
  },
  {
    number: "02",
    icon: "fa-calendar-days",
    title: "Choose a Slot",
    description:
      "Explore available dates and select a convenient appointment time.",
  },
  {
    number: "03",
    icon: "fa-clipboard-check",
    title: "Confirm Booking",
    description: "Provide the required details and confirm your appointment.",
  },
  {
    number: "04",
    icon: "fa-heart-pulse",
    title: "Get Healthcare",
    description:
      "Visit your doctor at the scheduled time and focus on your health.",
  },
];

// Replace these sample names with your actual team members.
const team = [
  {
    name: "Tanmay Pawar",
    role: "Founder & Developer",
    initial: "T",
  },
  {
    name: "Gautami Mahajan",
    role: "Frontend Developer",
    initial: "G",
  },
  {
    name: "Aditya Lawande",
    role: "Backend Developer",
    initial: "A",
  },
  {
    name: "Pooja Kasbe",
    role: "UI/UX Designer",
    initial: "P",
  },
];

const values = [
  {
    icon: "fa-hand-holding-heart",
    title: "Patient First",
    description:
      "We put patient convenience and a better booking experience at the center of our platform.",
  },
  {
    icon: "fa-lightbulb",
    title: "Innovation",
    description:
      "We use technology to make everyday healthcare appointment management simpler.",
  },
  {
    icon: "fa-scale-balanced",
    title: "Transparency",
    description:
      "We believe patients should have clear information throughout the booking process.",
  },
];

const faqs = [
  {
    question: "What is AppointEasy?",
    answer:
      "AppointEasy is an online appointment management platform designed to help users find doctors and manage their appointments conveniently.",
  },
  {
    question: "How can I book an appointment?",
    answer:
      "Register or log in to your account, find a doctor, select an available slot and confirm your booking.",
  },
  {
    question: "Can I cancel or reschedule appointments?",
    answer:
      "You can manage your appointments from your account, subject to the cancellation and rescheduling options available.",
  },
  {
    question: "Is AppointEasy free to use?",
    answer:
      "Creating an account is free. Any doctor consultation or other applicable charges depend on the doctor or clinic.",
  },
];

export default function AboutPage() {
  const [activeFaq, setActiveFaq] = useState(0);

  return (
    <main className={styles.page}>
      <Navbar />

      {/* HERO BANNER */}
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <span className={styles.eyebrow}>ABOUT APPOINTEASY</span>

          <h1>
            Making Healthcare
            <span> Simple & Accessible</span>
          </h1>

          <p>
            We make finding doctors and booking healthcare appointments easier,
            faster and more convenient for everyone.
          </p>

          <div className={styles.heroButtons}>
            <Link href="/register" className={styles.primaryButton}>
              Get Started
              <i className="fa-solid fa-arrow-right" />
            </Link>

            <Link href="/support" className={styles.outlineButton}>
              Contact Us
            </Link>
          </div>
        </div>

        <div className={styles.heroVisual}>
          <div className={styles.heroImage}>
            <img
              src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=900&auto=format&fit=crop&q=85"
              alt="Healthcare professional consulting a patient"
            />
          </div>

          <div className={styles.heroBadge}>
            <i className="fa-solid fa-heart-pulse" />
            <div>
              <strong>Your Health Matters</strong>
              <small>Care made convenient</small>
            </div>
          </div>

          <div className={styles.circleDecoration} />
        </div>
      </section>

      {/* OUR STORY */}
      <section className={styles.storySection}>
        <div className={styles.storyGrid}>
          <div className={styles.storyImage}>
            <img
              src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=900&auto=format&fit=crop&q=85"
              alt="Healthcare professionals working together"
            />

            <div className={styles.imageLabel}>
              <i className="fa-solid fa-hand-holding-heart" />
              Healthcare made easier
            </div>
          </div>

          <div className={styles.storyContent}>
            <span className={styles.eyebrow}>OUR STORY</span>

            <h2>
              A Better Way to
              <span> Manage Healthcare</span>
            </h2>

            <p>
              Finding the right doctor and managing appointments should not be
              complicated.
            </p>

            <p>
              AppointEasy was created with a simple idea: make healthcare
              appointment management easier through technology. We aim to
              connect patients with doctors through a convenient and
              user-friendly platform.
            </p>

            <p>
              From discovering medical specialities to managing appointments,
              our goal is to simplify the journey so patients can focus more on
              their health.
            </p>

            <Link href="/register" className={styles.textLink}>
              Start your journey
              <i className="fa-solid fa-arrow-right" />
            </Link>
          </div>
        </div>
      </section>

      {/* MISSION AND VISION */}
      <section className={styles.missionSection}>
        <div className={styles.sectionHeading}>
          <span className={styles.eyebrow}>WHAT DRIVES US</span>
          <h2>
            Our Mission & <span>Vision</span>
          </h2>
          <p>Building a simpler and more convenient healthcare experience.</p>
        </div>

        <div className={styles.missionGrid}>
          <div className={styles.missionCard}>
            <div className={styles.largeIcon}>
              <i className="fa-solid fa-bullseye" />
            </div>

            <h3>Our Mission</h3>

            <p>
              To simplify the doctor appointment booking process by providing an
              accessible, convenient and user-friendly digital platform.
            </p>
          </div>

          <div className={styles.missionCard}>
            <div className={styles.largeIcon}>
              <i className="fa-solid fa-eye" />
            </div>

            <h3>Our Vision</h3>

            <p>
              To build a future where finding healthcare professionals and
              managing appointments is simple, accessible and convenient for
              everyone.
            </p>
          </div>
        </div>
      </section>

      {/* STATISTICS */}
      <section className={styles.statsSection}>
        <div className={styles.statsHeading}>
          <span className={styles.eyebrow}>APPOINTEASY AT A GLANCE</span>
          <h2>Our Growing Community</h2>
        </div>

        <div className={styles.statsGrid}>
          {stats.map(([number, label]) => (
            <div className={styles.statCard} key={label}>
              <strong>{number}</strong>
              <span>{label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className={styles.benefitsSection}>
        <div className={styles.sectionHeading}>
          <span className={styles.eyebrow}>WHY APPOINTEASY</span>

          <h2>
            Why Choose <span>Us?</span>
          </h2>

          <p>
            We make managing your healthcare appointments a smoother experience.
          </p>
        </div>

        <div className={styles.benefitGrid}>
          {benefits.map((item) => (
            <div className={styles.benefitCard} key={item.title}>
              <div className={styles.benefitIcon}>
                <i className={`fa-solid ${item.icon}`} />
              </div>

              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className={styles.processSection}>
        <div className={styles.sectionHeading}>
          <span className={styles.eyebrow}>SIMPLE PROCESS</span>

          <h2>
            How AppointEasy <span>Works</span>
          </h2>

          <p>Four simple steps to manage your doctor appointments.</p>
        </div>

        <div className={styles.processGrid}>
          {steps.map((step) => (
            <div className={styles.processCard} key={step.number}>
              <div className={styles.processTop}>
                <span>{step.number}</span>
                <i className={`fa-solid ${step.icon}`} />
              </div>

              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* OUR VALUES */}
      <section className={styles.valuesSection}>
        <div className={styles.sectionHeading}>
          <span className={styles.eyebrow}>WHAT WE BELIEVE IN</span>

          <h2>
            Our Core <span>Values</span>
          </h2>

          <p>The principles that guide everything we build.</p>
        </div>

        <div className={styles.valuesGrid}>
          {values.map((value) => (
            <div className={styles.valueCard} key={value.title}>
              <i className={`fa-solid ${value.icon}`} />
              <h3>{value.title}</h3>
              <p>{value.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* MEET THE TEAM */}
      <section className={styles.teamSection}>
        <div className={styles.sectionHeading}>
          <span className={styles.eyebrow}>THE PEOPLE BEHIND IT</span>

          <h2>
            Meet Our <span>Team</span>
          </h2>

          <p>The people working together to make AppointEasy better.</p>
        </div>

        <div className={styles.teamGrid}>
          {team.map((member, index) => (
            <div className={styles.teamCard} key={index}>
              <div className={styles.avatar}>{member.initial}</div>

              <h3>{member.name}</h3>
              <span>{member.role}</span>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className={styles.faqSection}>
        <div className={styles.sectionHeading}>
          <span className={styles.eyebrow}>HAVE QUESTIONS?</span>

          <h2>
            Frequently Asked <span>Questions</span>
          </h2>

          <p>Everything you need to know about AppointEasy.</p>
        </div>

        <div className={styles.faqList}>
          {faqs.map((faq, index) => (
            <div className={styles.faqItem} key={faq.question}>
              <button
                onClick={() => setActiveFaq(activeFaq === index ? -1 : index)}
                aria-expanded={activeFaq === index}
              >
                <span>{faq.question}</span>

                <i
                  className={`fa-solid ${
                    activeFaq === index ? "fa-minus" : "fa-plus"
                  }`}
                />
              </button>

              {activeFaq === index && <p>{faq.answer}</p>}
            </div>
          ))}
        </div>
      </section>

      {/* REGISTER CTA */}
      <section className={styles.ctaSection}>
        <div className={styles.ctaIcon}>
          <i className="fa-solid fa-heart-pulse" />
        </div>

        <div className={styles.ctaContent}>
          <h2>Take the First Step Towards Better Healthcare</h2>

          <p>
            Join AppointEasy and make managing your doctor appointments easier.
          </p>
        </div>

        <Link href="/register" className={styles.ctaButton}>
          Register Now
          <i className="fa-solid fa-arrow-right" />
        </Link>
      </section>

      <Footer />
    </main>
  );
}
