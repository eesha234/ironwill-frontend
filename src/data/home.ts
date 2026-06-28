/**
 * Static seed data for the IronWill public Home page.
 * Kept separate from components so copy/content can be tuned without
 * touching markup, and so the data shape is reusable if it later
 * moves to a CMS/API.
 */
import galleryReal1 from "@assets/images/gallery/gallery-1.jpg";
import galleryReal2 from "@assets/images/gallery/gallery-2.jpg";
import galleryReal3 from "@assets/images/gallery/gallery-3.jpg";
import coachPhoto from "@assets/images/coach/tapan-soni.jpg";

export const NAV_LINKS = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Gallery", href: "#gallery" },
  { label: "Plans", href: "#plans" },
  { label: "Coach", href: "#coach" },
  { label: "Contact", href: "#contact" },
] as const;

export const HERO_STATS = [
  { label: "Members", value: 1200, suffix: "+" },
  { label: "Trainers", value: 18, suffix: "+" },
  { label: "Equipment", value: 80, suffix: "+" },
  { label: "Years Experience", value: 12, suffix: "+" },
] as const;

export const ABOUT_COUNTERS = [
  { label: "Members Transformed", value: 1200, suffix: "+" },
  { label: "Certified Trainers", value: 18, suffix: "+" },
  { label: "Years of Excellence", value: 12, suffix: "+" },
] as const;

export const WHY_CHOOSE_FEATURES = [
  {
    icon: "BadgeCheck",
    title: "Certified Trainers",
    description:
      "Every coach on our floor is certified and credentialed, so each session is backed by real expertise.",
  },
  {
    icon: "Dumbbell",
    title: "Modern Equipment",
    description:
      "Premium strength and cardio machines, maintained to studio standard and updated every season.",
  },
  {
    icon: "UserRound",
    title: "Personal Training",
    description:
      "One-on-one programming built around your goals, your schedule, and your starting point.",
  },
  {
    icon: "Salad",
    title: "Nutrition Support",
    description:
      "Custom nutrition guidance that pairs with your training plan, not generic meal templates.",
  },
  {
    icon: "Clock",
    title: "Flexible Timings",
    description:
      "Early mornings to late evenings — train on a schedule that fits your life, not the other way round.",
  },
  {
    icon: "Users",
    title: "Community Support",
    description:
      "A floor full of members who show up for each other, on the days it's easy and the days it isn't.",
  },
] as const;

export const GALLERY_ITEMS = [
  {
    id: "g0a",
    image: galleryReal1,
    caption: "Discipline builds freedom. Pain today, power tomorrow.",
  },
  {
    id: "g0b",
    image: galleryReal2,
    caption: "Discipline today, strength tomorrow — your future is built by what you do today, not tomorrow.",
  },
  {
    id: "g0c",
    image: galleryReal3,
    caption: "Strong body, strong mind — IronWill is a family.",
  },
  {
    id: "g1",
    image:
      "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=1200&auto=format&fit=crop",
    caption: "Discipline is the bridge between goals and results.",
  },
  {
    id: "g2",
    image:
      "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?q=80&w=1200&auto=format&fit=crop",
    caption: "Train like the work is already paying off.",
  },
  {
    id: "g3",
    image:
      "https://images.unsplash.com/photo-1574680096145-d05b474e2155?q=80&w=1200&auto=format&fit=crop",
    caption: "Every rep is a deposit toward the version of you that's coming.",
  },
  {
    id: "g4",
    image:
      "https://images.unsplash.com/photo-1554344728-77cf90d9ed26?q=80&w=1200&auto=format&fit=crop",
    caption: "Strength is built quietly, one session at a time.",
  },
  {
    id: "g5",
    image:
      "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?q=80&w=1200&auto=format&fit=crop",
    caption: "Show up for the version of you that doesn't quit.",
  },
  {
    id: "g6",
    image:
      "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?q=80&w=1200&auto=format&fit=crop",
    caption: "The floor doesn't lie. Neither does the mirror.",
  },
] as const;

export const MEMBERSHIP_PLANS = [
  {
    id: "alpha",
    name: "Alpha",
    price: 1499,
    duration: "per month",
    features: [
      "Full gym floor access",
      "Locker & shower access",
      "Free fitness assessment",
      "Mobile app tracking",
    ],
    highlight: false,
  },
  {
    id: "beta",
    name: "Beta",
    price: 3999,
    duration: "per quarter",
    features: [
      "Everything in Alpha",
      "2 personal training sessions / month",
      "Nutrition starter plan",
      "Priority class booking",
    ],
    highlight: false,
  },
  {
    id: "gamma",
    name: "Gamma",
    price: 13999,
    duration: "per year",
    features: [
      "Everything in Beta",
      "4 personal training sessions / month",
      "Quarterly progress review",
      "Guest passes (2 / month)",
    ],
    highlight: false,
  },
  {
    id: "beast-mode",
    name: "Beast Mode",
    price: 19999,
    duration: "per year",
    features: [
      "Everything in Gamma",
      "Unlimited personal training",
      "Dedicated nutrition coach",
      "24/7 gym floor access",
      "Annual transformation shoot",
    ],
    highlight: true,
  },
] as const;

export const COACH = {
  name: "Tapan Soni",
  title: "Head Strength & Conditioning Coach",
  image: coachPhoto,
  experience: "12+ Years",
  specialization: "Strength Training · Body Recomposition · Sports Conditioning",
  bio:
    "Tapan has spent over a decade turning first-day nerves into long-term strength, working with everyone from first-time lifters to competitive athletes. His programming is built on patience, precision, and consistency over shortcuts.",
  transformations: 240,
} as const;

export const GYM_TIMINGS = {
  morning: { label: "Morning", time: "5:00 AM – 11:00 AM" },
  evening: { label: "Evening", time: "4:00 PM – 10:00 PM" },
  weekly: [
    { day: "Monday – Friday", hours: "5:00 AM – 11:00 AM, 4:00 PM – 10:00 PM" },
    { day: "Saturday", hours: "6:00 AM – 11:00 AM, 4:00 PM – 9:00 PM" },
    { day: "Sunday", hours: "7:00 AM – 11:00 AM (Open Gym Only)" },
  ],
} as const;

export const CONTACT_INFO = {
  phone: "+91 98765 43210",
  email: "hello@ironwillfitness.in",
  address: "Plot 14, MG Road, Seoni, Madhya Pradesh 480661",
  whatsappLink: "https://wa.me/919876543210",
  mapEmbedQuery: "IronWill Fitness Club, Seoni, Madhya Pradesh",
} as const;

export const FOOTER_LINKS = {
  quick: NAV_LINKS,
  social: [
    { label: "Instagram", href: "https://instagram.com" },
    { label: "Facebook", href: "https://facebook.com" },
    { label: "YouTube", href: "https://youtube.com" },
  ],
} as const;
