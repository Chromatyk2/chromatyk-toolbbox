
const json = (data, status = 200) =>
    new Response(JSON.stringify(data), {
        status,
        headers: {
            "content-type": "application/json",
            "cache-control": "no-store",
        },
    });

const code = () =>
    Math.random().toString(36).slice(2, 8).toUpperCase();

export default {
    async fetch(request, env) {
        const url = new URL(request.url);

        if (url.pathname === "/create" && request.method === "POST") {
            let body = {};
            try {
                body = await request.json();
            } catch { }

            let roomCode = code();

            for (let attempt = 0; attempt < 8; attempt++) {
                const stub = env.PICTIONARY_ROOMS.get(
                    env.PICTIONARY_ROOMS.idFromName(roomCode)
                );

                const response = await stub.fetch("https://room/init", {
                    method: "POST",
                    body: JSON.stringify({
                        code: roomCode,
                        game: body.game === "undercover" ? "undercover" : "pictionary",
                        words: Array.isArray(body.words)
                            ? body.words.slice(0, 1000)
                            : [],
                        pairs: Array.isArray(body.pairs)
                            ? body.pairs.slice(0, 1000)
                            : [],
                    }),
                });

                if (response.ok) return json({ code: roomCode });
                roomCode = code();
            }

            return json(
                { error: "Impossible de créer un salon. Réessaie." },
                503
            );
        }

        const match = url.pathname.match(/^\/([A-Z0-9]{6})\/ws$/);

        if (match) {
            const stub = env.PICTIONARY_ROOMS.get(
                env.PICTIONARY_ROOMS.idFromName(match[1])
            );
            return stub.fetch(request);
        }

        return json({ error: "Route Pictionary inconnue." }, 404);
    },
};

export class PictionaryRoom {
    constructor(state) {
        this.state = state;
        this.sockets = new Map();
        this.room = null;
    }

    async fetch(request) {
        const url = new URL(request.url);

        if (url.pathname === "/init" && request.method === "POST") {
            if (await this.state.storage.get("room")) {
                return json({ error: "Salon déjà existant." }, 409);
            }

            let body = {};
            try {
                body = await request.json();
            } catch { }

            await this.state.storage.put("room", {
                code: body.code || "",
                game: body.game === "undercover" ? "undercover" : "pictionary",
                phase: "lobby",
                hostId: null,
                players: [],
                words: body.words || [],
                pairs: body.pairs || [],
                turnNumber: 0,
                drawerIndex: 0,
                seconds: 60,
                deadline: null,
                word: null,
                chat: [],
            });

            return json({ ok: true });
        }

        if (request.headers.get("Upgrade") !== "websocket") {
            return json({ error: "WebSocket requis." }, 426);
        }

        const pair = new WebSocketPair();
        const client = pair[0];
        const server = pair[1];

        server.accept();

        const room = await this.state.storage.get("room");

        if (!room) {
            server.send(
                JSON.stringify({
                    type: "error",
                    message: "Salon introuvable.",
                })
            );
            server.close();

            return new Response(null, {
                status: 101,
                webSocket: client,
            });
        }

        const id = crypto.randomUUID();

        this.sockets.set(id, server);
        server.serializeAttachment({ id });

        server.addEventListener("message", (event) =>
            this.message(server, event.data)
        );

        server.addEventListener("close", () => this.disconnect(server));
        server.addEventListener("error", () => this.disconnect(server));

        server.send(
            JSON.stringify({
                type: "state",
                room: this.publicRoom(room),
            })
        );

        return new Response(null, {
            status: 101,
            webSocket: client,
        });
    }

    publicRoom(room) {
        const {
            words,
            pairs,
            word,
            undercoverAssignments,
            ...safe
        } = room;

        if (room.game === "undercover") {
            safe.players = (room.players || []).map(({ id, name }) => ({
                id,
                name,
            }));
            safe.chat = [];
        } else {
            safe.chat = room.chat || [];
        }

        return safe;
    }

