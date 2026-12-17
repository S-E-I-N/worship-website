"use client";

import { ArrowUpRight, Phone } from "lucide-react";
import { office, priceLabel, services } from "./preview";
import { TemplePicker, useTemple } from "./temple";

export default function Services() {
  const { temple } = useTemple();
  const offerings = services.filter((service) =>
    service.sites.includes(temple.id),
  );

  return (
    <div className="offerings">
      <h2>Temple services</h2>
      <TemplePicker />
      <p className="preview-note">
        Service details and prices are placeholders.
      </p>
      <div key={temple.id}>
        {offerings.map((service) => {
          const { fee } = service;
          return (
            <details name="service" key={service.id}>
              <summary>
                <span>
                  {service.name}
                  <small data-assumed="">
                    {service.minutes} min · {service.provider}
                  </small>
                </span>
                <strong data-assumed="">{priceLabel(service)}</strong>
              </summary>
              <div className="terms">
                <p>{service.preparation}</p>
                {fee ? (
                  <>
                    <p>
                      {fee.supplies > 0 && (
                        <span data-assumed="">
                          ${fee.base} service + ${fee.supplies} supplies.{" "}
                        </span>
                      )}
                      {fee.base + fee.supplies > 0 && "Pay in person. "}
                      Donations are optional.
                    </p>
                    <p>
                      {service.approval
                        ? "Requires provider approval."
                        : "Instant confirmation."}{" "}
                      Cancel up to 24 hours ahead.
                    </p>
                  </>
                ) : (
                  <p>Call the office for pricing and availability.</p>
                )}
              </div>
            </details>
          );
        })}
      </div>
      <div className="actions">
        <a className="link" href={office.href}>
          <Phone size={17} /> Call the temple
        </a>
        <a
          className="link"
          href="https://hariomhindutemple.org/all-activities-2/"
        >
          All activities <ArrowUpRight />
        </a>
      </div>
    </div>
  );
}
