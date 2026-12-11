import React from 'react';
import { IslamicNameItem } from '../../data/islamic/types.js';
import { Card } from '../common/Card.js';

interface NameCardProps {
  item: IslamicNameItem;
}

export const NameCard: React.FC<NameCardProps> = ({ item }) => {
  const arabicLen = item.arabic.length;
  const arabicSizeClass =
    arabicLen > 22 ? 'is-long' : arabicLen > 14 ? 'is-medium' : '';

  const translitText = item.transliteration.replace(/ ﷺ/g, '\u00A0ﷺ');
  const translitSizeClass = translitText.length > 20 ? 'is-long' : '';

  return (
    <Card
      id={`name-card-${item.id}`}
      className="asma-name-card"
    >
      <div className="asma-name-num">
        #{String(item.number).padStart(2, '0')}
      </div>

      <div className="asma-name-body">
        <div className="asma-name-arabic-box">
          <h2 className={`font-arabic asma-name-arabic-text ${arabicSizeClass}`.trim()} dir="rtl">
            {item.arabic}
          </h2>
        </div>

        <div className={`asma-name-translit ${translitSizeClass}`.trim()}>
          {translitText}
        </div>

        <div className="asma-name-roman-meaning" dir="ltr">
          {item.romanUrdu}
        </div>
      </div>
    </Card>
  );
};
