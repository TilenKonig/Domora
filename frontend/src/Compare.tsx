import { useState } from "react";
import { Link } from "react-router-dom";
import type { Listing } from "./data";
import { Photo, PhotoFallback } from "./Listings";
import { Modal, money, number } from "./ui";

const rows: [string, (p: Listing) => string][] = [
  ["Kraj", (p) => p.city],
  ["Vrsta", (p) => p.propertyType],
  ["Cena", (p) => money(p.price)],
  ["Površina", (p) => `${number(p.areaM2!)} m²`],
  ["Cena na m²", (p) => money(Number(p.price) / Number(p.areaM2))],
];

export function CompareBar({
  selected,
  onClear,
}: {
  selected: Listing[];
  onClear: () => void;
}) {
  const [open, setOpen] = useState(false);
  if (!selected.length) return null;
  return (
    <div className="compare-bar">
      <span role="status">Izbrano za primerjavo: {selected.length}/3</span>
      <button
        type="button"
        className="button button-primary"
        disabled={selected.length < 2}
        onClick={() => setOpen(true)}
      >
        Primerjaj
      </button>
      <button type="button" className="inline-action" onClick={onClear}>
        Počisti izbiro
      </button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={
          selected[0].listingType === "RENT"
            ? "Primerjava najemov (cene na mesec)"
            : "Primerjava nepremičnin za nakup"
        }
        className="compare-modal"
      >
        {open && (
          <div className="table-scroll">
            <table className="compare-table">
              <thead>
                <tr>
                  <td />
                  {selected.map((p) => (
                    <th key={p.id} scope="col">
                      <div className="compare-photo">
                        {p.photos[0] ? (
                          <Photo
                            propertyId={p.id}
                            photoId={p.photos[0].id}
                            alt={p.title}
                          />
                        ) : (
                          <PhotoFallback />
                        )}
                      </div>
                      <Link to={`/nepremicnine/${p.id}`}>{p.title}</Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(([label, value]) => (
                  <tr key={label}>
                    <th scope="row">{label}</th>
                    {selected.map((p) => (
                      <td key={p.id}>{value(p)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Modal>
    </div>
  );
}
