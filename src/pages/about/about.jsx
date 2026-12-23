import { motion } from "framer-motion";
import PropTypes from "prop-types";
import { CpuIcon, LayersIcon, ServerIcon } from "../../components/icons/Icons";

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1];

const About = () => {
  const frontendSkills = [
    "JavaScript",
    "TypeScript",
    "React",
    "Next.js",
    "Vue.js",
    "Angular",
    "Tailwind CSS",
    "Framer Motion",
    "React Native",
  ];

  const backendSkills = [
    "Node.js",
    "Nest.js",
    "Laravel",
    "Django",
    "Go",
    "Rust",
    "Express",
    "PostgreSQL",
    "MySQL",
    "MongoDB",
    "Redis",
    "REST APIs",
  ];

  const blockchainSkills = [
    "Solidity",
    "Ethers.js",
    "Smart contracts",
    "Ethereum",
  ];

  const pillars = [
    {
      num: "01",
      title: "End-to-end ownership",
      body: "From product architecture and database schemas to responsive interfaces and cloud deployment.",
    },
    {
      num: "02",
      title: "Performance & craft",
      body: "Fast load times, crisp typography, tactile micro-interactions, and interfaces that stay calm under load.",
    },
    {
      num: "03",
      title: "Pragmatic shipping",
      body: "Built for real users across marketplaces, fintech flows, developer CLIs, and Web3 when it adds real value.",
    },
  ];

  return (
    <section id="about" className="section-container overflow-hidden">
      {/* Subtle twilight ambient glow */}
      <div
        className="pointer-events-none absolute left-1/2 top-0 h-[380px] w-[760px] -translate-x-1/2 rounded-full opacity-[0.07] blur-[120px]"
        style={{
          background:
            "radial-gradient(circle, #9fa3fc 0%, #c48b6e 55%, transparent 75%)",
        }}
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
          className="mb-12 flex flex-col justify-between gap-6 border-b border-white/10 pb-8 md:flex-row md:items-end"
        >
          <div>
            <span className="twilight-eyebrow">01 / About</span>
            <h2 className="section-title mt-3">
              Engineered for clarity, speed &amp; scale
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-neutral-400">
            I build product-focused web apps, mobile experiences, and developer
            tools end-to-end—combining clean UI, resilient APIs, and reliable
            systems.
          </p>
        </motion.div>

        {/* Engineering Pillars Strip */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: 0.7, delay: 0.05, ease: EASE_OUT_EXPO }}
          className="twilight-card mb-6 grid grid-cols-1 divide-y divide-white/10 md:grid-cols-3 md:divide-x md:divide-y-0"
        >
          {pillars.map((pillar) => (
            <div key={pillar.num} className="p-6 sm:p-7">
              <span className="font-outfit text-xs font-medium text-[#9fa3fc]">
                {pillar.num}
              </span>
              <h3 className="mt-2 font-outfit text-lg font-normal tracking-tight text-white">
                {pillar.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-neutral-400">
                {pillar.body}
              </p>
            </div>
          ))}
        </motion.div>

        {/* 3-Column Bento Discipline Cards */}
        <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-3">
          <SkillCard
            title="Frontend & Mobile"
            icon={<LayersIcon className="h-5 w-5" />}
            skills={frontendSkills}
            delay={0.08}
          />
          <SkillCard
            title="Backend & Systems"
            icon={<ServerIcon className="h-5 w-5" />}
            skills={backendSkills}
            delay={0.14}
          />
          <SkillCard
            title="Web3 & On-chain"
            icon={<CpuIcon className="h-5 w-5" />}
            skills={blockchainSkills}
            delay={0.2}
          />
        </div>
      </div>
    </section>
  );
};

const SkillCard = ({ title, icon, skills, delay }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.65, delay, ease: EASE_OUT_EXPO }}
      className="twilight-card twilight-card-hover flex flex-col p-6"
    >
      <div className="mb-5 flex items-center gap-3.5">
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[#9fa3fc]/25 bg-gradient-to-br from-[#9fa3fc]/20 via-[#9fa3fc]/10 to-transparent text-[#c7c9ff] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
          {icon}
        </div>
        <h3 className="font-outfit text-lg font-normal tracking-tight text-white">
          {title}
        </h3>
      </div>

      <div className="flex flex-wrap gap-2">
        {skills.map((skill) => (
          <span
            key={skill}
            className="twilight-pill hover:border-white/25 hover:text-white"
          >
            {skill}
          </span>
        ))}
      </div>
    </motion.div>
  );
};

SkillCard.propTypes = {
  title: PropTypes.string.isRequired,
  icon: PropTypes.node.isRequired,
  skills: PropTypes.arrayOf(PropTypes.string).isRequired,
  delay: PropTypes.number,
};

export default About;
