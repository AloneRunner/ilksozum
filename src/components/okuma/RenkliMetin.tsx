// Heceleri kitaplardaki gibi sırayla iki renkte gösterir; yeni harfler kırmızı. Ders ekranı ve okuma kâğıtları ortak kullanır.
import React, { useMemo } from 'react';
import { cumleParcala, kucuk } from '../../data/okuma/hece.ts';

export const YENI_RENK = '#dc2626';

/** Heceleri sırayla iki renkte gösterir; yeni harfler kırmızı. */
export const RenkliMetin: React.FC<{ metin: string; renk: [string, string]; yeni?: string[]; className?: string; style?: React.CSSProperties }> = ({ metin, renk, yeni = [], className, style }) => {
  const parcalar = useMemo(() => cumleParcala(metin), [metin]);
  let sira = 0;
  return (
    <span className={className} style={style}>
      {parcalar.map((p, i) => {
        if (!p.hece) return <span key={i} style={{ color: renk[0] }}>{p.yazi}</span>;
        const r = renk[sira++ % 2];
        return (
          <span key={i} style={{ color: r }}>
            {yeni.length ? [...p.yazi].map((h, j) => <span key={j} style={yeni.includes(kucuk(h)) ? { color: YENI_RENK } : undefined}>{h}</span>) : p.yazi}
          </span>
        );
      })}
    </span>
  );
};