    broadcast(payload) {
        const text = JSON.stringify(payload);

        for (const ws of this.sockets.values()) {
            try {
                ws.send(text);
            } catch { }
        }
    }

    async save(room) {
        await this.state.storage.put("room", room);

        this.broadcast({
            type: "state",
            room: this.publicRoom(room),
        });
    }

    async message(ws, raw) {
        let msg;

        try {
            msg = JSON.parse(raw);
        } catch {
            return;
        }

        const room = await this.state.storage.get("room");
        if (!room) return;

        const attachment = ws.deserializeAttachment() || {};
        const playerId = msg.playerId || attachment.playerId;

        if (msg.type === "create" || msg.type === "join") {
            const name = String(msg.name || "").trim().slice(0, 18);

            if (!name) return this.error(ws, "Pseudo invalide.");
            if (room.phase !== "lobby") {
                return this.error(ws, "La partie a déjà commencé.");
            }

            if (room.players.some((p) => p.id === msg.playerId)) return;

            if (room.players.length >= 12) {
                return this.error(ws, "Le salon est complet (12 joueurs maximum).");
            }

            if (msg.type === "create") {
                if (room.hostId) {
                    return this.error(ws, "Ce salon existe déjà.");
                }
                room.hostId = msg.playerId;
            }

            if (msg.type === "join" && !room.hostId) {
                return this.error(ws, "Code de salon invalide.");
            }

            room.players.push({
                id: msg.playerId,
                name,
                score: 0,
            });

            ws.serializeAttachment({
                id: attachment.id,
                playerId: msg.playerId,
            });

            await this.save(room);
            return;
        }

        const player = room.players.find((p) => p.id === playerId);

        if (!player) {
            return this.error(ws, "Joueur non reconnu.");
        }

        if (msg.type === "start") {
            if (player.id !== room.hostId) {
                return this.error(ws, "Seul l’hôte peut lancer la partie.");
            }

            if (room.players.length < 2) {
                return this.error(ws, "Il faut au moins deux joueurs.");
            }

            if (room.game === "undercover") {
                return this.startUndercover(room);
            }

            room.phase = "playing";
            room.turnNumber = 1;
            room.drawerIndex = 0;
            room.chat = [];

            this.beginTurn(room);

            await this.save(room);
            this.sendWord(room);
            return;
        }

        if (msg.type === "stroke" || msg.type === "clear") {
            if (room.game === "undercover") return;

            if (
                room.phase === "playing" &&
                room.players[room.drawerIndex]?.id === player.id
            ) {
                this.broadcast(
                    msg.type === "clear"
                        ? { type: "clear" }
                        : {
                            type: "stroke",
                            x1: +msg.x1,
                            y1: +msg.y1,
                            x2: +msg.x2,
                            y2: +msg.y2,
                            color: String(msg.color || "#26352d"),
                            width: Math.min(12, Math.max(1, +msg.width || 4)),
                        }
                );
            }

            return;
        }

        if (
            msg.type === "guess" &&
            room.game !== "undercover" &&
            room.phase === "playing" &&
            room.players[room.drawerIndex]?.id !== player.id
        ) {
            const text = String(msg.text || "").trim().slice(0, 100);
            if (!text) return;

            const normalize = (value) =>
                value
                    .normalize("NFD")
                    .replace(/[\u0300-\u036f]/g, "")
                    .toLowerCase()
                    .replace(/[^a-z0-9]/g, "");

            const correct = normalize(text) === normalize(room.word || "");

            const entry = {
                name: player.name,
                text: correct ? "A trouvé le mot ! 🎉" : text,
                correct,
                at: Date.now(),
            };

            room.chat = [...(room.chat || []), entry].slice(-60);

            if (correct) {
                if (room.roundSolved) return;

                room.roundSolved = true;
                player.score += 2;

                const drawer = room.players[room.drawerIndex];
                if (drawer) drawer.score += 1;
            }

            await this.state.storage.put("room", room);
            this.broadcast({ type: "chat", entry });

            if (correct) {
                this.nextTurn(room);
            }
        }
    }

