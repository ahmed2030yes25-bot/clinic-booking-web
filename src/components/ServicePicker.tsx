import { formatEgp } from '../lib/format';
import type { Service } from '../types';

interface ServicePickerProps {
  services: readonly Service[];
  value: string;
  error?: string;
  onChange: (serviceId: string) => void;
}

export function ServicePicker({ services, value, error, onChange }: ServicePickerProps) {
  return (
    <fieldset
      className="field"
      id="booking-service-group"
      tabIndex={-1}
      aria-describedby={error !== undefined ? 'booking-service-error' : undefined}
    >
      <legend className="field__label">
        اختار الخدمة
        <span className="field__required" aria-hidden="true">
          *
        </span>
      </legend>

      <div className="service-list">
        {services.map((service) => {
          const inputId = `service-${service.id}`;
          const selected = value === service.id;

          return (
            <label
              key={service.id}
              className={`service${selected ? ' service--selected' : ''}`}
              htmlFor={inputId}
            >
              <input
                className="service__input"
                id={inputId}
                type="radio"
                name="service"
                value={service.id}
                checked={selected}
                onChange={() => onChange(service.id)}
              />
              <span className="service__body">
                <span className="service__name">{service.name}</span>
                <span className="service__description">{service.description}</span>
              </span>
              <span className="service__meta">
                <span className="service__price">{formatEgp(service.priceEgp)}</span>
                <span className="service__duration">{service.durationMinutes} دقيقة</span>
              </span>
            </label>
          );
        })}
      </div>

      {error !== undefined && (
        <p className="field__error" id="booking-service-error">
          {error}
        </p>
      )}
    </fieldset>
  );
}
