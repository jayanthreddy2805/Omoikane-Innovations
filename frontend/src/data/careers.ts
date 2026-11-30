export type CareerRole = {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  description: string;
  visual: string;
  tech: string[];
};

export type CareerDepartmentData = {
  eyebrow: string;
  headline: string;
  heroSub: string;
  heroVisual: string;
  roles: CareerRole[];
  categoryLabel: string;
  theme?: string;
};

export const softwareRoles: CareerRole[] = [
  {
    id: "web-dev",
    number: "01",
    title: "WEB DEVELOPER",
    subtitle: "App & Dashboard",
    description: "Role Focus: Control interfaces, monitoring dashboards, user apps",
    visual: "/images/careers/software/web-dev-dashboard.jpg",
    tech: [
      "Frontend: React.js / Next.js",
      "Backend: Node.js / Django",
      "UI/UX for Real-Time Systems",
      "WebSocket / Live Data Streaming",
      "Cloud Integration (AWS / Firebase)",
      "Fleet Management Dashboards",
      "Live Telemetry Visualization",
      "Mission Planning UI",
      "Agri Analytics Dashboards",
      "Light Show Control Interface",
      "Mobile App Development (Flutter / React Native) – Bonus",
      "Map Integration (Google Maps, Mapbox)",
      "Authentication & Security Systems",
    ],
  },
  {
    id: "python-dev",
    number: "02",
    title: "PYTHON DEVELOPER",
    subtitle: "Product-Level",
    description: "Role Focus: AI integration, backend systems, and scalable product engineering",
    visual: "/images/careers/software/python-architecture.jpg",
    tech: [
      "Advanced Python (OOP, Async Programming, Multiprocessing)",
      "API Development (FastAPI, Flask, RESTful Design)",
      "AI/ML Pipeline Integration & Deployment",
      "Scalable System Design (Microservices Architecture)",
      "High-Performance Backend Optimization",
      "Containerization (Docker) & Deployment Pipelines",
      "Cloud Integration (AWS / GCP / Azure)",
      "Logging, Monitoring & Debugging (Prometheus, Grafana, ELK)",
      "Ground Control Software & Mission Planning",
      "Drone Fleet Management Systems",
      "Real-Time Telemetry & Data Pipelines",
      "Communication: REST APIs, MQTT, WebSockets",
    ],
  },
  {
    id: "ai-dev",
    number: "03",
    title: "AI DEVELOPER",
    subtitle: "Autonomy & Perception",
    description: "Role Focus: Autonomy, perception, and intelligent decision systems",
    visual: "/images/careers/software/ai-vision.jpg",
    tech: [
      "Machine Learning & Deep Learning (CNNs, Transformers, RL basics)",
      "Computer Vision (object detection, tracking, segmentation)",
      "Sensor Fusion (Camera, IMU, GPS, LiDAR)",
      "Autonomous Navigation (path planning, obstacle avoidance)",
      "Swarm Intelligence (for light-show drones)",
      "Precision Agriculture (crop health, spraying optimization)",
      "Target Detection & Tracking (defense/payload systems)",
      "Autonomous VTOL Flight & Landing",
      "Multi-Drone Coordination (light shows, fleet operations)",
      "Python, PyTorch, TensorFlow, OpenCV",
      "ROS / ROS2",
      "Edge AI (NVIDIA Jetson, TensorRT)",
    ],
  },
  {
    id: "firmware-eng",
    number: "04",
    title: "EMBEDDED FIRMWARE",
    subtitle: "Real-Time Systems",
    description:
      "Role Focus: Flight controller programming, sensor integration, payload controls, real-time motor control",
    visual: "/images/careers/electronics/embedded-pcb.jpg",
    tech: [
      "Embedded C/C++ (Bare-Metal & RTOS)",
      "Microcontrollers (STM32, ARM Cortex, ESP32)",
      "Real-Time Firmware Development & Debugging",
      "Peripheral Drivers (UART, SPI, I2C, CAN, PWM)",
      "Sensor Integration (IMU, GPS, Barometer, LiDAR)",
      "Motor Control Interfaces (ESC, PWM, DShot)",
      "Hardware–Firmware Co-Design & Debugging",
      "Signal-Level Debugging (Oscilloscope & Logic Analyzer)",
      "Flight Controller Firmware (PX4 / ArduPilot Customization)",
      "VTOL & Multirotor Control Systems",
      "Payload Control & Actuator Systems",
      "Real-Time Telemetry & Communication Systems",
    ],
  },
];

