import React from 'react';

function RenderLessionsHeader() {
  const weekdays = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
  const numCellsPerDay = 6;

  return (
    <div className="header" data-v-eb38bff6>
      <div className="header-loader" data-v-eb38bff6></div>
      {weekdays.map((weekday, index) => (
        <React.Fragment key={weekday}>
          {[...Array(numCellsPerDay)].map((_, cellIndex) => (
            <div
              key={`${weekday}-${cellIndex + 1}`}
              className={`cell w${index + 1}`} data-v-eb38bff6
            >
              {cellIndex + 1}
            </div>
          ))}
          <div className={`cell-sep w${index + 1}`} data-v-eb38bff6></div>
        </React.Fragment>
      ))}
      <div className="weekdays" data-v-eb38bff6>
        {weekdays.map((weekday, index) => (
          <div key={weekday} className={`weekday w${index + 1}`} data-v-eb38bff6>
            {weekday}
          </div>
        ))}
      </div>
    </div>
  );
}

export default RenderLessionsHeader;