import React from 'react';

/**
 * A heading whose words slide up out of a mask, one after another, when its section comes in
 * (the `.is-in` class that useBlurReveal puts on the surrounding block starts it).
 */
const RevealHeading: React.FC<{ text: string; className?: string; as?: 'h2' | 'h3' }> = ({ text, className = '', as = 'h2' }) => {
  const Tag = as;
  // a word written as *word* is set in gold italic serif
  return (
    <Tag className={className} aria-label={text.replace(/\*/g, '')}>
      {text.split(' ').map((word, i) => {
        const accent = /^\*.+\*$/.test(word);
        return (
          <span key={i} className={`word-mask ${accent ? 'has-accent' : ''}`} aria-hidden="true">
            <span style={{ '--w': i } as React.CSSProperties} className={accent ? 'accent-serif' : undefined}>
              {accent ? word.slice(1, -1) : word}
            </span>
          </span>
        );
      })}
    </Tag>
  );
};

export default RevealHeading;
