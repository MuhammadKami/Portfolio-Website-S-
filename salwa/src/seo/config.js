export const SITE_URL =
  (import.meta.env.VITE_SITE_URL || "https://salwasheikh.dev").replace(/\/$/, "");

export const SEO = {
  siteName: "Salwa Sheikh",
  title: "Salwa Sheikh | Electronics Engineer — Pakistan",
  titleTemplate: "%s | Salwa Sheikh",
  description:
    "Portfolio of Salwa Sheikh, an Electronics Engineer specializing in circuit design, embedded systems, and avionics. NEDUET graduate with PIA avionics internship experience. Based in Pakistan.",
  keywords: [
    "Salwa Sheikh",
    "Electronics Engineer Pakistan",
    "Embedded Systems Engineer",
    "Circuit Design",
    "PCB Design",
    "Avionics Engineer",
    "Aircraft Electronics",
    "NEDUET",
    "NED University",
    "PIA Intern",
    "STM32",
    "ESP32",
    "Firmware Developer",
    "Karachi Engineer",
    "Pakistan Portfolio",
  ].join(", "),
  author: "Salwa Sheikh",
  locale: "en_PK",
  language: "en",
  themeColor: "#0A0A0A",
  image: "/Salwa.jpeg",
  imageWidth: 1200,
  imageHeight: 1600,
  imageAlt: "Salwa Sheikh — Electronics Engineer portrait",
  email: "salwasheikh324@gmail.com",
  country: "Pakistan",
  social: {
    linkedin: "https://www.linkedin.com/in/salwa-sheikh-a7501529b",
  },
  contactLinks: [
    {
      label: "Email",
      value: "salwasheikh324@gmail.com",
      href: "mailto:salwasheikh324@gmail.com",
      icon: "gmail-icon",
      brand: true,
    },
    {
      label: "LinkedIn",
      value: "linkedin.com/in/salwa-sheikh-a7501529b",
      href: "https://www.linkedin.com/in/salwa-sheikh-a7501529b",
      icon: "linkedin-icon",
    },
  ],
  person: {
    name: "Salwa Sheikh",
    givenName: "Salwa",
    familyName: "Sheikh",
    jobTitle: "Electronics Engineer",
    alumniOf: "NED University of Engineering and Technology (NEDUET)",
    knowsAbout: [
      "Circuit Design",
      "Embedded Systems",
      "Avionics",
      "Aircraft Electronics",
      "PCB Design",
      "Firmware Development",
      "STM32",
      "ESP32",
    ],
  },
  sections: [
    { id: "about", name: "About" },
    { id: "education", name: "Education" },
    { id: "experience", name: "Experience" },
    { id: "skills", name: "Skills" },
    { id: "projects", name: "Projects" },
    { id: "contact", name: "Contact" },
  ],
  projects: [
    {
      name: "Autonomous Line-Following Robot",
      description:
        "STM32-based robot with PID control loop and custom PCB integrating IR sensor array and dual motor drivers.",
      keywords: ["STM32", "PID", "PCB Design"],
    },
    {
      name: "Industrial IoT Gateway",
      description:
        "ESP32 gateway collecting Modbus RTU sensor data and publishing to AWS IoT Core via MQTT over LTE.",
      keywords: ["ESP32", "Modbus", "AWS IoT"],
    },
    {
      name: "Smart Power Monitor",
      description:
        "Real-time energy monitoring with ACS712 current sensors, OLED display, and SD card logging.",
      keywords: ["Arduino", "I2C", "OLED"],
    },
    {
      name: "BLDC Motor Controller",
      description:
        "Field-oriented control on STM32 for brushless DC motor with closed-loop speed and torque control.",
      keywords: ["STM32", "FOC", "Motor Control"],
    },
  ],
};

export function absoluteUrl(path = "/") {
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
