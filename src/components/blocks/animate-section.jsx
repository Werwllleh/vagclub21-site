'use client'
import {motion} from "motion/react";

const AnimateSection = ({className, children, initial = {opacity: 0}, whileInView = {opacity: 1}}) => {
  return (
    <motion.section
      className={className}
      initial={{
        opacity: 0,
      }}
      whileInView={{opacity: 1, y: 0}}
      viewport={{once: true, amount: "some"}}
      transition={{duration: 0.35, ease: "easeOut"}}
    >
      {children}
    </motion.section>
  );
};

export default AnimateSection;
