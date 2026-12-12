import React from 'react';

/**
 * A heading whose words slide up out of a mask, one after another, when its section comes in
 * (the `.is-in` class that useBlurReveal puts on the surrounding block starts it).
 */
const RevealHeading: React.FC<{ text: string; className?: string; as?: 'h2' | 'h3' }> = ({ text, className = '', as = 'h2' }) => {
  const Tag = as;
  return (
    <Tag className={className} aria-label={text}>
      {text.split(' ').map((word, i) => (
        <span key={i} className="word-mask" aria-hidden="true">
          <span style={{ '--w': i } as React.CSSProperties}>{word}</span>
        </span>
      ))}
    </Tag>
  );
};

export default RevealHeading;