    async startUndercover(room) {
        const pairs = (room.pairs || []).filter(
            (pair) =>
                pair &&
                typeof pair.word1 === "string" &&
                pair.word1.trim() &&
                typeof pair.word2 === "string" &&
                pair.word2.trim()
        );

        if (!pairs.length) {
            return this.errorHost(
                room,
                "Aucune paire de mots Undercover disponible."
            );
        }

        const pair = pairs[Math.floor(Math.random() * pairs.length)];

        const undercoverIndex = Math.floor(
            Math.random() * room.players.length
        );

        room.phase = "playing";

        room.undercoverAssignments = room.players.map((player, index) => ({
            playerId: player.id,
            word:
                index === undercoverIndex
                    ? pair.word2.trim()
                    : pair.word1.trim(),
        }));

        room.selectedPairIndex = null;

        await this.state.storage.put("room", room);

        this.broadcast({
            type: "state",
            room: this.publicRoom(room),
        });

        for (const ws of this.sockets.values()) {
            const attachment = ws.deserializeAttachment() || {};

            const assignment = room.undercoverAssignments.find(
                (item) => item.playerId === attachment.playerId
            );

            if (assignment) {
                try {
                    ws.send(
                        JSON.stringify({
                            type: "undercover_word",
                            word: assignment.word,
                        })
                    );
                } catch { }
            }
        }
    }

    errorHost(room, message) {
        const host = this.socketsForPlayer(room.hostId);

        for (const ws of host) {
            this.error(ws, message);
        }
    }

    socketsForPlayer(playerId) {
        return [...this.sockets.values()].filter(
            (ws) =>
                (ws.deserializeAttachment() || {}).playerId === playerId
        );
    }

    error(ws, message) {
        try {
            ws.send(JSON.stringify({ type: "error", message }));
        } catch { }
    }

    beginTurn(room) {
        const pool = room.words || [];

        room.word = pool.length
            ? pool[Math.floor(Math.random() * pool.length)]
            : "Pictionary";

        room.roundSolved = false;
        room.seconds = 60;
        room.deadline = Date.now() + 60000;

        this.state.storage.setAlarm(Date.now() + 1000);
    }

    sendWord(room) {
        const drawer = room.players[room.drawerIndex];
        if (!drawer) return;

        for (const ws of this.sockets.values()) {
            const attachment = ws.deserializeAttachment() || {};

            if (attachment.playerId === drawer.id) {
                ws.send(
                    JSON.stringify({
                        type: "word",
                        word: room.word,
                    })
                );
            }
        }
    }

    async nextTurn(room) {
        room.turnNumber += 1;
        room.drawerIndex += 1;

        this.broadcast({ type: "clear" });

        if (room.drawerIndex >= room.players.length) {
            room.drawerIndex = 0;
        }

        if (room.turnNumber > room.players.length * 5) {
            room.phase = "finished";
            room.deadline = null;

            await this.state.storage.deleteAlarm();
            await this.save(room);
            return;
        }

        this.beginTurn(room);

        await this.save(room);
        this.sendWord(room);
    }

    async alarm() {
        const room = await this.state.storage.get("room");

        if (!room || room.phase !== "playing") return;

        room.seconds = Math.max(
            0,
            Math.ceil((room.deadline - Date.now()) / 1000)
        );

        if (room.seconds <= 0) {
            await this.nextTurn(room);
            return;
        }

        await this.state.storage.put("room", room);

        this.broadcast({
            type: "round",
            room: { seconds: room.seconds },
        });

        await this.state.storage.setAlarm(Date.now() + 1000);
    }

    async disconnect(ws) {
        const attachment = ws.deserializeAttachment() || {};
        this.sockets.delete(attachment.id);

        // Les joueurs restent dans le salon pour permettre
        // une reconnexion sans perdre la partie.
    }
}
