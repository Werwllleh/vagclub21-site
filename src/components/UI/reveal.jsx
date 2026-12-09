'use client';

import { motion, useReducedMotion } from 'motion/react';

const EASE_OAKAME = [0.16, 1, 0.3, 1];

export const RevealBlock = ({
  children,
  className = '',
  delay = 0,
  y = 24,
  duration = 0.9,
  as = 'div',
}) => {
  const shouldReduceMotion = useReducedMotion();
  const Component = motion[as] || motion.div;

  if (shouldReduceMotion) {
    const Tag = as;
    return <Tag className={className}>{children}</Tag>;
  }

  return (
    <Component
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration, delay, ease: EASE_OAKAME }}
    >
      {children}
    </Component>
  );
};

export const RevealText = ({
  children,
  className = '',
  delay = 0,
  duration = 0.95,
}) => {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  // whileInView вешаем на статичный внешний контейнер (без transform),
  // чтобы IntersectionObserver всегда гарантированно срабатывал и текст не пропадал.
  return (
    <motion.div
      className={className}
      style={{ overflow: 'hidden' }}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.05 }}
    >
      <motion.div
        variants={{
          hidden: { opacity: 0, y: '105%' },
          visible: {
            opacity: 1,
            y: '0%',
            transition: { duration, delay, ease: EASE_OAKAME },
          },
        }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
};

export const RevealStagger = ({
  children,
  className = '',
  stagger = 0.09,
}) => {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.05 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
          },
        },
      }}
    >
      {children}
    </motion.div>
  );
};

export const RevealItem = ({
  children,
  className = '',
  as = 'div',
}) => {
  const shouldReduceMotion = useReducedMotion();
  const Component = motion[as] || motion.div;

  if (shouldReduceMotion) {
    const Tag = as;
    return <Tag className={className}>{children}</Tag>;
  }

  return (
    <Component
      className={className}
      style={{ display: 'flex', flexDirection: 'column', height: '100%' }}
      variants={{
        hidden: { opacity: 0, y: 24, scale: 0.985 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: {
            duration: 0.88,
            ease: EASE_OAKAME,
          },
        },
      }}
    >
      {children}
    </Component>
  );
};
