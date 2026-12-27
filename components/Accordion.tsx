'use client';

import React, { useState } from 'react';
import styles from './Accordion.module.css';

export interface AccordionItemData {
  id?: string;
  question: string;
  answer: string;
}

interface AccordionProps {
  items: AccordionItemData[];
  defaultOpenIndex?: number | null;
  className?: string;
}

export default function Accordion({
  items,
  defaultOpenIndex = null,
  className = '',
}: AccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(defaultOpenIndex);

  const toggleItem = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className={`${styles.accordion} ${className}`}>
      {items.map((item, index) => {
        const isOpen = openIndex === index;

        return (
          <div
            key={item.id || index}
            className={styles.item}
          >
            <button
              type="button"
              className={styles.headerButton}
              onClick={() => toggleItem(index)}
              aria-expanded={isOpen}
            >
              <span className={styles.question}>{item.question}</span>
              <span className={styles.toggleSymbol} aria-hidden="true">
                +
              </span>
            </button>
            {isOpen && (
              <div className={styles.content}>
                <p>{item.answer}</p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

