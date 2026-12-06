"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import styles from "@/style/Home.module.css";

const doctors = [
  {
    name: "Dr. Ananya Sharma",
    specialty: "Cardiologist",
    experience: "12 years experience",
    city: "Pune",
    image:
      "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=700&auto=format&fit=crop&q=85",
    rating: "4.9",
  },
  {
    name: "Dr. Rahul Mehta",
    specialty: "Dentist",
    experience: "9 years experience",
    city: "Mumbai",
    image:
      "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=700&auto=format&fit=crop&q=85",
    rating: "4.8",
  },
  {
    name: "Dr. Priya Desai",
    specialty: "Dermatologist",
    experience: "8 years experience",
    city: "Pune",
    image:
      "https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=700&auto=format&fit=crop&q=85",
    rating: "4.9",
  },
  {
    name: "Dr. Arjun Kapoor",
    specialty: "Pediatrician",
    experience: "10 years experience",
    city: "Nashik",
    image:
      "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=700&auto=format&fit=crop&q=85",
    rating: "4.7",
  },
];

const specialities = [
  ["fa-heart-pulse", "Cardiologist", "Heart & cardiovascular care"],
  ["fa-tooth", "Dentist", "Healthy teeth, confident smile"],
  ["fa-spa", "Dermatologist", "Expert skin & hair care"],
  ["fa-child", "Pediatrician", "Care for your little ones"],
  ["fa-bone", "Orthopedic", "Bone, joint & muscle care"],
  ["fa-stethoscope", "General Physician", "Everyday health concerns"],
];

const reviews = [
  ["“I booked my appointment in 2 minutes. Very easy!”", "Aarav P.", "Pune"],
  [
    "“The reminders were helpful and the whole process was smooth.”",
    "Sneha K.",
    "Mumbai",
  ],
  [
    "“Finding the right specialist has never been this simple.”",
    "Rohan M.",
    "Pune",
  ],
];

const faqs = [
  [
    "How do I cancel an appointment?",
    "Log in to your account, open your appointments, and choose the appointment you want to cancel. If cancellation is available, select Cancel appointment.",
  ],
  [
    "Is it free to register?",
    "Yes. Creating an AppointEasy account is free. Any consultation charges are shown by the doctor or clinic.",
  ],
  [
    "Can I book for my family?",
    "You can use your account to manage bookings for family members. Add the correct patient details while making a booking.",
  ],
];

