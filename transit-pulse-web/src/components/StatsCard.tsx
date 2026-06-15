import { motion } from "framer-motion";

type Props = {
  title: string;
  value: string | number;
  variant?: "cyan" | "amber" | "red" | "blue" | "purple" | "neutral";
};

export default function StatsCard({
  title,
  value,
  variant = "neutral",
}: Props) {
  return (
    <motion.div
      className={`stat-card accent-${variant}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3, scale: 1.01 }}
      transition={{
        duration: 0.4,
        ease: "easeOut",
      }}
    >
      <h3>{title}</h3>
      <h2>{value}</h2>
    </motion.div>
  );
}