export const mechanicalRoles: CareerRole[] = [
  {
    id: "mech-design",
    number: "01",
    title: "3D & 2D MECHANICAL DESIGN ENGINEER",
    subtitle: "Drone Structures",
    description: "Role Focus: UAV airframe design, CAD modeling, and manufacturing drawings",
    visual: "/images/careers/mechanical/mech-design.jpg",
    tech: [
      "3D CAD Modeling (SolidWorks, CATIA, Fusion 360)",
      "2D Drawings & GD&T",
      "Assembly Design & BOM Creation",
      "Material Selection (Carbon Fiber, Aluminum, Polymers)",
      "Design for Manufacturing (DFM) & Assembly (DFA)",
      "Multirotor, Fixed-Wing & VTOL Airframe Design",
      "Lightweight Frame Optimization",
      "Folding Arms, Landing Gear & Payload Mounts",
      "Agri Drone Tank & Structural Layout",
      "Light-Show Drone Compact Frame Design",
    ],
  },
  {
    id: "prod-eng",
    number: "02",
    title: "ENCLOSURE & PRODUCT DESIGN ENGINEER",
    subtitle: "System Hardware",
    description: "Role Focus: Electronics housing, ruggedization, and product-level design",
    visual: "/images/careers/mechanical/mech-product.jpg",
    tech: [
      "Enclosure Design (IP-Rated, Weatherproof, Dustproof)",
      "Thermal Management (Heat Sinks, Airflow Design)",
      "EMI/EMC Considerations & Shielding Basics",
      "Cable Routing & Connector Integration",
      "Industrial & Product Design Aesthetics",
      "Flight Controller & Avionics Enclosures",
      "Battery Housing & Power Module Casing",
      "Agri Drone Spray System Housing",
      "Outdoor Rugged Systems for Defense Environments",
    ],
  },
  {
    id: "mech-assembly",
    number: "03",
    title: "MECHANICAL ASSEMBLY & INTEGRATION ENGINEER",
    subtitle: "Hardware Build",
    description: "Role Focus: System integration, prototyping, and full product build",
    visual: "/images/careers/mechanical/mech-assembly.jpg",
    tech: [
      "Mechanical Assembly & Integration",
      "Tolerance Stack-Up & Fitment Validation",
      "Fasteners, Joints & Adhesives Selection",
      "Wiring & Mechanical Routing Coordination",
      "Prototype Build & Testing",
      "Full Drone Assembly (Frame, Electronics & Payload)",
      "VTOL Integration (Fixed-Wing & Multirotor Systems)",
      "Payload Drop Mechanisms (Actuators & Servo Systems)",
      "Agri Bot Mechanical Integration",
    ],
  },
  {
    id: "struct-therm",
    number: "04",
    title: "STRUCTURAL & THERMAL ANALYSIS ENGINEER",
    subtitle: "Environmental Engineering",
    description: "Role Focus: Simulation, validation, and reliability engineering",
    visual: "/images/careers/mechanical/mech-structural.jpg",
    tech: [
      "Structural Analysis (Stress, Strain, Deformation)",
      "Thermal Analysis (Heat Dissipation & Cooling)",
      "Vibration & Shock Analysis for UAVs",
      "FEA Tools (ANSYS, SolidWorks Simulation)",
      "Fatigue & Lifecycle Analysis",
      "Airframe Strength Validation (Flight Loads)",
      "Motor Vibration Impact on Structures",
      "Thermal Performance of Embedded Electronics",
      "Payload Stress Analysis (Drop & Load Conditions)",
    ],
  },
];

