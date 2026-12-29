"use strict";

(async () => {
	const message = document.getElementById("message");
	try {
		if (!navigator.serviceWorker) {
			throw new Error("This browser blocks service workers here. Try a normal (not private) window.");
		}

		// "/go/www.y8.com/games?x=1" -> "https://www.y8.com/games?x=1"
		const path = location.pathname.slice("/go/".length).replace(/^https?:\/+/i, "");
		const target = new URL("https://" + path + location.search + location.hash);
		document.title = target.hostname;

		const { ScramjetController } = $scramjetLoadController();
		const scramjet = new ScramjetController({
			files: {
				wasm: "/scram/scramjet.wasm.wasm",
				all: "/scram/scramjet.all.js",
				sync: "/scram/scramjet.sync.js",
			},
		});
		await scramjet.init();
		await navigator.serviceWorker.register("/sw.js");
		await navigator.serviceWorker.ready;

		const connection = new BareMux.BareMuxConnection("/baremux/worker.js");
		if ((await connection.getTransport()) !== "/libcurl/index.mjs") {
			const scheme = location.protocol === "https:" ? "wss://" : "ws://";
			await connection.setTransport("/libcurl/index.mjs", [
				{ websocket: scheme + location.host + "/wisp/" },
			]);
		}

		const view = scramjet.createFrame();
		view.frame.title = target.hostname;
		view.frame.allow = "fullscreen; autoplay; gamepad";
		view.frame.allowFullscreen = true;

		// Keep the address in step, so it can be copied as a link.
		view.addEventListener("urlchange", (event) => {
			try {
				const now = new URL(event.url);
				if (!/^https?:$/.test(now.protocol)) return;
				history.replaceState(null, "", "/go/" + now.host + now.pathname + now.search + now.hash);
				document.title = now.hostname;
			} catch {
				/* not a normal page address */
			}
		});

		document.body.append(view.frame);
		view.go(target.href);
		message.remove();
	} catch (error) {
		console.error(error);
		message.textContent = "Could not open this site. " + (error?.message || error);
	}
})();
