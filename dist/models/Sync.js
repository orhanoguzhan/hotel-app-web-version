"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SyncModel = void 0;
const sqlserver_1 = require("../config/sqlserver");
const db_1 = require("../config/db");
const STATUS_MAP = {
    '01': '01 - Boş Temiz', '02': '02 - Boş Kirli', '03': '03 - Dolu Kirli',
    '04': '04 - Dolu Temiz', '05': '05 - Arızalı', '06': '06 - Kullanıma Kapalı',
    '07': '07 - C/ in', '08': '08 - C/ out', '09': '09 - H/U',
};
const KONUM_MAP = {
    '01': '01 - Ana Bina', '02': '02 - A Blok', '03': '03 - B Blok',
    '04': '04 - Gardens', '05': '05 - Sahil Blokları', '06': '06 - Villalar',
    '07': '07 - C Blok', '08': '08 - D Blok', '09': '09 - F Blok', '10': '10 - E Blok',
};
const YATAK_MAP = {
    '01': '01 - Twin', '02': '02 - Çift Kişilik', '03': '03 - Tek Kişilik',
    '04': '04 - F+T', '05': '05 - Max', '06': '06 - Min', '07': '07 - Lux', '08': '08 - Resort',
};
const BOLGE_MAP = {
    '01': '01', '02': '02', '03': '03',
};
const MANZARA_MAP = {
    '01': '01 - 1.Kat', '02': '02 - 2.Kat', '03': '03 - 3.Kat',
    '04': '04 - 4.Kat', '05': '05 - 5.Kat', '06': '06 - 6.Kat',
    '07': '07 - 7.Kat', '08': '08 - 8.Kat',
};
function mapVal(map, code) {
    const c = code.trim();
    return map[c] || c || '—';
}
exports.SyncModel = {
    async getRoomStatuses() {
        const pool = await (0, sqlserver_1.getSqlPool)();
        // Get all rooms
        const roomsResult = await pool.request().query(`
      SELECT Room_No, Room_Hk_st, Room_Konum, Room_Yatak_tipi, Room_Bolge, Room_Manzara
      FROM dbo.Room ORDER BY Room_No
    `);
        // Get all guests grouped by room (latest 5 per room)
        const guestsResult = await pool.request().query(`
      WITH ranked AS (
        SELECT Rez_Odano, Rez_Adi_1, Rez_Adi_2, Rez_Tel, Rez_Mail, Rez_Ulke,
               Rez_Giris_tarihi, Rez_Cikis_tarihi, Rez_Dogum_tarihi,
               ROW_NUMBER() OVER (PARTITION BY Rez_Odano ORDER BY Rez_Giris_tarihi DESC) AS rn
        FROM dbo.Rez WHERE Rez_Odano IS NOT NULL AND Rez_Adi_1 IS NOT NULL AND Rez_Adi_1 != ''
      )
      SELECT * FROM ranked WHERE rn <= 5
    `);
        // Index guests by room
        const guestsByRoom = {};
        for (const g of guestsResult.recordset) {
            const room = (g.Rez_Odano || '').trim();
            if (!guestsByRoom[room])
                guestsByRoom[room] = [];
            guestsByRoom[room].push({
                name: ((g.Rez_Adi_1 || '') + ' ' + (g.Rez_Adi_2 || '')).trim(),
                phone: g.Rez_Tel ? g.Rez_Tel.trim() : null,
                email: g.Rez_Mail ? g.Rez_Mail.trim() : null,
                country: g.Rez_Ulke ? g.Rez_Ulke.trim() : null,
                checkin: g.Rez_Giris_tarihi ? g.Rez_Giris_tarihi.toISOString() : null,
                checkout: g.Rez_Cikis_tarihi ? g.Rez_Cikis_tarihi.toISOString() : null,
                birth_date: g.Rez_Dogum_tarihi ? g.Rez_Dogum_tarihi.toISOString().split('T')[0] : null,
            });
        }
        // Merge
        return roomsResult.recordset.map((row) => {
            const roomNo = (row.Room_No || '').trim();
            const guests = guestsByRoom[roomNo] || [];
            const latest = guests[0] || null;
            const s = mapVal(STATUS_MAP, row.Room_Hk_st || '');
            return {
                room_no: roomNo,
                status_code: s === '—' ? '' : (row.Room_Hk_st || '').trim(),
                status_label: s,
                konum_code: (row.Room_Konum || '').trim(),
                konum_label: mapVal(KONUM_MAP, row.Room_Konum || ''),
                yatak_code: (row.Room_Yatak_tipi || '').trim(),
                yatak_label: mapVal(YATAK_MAP, row.Room_Yatak_tipi || ''),
                bolge_code: (row.Room_Bolge || '').trim(),
                bolge_label: mapVal(BOLGE_MAP, row.Room_Bolge || ''),
                manzara_code: (row.Room_Manzara || '').trim(),
                manzara_label: mapVal(MANZARA_MAP, row.Room_Manzara || ''),
                guest_count: guests.length,
                guests: guests,
                guest_name: latest?.name || null,
                checkin: latest?.checkin || null,
                checkout: latest?.checkout || null,
            };
        });
    },
    async getGuests(search) {
        const pool = await (0, sqlserver_1.getSqlPool)();
        let query = `
      SELECT Rez_Id, Rez_Adi_1, Rez_Adi_2, Rez_Tel, Rez_Mail,
             Rez_Ulke, Rez_Odano, Rez_Giris_tarihi, Rez_Cikis_tarihi, Rez_Dogum_tarihi
      FROM dbo.Rez
      WHERE Rez_Adi_1 IS NOT NULL AND Rez_Adi_1 != ''
    `;
        if (search) {
            const q = search.replace(/'/g, "''");
            query += ` AND (Rez_Adi_1 LIKE N'%${q}%' OR Rez_Adi_2 LIKE N'%${q}%' OR Rez_Tel LIKE '%${q}%' OR Rez_Mail LIKE N'%${q}%' OR Rez_Odano LIKE N'%${q}%')`;
        }
        query += ` ORDER BY Rez_Id DESC`;
        if (!search)
            query += ` OFFSET 0 ROWS FETCH NEXT 500 ROWS ONLY`;
        const result = await pool.request().query(query);
        return result.recordset.map((row) => ({
            id: row.Rez_Id,
            first_name: (row.Rez_Adi_1 || '').trim(),
            last_name: (row.Rez_Adi_2 || '').trim(),
            full_name: ((row.Rez_Adi_1 || '') + ' ' + (row.Rez_Adi_2 || '')).trim(),
            phone: row.Rez_Tel ? row.Rez_Tel.trim() : null,
            email: row.Rez_Mail ? row.Rez_Mail.trim() : null,
            country: row.Rez_Ulke ? row.Rez_Ulke.trim() : null,
            room: row.Rez_Odano ? row.Rez_Odano.trim() : null,
            checkin: row.Rez_Giris_tarihi ? row.Rez_Giris_tarihi.toISOString() : null,
            checkout: row.Rez_Cikis_tarihi ? row.Rez_Cikis_tarihi.toISOString() : null,
            birth_date: row.Rez_Dogum_tarihi ? row.Rez_Dogum_tarihi.toISOString().split('T')[0] : null,
        }));
    },
    async getGuestDetail(_tcNo) {
        return null;
    },
    async syncRoomsToPostgres() {
        const rooms = await this.getRoomStatuses();
        let changed = false;
        for (const r of rooms) {
            const exist = await db_1.pool.query('SELECT status_code FROM room_sync_cache WHERE room_no=$1', [r.room_no]);
            if (exist.rows.length === 0 || exist.rows[0].status_code !== r.status_code) {
                changed = true;
            }
            await db_1.pool.query(`
        INSERT INTO room_sync_cache
          (room_no, status_code, status_label, konum_code, konum_label,
           yatak_code, yatak_label, bolge_code, bolge_label,
           manzara_code, manzara_label, guest_name, checkin, checkout, updated_at)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,NOW())
        ON CONFLICT (room_no) DO UPDATE SET
          status_code=EXCLUDED.status_code, status_label=EXCLUDED.status_label,
          konum_code=EXCLUDED.konum_code, konum_label=EXCLUDED.konum_label,
          yatak_code=EXCLUDED.yatak_code, yatak_label=EXCLUDED.yatak_label,
          bolge_code=EXCLUDED.bolge_code, bolge_label=EXCLUDED.bolge_label,
          manzara_code=EXCLUDED.manzara_code, manzara_label=EXCLUDED.manzara_label,
          guest_name=EXCLUDED.guest_name, checkin=EXCLUDED.checkin,
          checkout=EXCLUDED.checkout, updated_at=NOW()
      `, [r.room_no, r.status_code, r.status_label, r.konum_code, r.konum_label,
                r.yatak_code, r.yatak_label, r.bolge_code, r.bolge_label,
                r.manzara_code, r.manzara_label, r.guest_name, r.checkin, r.checkout]);
        }
        return { count: rooms.length, changed };
    },
    async getLastSyncTime() {
        const r = await db_1.pool.query('SELECT MAX(updated_at) AS last_sync FROM room_sync_cache');
        return r.rows[0]?.last_sync || null;
    },
    async testConnection() {
        try {
            const pool = await (0, sqlserver_1.getSqlPool)();
            await pool.request().query('SELECT 1 AS ok');
            return true;
        }
        catch {
            return false;
        }
    },
};
//# sourceMappingURL=Sync.js.map