export const electricalRoles: CareerRole[] = [
  {
    id: "hardware-eng",
    number: "01",
    title: "HARDWARE DESIGN ENGINEER",
    subtitle: "System Architecture",
    description:
      "Role Focus: End-to-end hardware architecture, power distribution systems, and high-reliability UAV electronics",
    visual: "/images/careers/electronics/embedded-pcb.jpg",
    tech: [
      "End-to-End Hardware Architecture (FC, ESC, Power Systems)",
      "Mixed-Signal Design (Analog + Digital Integration)",
      "High-Reliability Circuit Design (Defense-Grade)",
      "Real-Time Embedded Hardware Co-Design",
      "Sensor Interface Design (IMU, GNSS, LiDAR, Vision Modules)",
      "High-Current Design (100A–1000A Systems)",
      "BLDC Motor Control Hardware (ESC Design, Gate Drivers, FOC Basics)",
      "Battery Management Systems (BMS)",
      "Power Distribution Architecture for Multi-Motor Drones",
      "Thermal-Aware Power Design & Efficiency Optimization",
      "Communication Protocols: UART, SPI, I2C, CAN/CAN-FD",
      "MAVLink, PWM, PPM & DShot Integration",
      "Ethernet for High-Speed UAV Data Systems",
    ],
  },
  {
    id: "pcb-eng",
    number: "02",
    title: "PCB DESIGN ENGINEER",
    subtitle: "Board Layout",
    description:
      "Role Focus: High-density multilayer routing, impedance control, and military-grade signal integrity",
    visual: "/images/careers/electronics/firmware.jpg",
    tech: [
      "Multi-Layer PCB Design (6–12+ Layers, High-Density Layouts)",
      "High-Speed Routing (DDR3/DDR4/DDR5 Interfaces)",
      "Ethernet, USB, PCIe & SATA High-Speed Interfaces",
      "LVDS / FPD-Link & MIPI CSI/DSI Interfaces",
      "Differential Pair Routing (Length Matching & Skew Control)",
      "Controlled Impedance Routing (50Ω / 90Ω / 100Ω)",
      "Return Path & Reference Plane Management",
      "Signal Integrity & Power Integrity (SI/PI Analysis)",
      "EMI/EMC Compliance (Military-Grade Robustness)",
      "Thermal Management in PCB Design",
      "Camera & Vision System Interface Integration",
      "High-Speed Storage & Data Communication Systems",
      "Advanced PCB Optimization for Embedded & UAV Systems",
    ],
  },
  {
    id: "rf-eng",
    number: "03",
    title: "RF SYSTEM DESIGNER",
    subtitle: "Wireless Communications",
    description:
      "Role Focus: Long-range telemetry links, antenna integration, and aerospace RF spectrum validation",
    visual: "/images/careers/electronics/systems.jpg",
    tech: [
      "End-to-End RF Architecture (Tx/Rx Chain, Front-End Design)",
      "Antenna Integration & Impedance Matching (S11, VSWR Optimization)",
      "Multi-Band RF Systems (GNSS, Telemetry, Control Links)",
      "RF Link Budget & Range Optimization",
      "Low-Noise RF Design (LNA, Filters, Noise Control)",
      "Multi-Constellation GNSS (GPS, GLONASS, Galileo, BeiDou)",
      "GNSS Noise Mitigation & Filtering",
      "EMI/EMC Design for Aerospace Systems",
      "RF Shielding, Grounding & Isolation",
      "Interference Mitigation for ESC & Power Electronics",
      "Anti-Jamming & Anti-Spoofing Fundamentals",
      "RF Measurements (VNA, Spectrum Analyzer, Power Meter)",
      "RF PCB Layout & Impedance-Controlled Routing",
    ],
  },
  {
    id: "test-eng",
    number: "04",
    title: "TEST ENGINEER",
    subtitle: "Validation & Reliability",
    description:
      "Role Focus: Complex multi-board system bring-up, environmental testing, and reliability qualification",
    visual: "/images/careers/electronics/hero.jpg",
    tech: [
      "Hardware Bring-Up (Complex Multi-Board Systems)",
      "Environmental Testing (Thermal Cycling, Vibration, Shock)",
      "HALT/HASS & Reliability Qualification",
      "Failure Analysis & Root Cause Debugging (RCA)",
      "Lab Expertise: Oscilloscope, Spectrum Analyzer & VNA",
      "Power Testing & Validation",
    ],
  },
  {
    id: "prod-eng-elec",
    number: "05",
    title: "PRODUCT ENGINEER",
    subtitle: "Manufacturing & QA",
    description:
      "Role Focus: Hardware product lifecycle management, DFM/DFA coordination, and production scaling",
    visual: "/images/careers/electronics/embedded-pcb.jpg",
    tech: [
      "Design for Manufacturing (DFM) & Assembly (DFA)",
      "PCB Fabrication & Assembly (SMT, Reflow, Rework)",
      "Production Scaling & Cost Optimization",
      "Reliability Engineering (MTBF, Derating Techniques)",
      "Technical Documentation (Schematics, BOM, Test Procedures)",
    ],
  },
];

export const CAREER_DEPARTMENTS: Record<"software" | "mechanical" | "electrical", CareerDepartmentData> = {
  software: {
    eyebrow: "SOFTWARE DEVELOPMENT",
    headline: "SOFTWARE THAT<br />MEETS THE REAL WORLD.",
    heroSub:
      "We build applications, real-time platforms,<br />autonomous software and interfaces for connected systems.",
    heroVisual: "/images/careers/software/hero.jpg",
    roles: softwareRoles,
    categoryLabel: "SOFTWARE",
  },
  mechanical: {
    eyebrow: "MECHANICAL ENGINEERING",
    headline: "PRECISION STRUCTURES<br />BUILT TO ENDURE.",
    heroSub:
      "We design structures, assemblies and physical systems<br />for drones, autonomous platforms and real-world products.",
    heroVisual: "/images/careers/mechanical/hero.jpg",
    roles: mechanicalRoles,
    categoryLabel: "MECHANICAL",
    theme: "mechanical",
  },
  electrical: {
    eyebrow: "ELECTRICAL ENGINEERING",
    headline: "MISSION ELECTRONICS<br />POWERING AUTONOMY.",
    heroSub: "We design the circuits, boards, and RF systems<br />that bring autonomous platforms to life.",
    heroVisual: "/images/careers/electronics/hero.jpg",
    roles: electricalRoles,
    categoryLabel: "ELECTRICAL",
    theme: "electrical",
  },
};

