(() => {
  const cfg = window.APP_CONFIG || {};
  const configured = Boolean(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY && window.supabase);
  const client = configured ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY) : null;
  const room = cfg.ROOM_ID || "main-tree";

  async function getAll() {
    if (!client) return null;
    const { data, error } = await client.from("ornaments").select("id, participant_name, slot_id, image_data, created_at").eq("room_id", room).order("created_at", { ascending: true });
    if (error) throw error;
    return data || [];
  }

  async function reserve(ornament) {
    if (!client) return { demo: true };
    // Уникальный индекс (room_id, slot_id) в SQL гарантирует, что место
    // не займут два участника одновременно.
    const { data, error } = await client.from("ornaments").insert({
      room_id: room,
      participant_name: ornament.name,
      slot_id: ornament.slotId,
      image_data: ornament.imageData
    }).select("id, participant_name, slot_id, image_data, created_at").single();
    if (error) {
      if (error.code === "23505") throw new Error("Это место только что занял другой участник. Выбери другое.");
      throw error;
    }
    return data;
  }

  function subscribe(onChange) {
    if (!client) return null;
    return client.channel("ornaments-" + room)
      .on("postgres_changes", { event: "*", schema: "public", table: "ornaments", filter: "room_id=eq." + room }, onChange)
      .subscribe();
  }

  window.TreeDB = {
    configured,
    getAll,
    reserve,
    subscribe,
    async refresh() { return getAll(); }
  };
})();
