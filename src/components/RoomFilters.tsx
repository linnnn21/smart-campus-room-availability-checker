import {
  DEFAULT_ROOM_FILTERS,
  hasActiveFilters,
  toggleEquipment,
  updateAttendees,
  type RoomFilterCriteria,
} from '../domain/roomFilters'

interface RoomFiltersProps {
  criteria: RoomFilterCriteria
  equipmentOptions: readonly string[]
  onChange: (criteria: RoomFilterCriteria) => void
}

export function RoomFilters({ criteria, equipmentOptions, onChange }: RoomFiltersProps) {
  return (
    <section className="card" aria-labelledby="filters-title">
      <div className="card-header">
        <div>
          <p className="eyebrow">Find a room</p>
          <h2 id="filters-title" className="section-title">Filter rooms</h2>
        </div>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => onChange(DEFAULT_ROOM_FILTERS)}
          disabled={!hasActiveFilters(criteria)}
        >
          Clear filters
        </button>
      </div>

      <label className="field">
        <span>Number of attendees</span>
        <input
          type="number"
          min={1}
          value={criteria.attendees}
          onChange={(event) => onChange(updateAttendees(criteria, event.target.value))}
        />
      </label>

      <fieldset className="equipment-fieldset">
        <legend>Required equipment</legend>
        <div className="checkbox-grid">
          {equipmentOptions.map((item) => (
            <label key={item} className="checkbox">
              <input
                type="checkbox"
                checked={criteria.requiredEquipment.includes(item)}
                onChange={(event) => onChange(toggleEquipment(criteria, item, event.target.checked))}
              />
              <span>{item}</span>
            </label>
          ))}
        </div>
      </fieldset>
    </section>
  )
}