export default function Home() {
  const [doctorQuery, setDoctorQuery] = useState("");
  const [city, setCity] = useState("");
  const [date, setDate] = useState("");
  const [activeFaq, setActiveFaq] = useState(0);
  const [searched, setSearched] = useState(false);

  const filteredDoctors = useMemo(() => {
    return doctors.filter((doctor) => {
      const matchesDoctor =
        !doctorQuery ||
        `${doctor.name} ${doctor.specialty}`
          .toLowerCase()
          .includes(doctorQuery.toLowerCase());

      const matchesCity =
        !city || doctor.city.toLowerCase().includes(city.toLowerCase());

      return matchesDoctor && matchesCity;
    });
  }, [doctorQuery, city]);

  const searchDoctors = (event) => {
    event.preventDefault();
    setSearched(true);

    document
      .getElementById("top-doctors")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <main className={styles.page}>
      <Navbar />

      {/* HERO SECTION */}
      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <div className={styles.heroContent}>
            <span className={styles.eyebrow}>
              <i className="fa-solid fa-heart-pulse" />
              YOUR HEALTH, OUR PRIORITY
            </span>

            <h1>
              Book Your Doctor Appointment <span>in Minutes</span>
            </h1>

            <p>
              Choose a doctor, pick a time, and get confirmed. No waiting in
              queues.
            </p>

            <div className={styles.heroActions}>
              <Link href="/register" className={styles.primaryButton}>
                Book Appointment
                <i className="fa-solid fa-arrow-right" />
              </Link>

              <Link href="/login" className={styles.secondaryButton}>
                Login
              </Link>
            </div>

            <div className={styles.heroNote}>
              <span>
                <i className="fa-solid fa-circle-check" />
                Verified doctors
              </span>
              <span>
                <i className="fa-solid fa-shield-heart" />
                Secure booking
              </span>
            </div>
          </div>

          <div className={styles.heroVisual}>
            <div className={styles.heroPhotoWrap}>
              <img
                src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=900&auto=format&fit=crop&q=90"
                alt="Friendly doctor in a white coat"
                className={styles.heroPhoto}
              />
            </div>

            <div className={styles.floatingCard}>
              <span className={styles.floatingIcon}>
                <i className="fa-solid fa-calendar-check" />
              </span>

              <div>
                <strong>Appointment booked!</strong>
                <small>Your health comes first</small>
              </div>

              <i className="fa-solid fa-circle-check" />
            </div>

            <div className={styles.heroDecor} />
          </div>
        </div>
      </section>

      {/* SEARCH SECTION */}
      <section className={styles.searchSection} aria-label="Find a doctor">
        <form className={styles.searchBar} onSubmit={searchDoctors}>
          <label className={styles.searchField}>
            <i className="fa-solid fa-magnifying-glass" />
            <span>
              <small>DOCTOR / SPECIALITY</small>
              <input
                value={doctorQuery}
                onChange={(e) => setDoctorQuery(e.target.value)}
                placeholder="Search doctor or speciality"
              />
            </span>
          </label>

          <label className={styles.searchField}>
            <i className="fa-solid fa-location-dot" />
            <span>
              <small>LOCATION</small>
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City"
              />
            </span>
          </label>

          <label className={styles.searchField}>
            <i className="fa-regular fa-calendar" />
            <span>
              <small>PREFERRED DATE</small>
              <input
                type="date"
                min={new Date().toISOString().split("T")[0]}
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </span>
          </label>

          <button className={styles.searchButton} type="submit">
            Search
            <i className="fa-solid fa-arrow-right" />
          </button>
        </form>
      </section>

      {/* STATISTICS */}
      <section className={styles.statsSection}>
        <div className={styles.statsGrid}>
          {[
            ["500+", "Doctors"],
            ["10,000+", "Happy Patients"],
            ["20+", "Specialities"],
            ["24/7", "Online Booking"],
          ].map(([number, label]) => (
            <div className={styles.stat} key={label}>
              <strong>{number}</strong>
              <span>{label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* SPECIALITIES */}
      <section className={styles.section} id="specialities">
        <div className={styles.sectionHeading}>
          <span className={styles.eyebrow}>CARE THAT COVERS YOU</span>
          <h2>
            Explore Our <span>Specialities</span>
          </h2>
          <p>Find the right care for every stage of your health journey.</p>
        </div>

        <div className={styles.specialityGrid}>
          {specialities.map(([icon, name, description]) => (
            <button
              className={styles.specialityCard}
              key={name}
              onClick={() => {
                setDoctorQuery(name);
                setSearched(true);
                document
                  .getElementById("top-doctors")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              <span className={styles.specialityIcon}>
                <i className={`fa-solid ${icon}`} />
              </span>

              <strong>{name}</strong>
              <small>{description}</small>

              <i
                className={`fa-solid fa-arrow-up-right-from-square ${styles.cardArrow}`}
              />
            </button>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className={styles.stepsSection}>
        <div className={styles.sectionHeading}>
          <span className={styles.eyebrow}>SIMPLE & QUICK</span>
          <h2>
            How It <span>Works</span>
          </h2>
          <p>Quality healthcare is just three easy steps away.</p>
        </div>

        <div className={styles.stepsGrid}>
          {[
            [
              "01",
              "Find a doctor",
              "Search by doctor name or speciality and find the care you need.",
              "fa-user-doctor",
            ],
            [
              "02",
              "Pick a time",
              "Choose a date and an available time slot that works for you.",
              "fa-calendar-days",
            ],
            [
              "03",
              "Get confirmed",
              "Receive your booking confirmation and a helpful reminder.",
              "fa-circle-check",
            ],
          ].map(([number, title, desc, icon]) => (
            <div className={styles.stepCard} key={number}>
              <div className={styles.stepTop}>
                <span>{number}</span>
                <i className={`fa-solid ${icon}`} />
              </div>

              <h3>{title}</h3>
              <p>{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className={styles.section}>
        <div className={styles.whyGrid}>
          <div className={styles.whyIntro}>
            <span className={styles.eyebrow}>THE APPOINTEASY DIFFERENCE</span>

            <h2>
              Healthcare made <span>easier for you.</span>
            </h2>

            <p>
              Spend less time managing appointments and more time taking care of
              what matters.
            </p>

            <Link href="/register" className={styles.textLink}>
              Get started
              <i className="fa-solid fa-arrow-right" />
            </Link>
          </div>

          <div className={styles.benefitGrid}>
            {[
              [
                "fa-bolt",
                "Easy online booking",
                "Book an appointment in just a few clicks.",
              ],
              ["fa-bell", "Timely reminders", "Get reminders by email or SMS."],
              [
                "fa-calendar-xmark",
                "Flexible changes",
                "Cancel or reschedule whenever you need.",
              ],
              [
                "fa-user-shield",
                "Verified doctors",
                "Find trusted professionals for your care.",
              ],
              [
                "fa-lock",
                "Your privacy matters",
                "Your personal information stays protected.",
              ],
            ].map(([icon, title, desc]) => (
              <div className={styles.benefit} key={title}>
                <span>
                  <i className={`fa-solid ${icon}`} />
                </span>

                <div>
                  <strong>{title}</strong>
                  <p>{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TOP DOCTORS */}
      <section className={styles.doctorsSection} id="top-doctors">
        <div className={styles.sectionHeading}>
          <span className={styles.eyebrow}>MEET OUR SPECIALISTS</span>
          <h2>
            Top <span>Doctors</span>
          </h2>
          <p>Experienced professionals who put your health first.</p>
        </div>

        {searched && (
          <p className={styles.resultMessage}>
            {filteredDoctors.length
              ? `${filteredDoctors.length} doctor(s) found${date ? ` for ${date}` : ""}.`
              : "No matching doctors found. Try another speciality or city."}
          </p>
        )}

        <div className={styles.doctorGrid}>
          {filteredDoctors.map((doctor) => (
            <article className={styles.doctorCard} key={doctor.name}>
              <div className={styles.doctorImage}>
                <img src={doctor.image} alt={doctor.name} />

                <span>
                  <i className="fa-solid fa-star" /> {doctor.rating}
                </span>
              </div>

              <div className={styles.doctorInfo}>
                <small className={styles.doctorSpecialty}>
                  {doctor.specialty}
                </small>

                <h3>{doctor.name}</h3>

                <p>
                  <i className="fa-solid fa-briefcase-medical" />
                  {doctor.experience}
                </p>

                <p>
                  <i className="fa-solid fa-location-dot" />
                  {doctor.city}
                </p>

                <Link href="/register" className={styles.bookButton}>
                  Book Now
                  <i className="fa-solid fa-arrow-right" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* PATIENT REVIEWS */}
      <section className={styles.reviewsSection}>
        <div className={styles.sectionHeading}>
          <span className={styles.eyebrow}>REAL STORIES, REAL CARE</span>
          <h2>
            What Patients <span>Say</span>
          </h2>
          <p>A little reassurance from people who booked with us.</p>
        </div>

        <div className={styles.reviewGrid}>
          {reviews.map(([quote, name, location]) => (
            <article className={styles.reviewCard} key={name}>
              <div className={styles.stars}>★★★★★</div>
              <p>{quote}</p>

              <div className={styles.reviewer}>
                <span>{name.charAt(0)}</span>
                <div>
                  <strong>{name}</strong>
                  <small>{location}</small>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className={styles.faqSection}>
        <div className={styles.sectionHeading}>
          <span className={styles.eyebrow}>NEED TO KNOW?</span>
          <h2>
            Frequently Asked <span>Questions</span>
          </h2>
          <p>Quick answers to help you book with confidence.</p>
        </div>

        <div className={styles.faqList}>
          {faqs.map(([question, answer], index) => (
            <div
              className={`${styles.faqItem} ${
                activeFaq === index ? styles.faqActive : ""
              }`}
              key={question}
            >
              <button
                onClick={() => setActiveFaq(activeFaq === index ? -1 : index)}
                aria-expanded={activeFaq === index}
              >
                <span>{question}</span>
                <i
                  className={`fa-solid ${
                    activeFaq === index ? "fa-minus" : "fa-plus"
                  }`}
                />
              </button>

              {activeFaq === index && <p>{answer}</p>}
            </div>
          ))}
        </div>
      </section>

      {/* FINAL CALL TO ACTION */}
      <section className={styles.ctaSection}>
        <div>
          <span className={styles.eyebrow}>YOUR HEALTH CAN'T WAIT</span>
          <h2>Ready to see a doctor?</h2>
          <p>
            Take the first step towards better health. Your appointment is just
            a few clicks away.
          </p>
        </div>

        <Link href="/register" className={styles.ctaButton}>
          Register now
          <i className="fa-solid fa-arrow-right" />
        </Link>
      </section>

      {/* EXISTING FOOTER */}
      <Footer />
    </main>
  );
}
