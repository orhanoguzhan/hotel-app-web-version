// components/RoomGrid.js
export const RoomGrid = {
  create(rooms, options = {}) {
    const {
      columns = 5,
      onRoomClick = null,
    } = options;

    if (!rooms || rooms.length === 0) {
      return '<div class="empty-state"><p>Oda bulunamadı</p></div>';
    }

    let html = '<div class="room-grid">';

    rooms.forEach((room) => {
      const statusClass = `room-${room.status.toLowerCase()}`;
      const clickHandler = onRoomClick ? `onclick="window.handleRoomClick('${room.id}')"` : '';

      html += `
        <div class="room-cell ${statusClass}" ${clickHandler} data-room-id="${room.id}" title="${room.number}">
          <div class="room-number">${room.number}</div>
          <div class="room-type">${room.type}</div>
          <div class="room-status">${room.status}</div>
        </div>
      `;
    });

    html += '</div>';
    return html;
  },
};

window.handleRoomClick = (roomId) => {
  window.location.hash = `#/rooms?id=${roomId}`;
};
