'use client';

export default function PrintButton() {
  return <button type="button" className="btn tape no-print" onClick={() => window.print()}>Print or save as PDF</button>;
}
