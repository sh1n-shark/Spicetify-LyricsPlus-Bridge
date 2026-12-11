(function LyricsPlusBridge() {
    if (!Spicetify.Player || !Spicetify.Player.data) {
        setTimeout(LyricsPlusBridge, 500);
        return;
    }

    const ENDPOINT = "http://127.0.0.1:8974/update";

    function resolveArtUrl(item) {
        const raw =
            item?.metadata?.image_xlarge_url ||
            item?.metadata?.image_large_url ||
            item?.metadata?.image_url ||
            "";
        if (!raw) return "";
        if (raw.startsWith("spotify:image:")) {
            const id = raw.slice("spotify:image:".length);
            return "https://i.scdn.co" + "/image/" + id;
        }
        return raw;
    }

    async function sendUpdate() {
        const data = Spicetify.Player.data;
        const item = data?.item;

        if (!item) {
            fetch(ENDPOINT, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title: "" }),
            }).catch(() => {});
            return;
        }

        const artists =
            item.artists?.map((a) => a.name).join(", ") ||
            item.metadata?.artist_name ||
            "";

        const payload = {
            title: item.name || item.metadata?.title || "",
            artist: artists,
            album: item.album?.name || item.metadata?.album_title || "",
            durationMs: Math.round(Spicetify.Player.getDuration() || 0),
            positionMs: Math.round(Spicetify.Player.getProgress() || 0),
            isPlaying: Boolean(Spicetify.Player.isPlaying()),
            artUrl: resolveArtUrl(item),
        };

        try {
            await fetch(ENDPOINT, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
        } catch (_) {        }
    }

    Spicetify.Player.addEventListener("songchange", sendUpdate);
    Spicetify.Player.addEventListener("onplaypause", sendUpdate);

    setInterval(sendUpdate, 1000);
    sendUpdate();
})();

